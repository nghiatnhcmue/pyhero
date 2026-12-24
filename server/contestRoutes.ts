/**
 * Mục Đội tuyển phía máy chủ: đề giáo viên tự ghép, giao đề cho lớp có khung giờ, kết quả và bảng điểm.
 * Bảng dữ liệu tự tạo ở lần gọi đầu tiên (CREATE TABLE IF NOT EXISTS), nên chỉ cần gọi handleContestApi từ api.ts.
 * Việc chấm diễn ra trên trình duyệt như phần còn lại của PyHero: máy chủ chỉ kiểm tra giới hạn và tự tính lại điểm.
 */
import { ORIGINAL_CONTEST_SETS } from '../src/data/contest/originalCatalog.ts';
import type { ContestProblemRef, ContestScoring, ContestSet } from '../src/data/contest/types.ts';
import {
  buildProblemIndex,
  MAX_DURATION_MIN,
  MAX_TEACHER_SET_PROBLEMS,
  mergeResultProblems,
  MIN_DURATION_MIN,
  rankRows,
  RESULT_GRACE_MS,
  teacherSetToContestSet,
  totalsFromResult,
  type ContestAssignmentInfo,
  type ContestResultInfo,
  type ResultProblem,
  type ScoreboardRow,
  type TeacherContestSet,
  type TeacherSetProblem,
} from '../src/lib/contest/assignment.ts';
import type { D1DatabaseLike, Env } from './d1Types.ts';
import { HttpError, MAX_TESTS_PER_ITEM, json, randomHex, readJson, requireRole, str } from './lib.ts';

interface ContestCatalog {
  byId: Map<string, ContestSet>;
  problemIndex: Map<string, ContestProblemRef & { setTitle: string }>;
}

let testRealCatalog: ContestSet[] | null = null;
let cachedCatalog: ContestCatalog | null = null;

/** Chỉ dùng cho kiểm thử trên Node (khi không có binding env.ASSETS) */
export function setRealCatalogForTests(sets: ContestSet[] | null): void {
  testRealCatalog = sets;
  cachedCatalog = null;
}

async function getContestCatalog(env: Env): Promise<ContestCatalog> {
  if (cachedCatalog) return cachedCatalog;
  let realSets: ContestSet[] = [];
  if (testRealCatalog) {
    realSets = testRealCatalog;
  } else if (env.ASSETS) {
    const res = await env.ASSETS.fetch(new Request('https://pyhero.local/contest-catalog.json'));
    if (!res.ok) {
      throw new HttpError(503, 'Chưa tải được danh mục đề thi Đội tuyển.');
    }
    realSets = (await res.json()) as ContestSet[];
  }
  const all = [...ORIGINAL_CONTEST_SETS, ...realSets];
  cachedCatalog = {
    byId: new Map(all.map((s) => [s.id, s])),
    problemIndex: buildProblemIndex(all),
  };
  return cachedCatalog;
}

const MAX_SETS_PER_TEACHER = 100;
const MAX_CLASSES_PER_ASSIGN = 20;
const MAX_WINDOW_DAYS = 60;
const MAX_ATTEMPTS = 1000;

export const CONTEST_SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS contest_sets (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL,
    title TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    scoring TEXT NOT NULL,
    problems_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_contest_sets_teacher ON contest_sets(teacher_id)',
  `CREATE TABLE IF NOT EXISTS contest_assignments (
    id TEXT PRIMARY KEY,
    classroom_id TEXT NOT NULL,
    teacher_id TEXT NOT NULL,
    set_ref TEXT NOT NULL,
    title TEXT NOT NULL,
    set_json TEXT NOT NULL,
    opens_at TEXT,
    closes_at TEXT,
    hide_results INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_contest_asg_class ON contest_assignments(classroom_id)',
  `CREATE TABLE IF NOT EXISTS contest_results (
    assignment_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    started_at TEXT NOT NULL,
    ended_at TEXT,
    score REAL NOT NULL DEFAULT 0,
    max_score REAL NOT NULL DEFAULT 0,
    penalty_min INTEGER NOT NULL DEFAULT 0,
    solved INTEGER NOT NULL DEFAULT 0,
    problems_json TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (assignment_id, student_id)
  )`,
  'CREATE INDEX IF NOT EXISTS idx_contest_results_student ON contest_results(student_id)',
];

const schemaReady = new WeakMap<D1DatabaseLike, Promise<void>>();
export function ensureContestSchema(db: D1DatabaseLike): Promise<void> {
  if (!schemaReady.has(db)) {
    const p = db
      .batch(CONTEST_SCHEMA_SQL.map((sql) => db.prepare(sql)))
      .then(() => undefined)
      .catch((err) => {
        schemaReady.delete(db);
        throw err;
      });
    schemaReady.set(db, p);
  }
  return schemaReady.get(db)!;
}

/** Dọn dữ liệu Đội tuyển khi xóa lớp hoặc học sinh: gọi từ api.ts cùng chỗ xóa các bảng khác */
export function contestCleanupStatements(db: D1DatabaseLike, target: { classroomId?: string; studentId?: string }) {
  if (target.studentId) return [db.prepare('DELETE FROM contest_results WHERE student_id = ?').bind(target.studentId)];
  if (target.classroomId) {
    return [
      db
        .prepare('DELETE FROM contest_results WHERE assignment_id IN (SELECT id FROM contest_assignments WHERE classroom_id = ?)')
        .bind(target.classroomId),
      db.prepare('DELETE FROM contest_assignments WHERE classroom_id = ?').bind(target.classroomId),
    ];
  }
  return [];
}

interface SetRow {
  id: string;
  teacher_id: string;
  title: string;
  duration_min: number;
  scoring: ContestScoring;
  problems_json: string;
  created_at: string;
  updated_at: string;
}

interface AssignmentRow {
  id: string;
  classroom_id: string;
  teacher_id: string;
  set_ref: string;
  title: string;
  set_json: string;
  opens_at: string | null;
  closes_at: string | null;
  hide_results: number;
  created_at: string;
  classroom_name?: string;
}

interface ResultRow {
  assignment_id: string;
  student_id: string;
  started_at: string;
  ended_at: string | null;
  score: number;
  max_score: number;
  penalty_min: number;
  solved: number;
  problems_json: string;
  updated_at: string;
}

const serializeSet = (r: SetRow): TeacherContestSet => ({
  id: r.id,
  title: r.title,
  durationMin: Number(r.duration_min),
  scoring: r.scoring,
  problems: JSON.parse(r.problems_json) as TeacherSetProblem[],
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

/** Học sinh tắt trình duyệt giữa chừng thì không có lần gửi kết thúc: quá hạn nộp là coi như đã xong */
function effectiveEnd(r: ResultRow, set: ContestSet, closesAt: string | null): string | null {
  if (r.ended_at) return r.ended_at;
  const deadline = studentDeadline(set, r.started_at, closesAt);
  return Date.now() > deadline + RESULT_GRACE_MS ? new Date(deadline).toISOString() : null;
}

const serializeResult = (r: ResultRow, set: ContestSet, closesAt: string | null): ContestResultInfo => ({
  startedAt: r.started_at,
  endedAt: effectiveEnd(r, set, closesAt),
  score: Number(r.score),
  maxScore: Number(r.max_score),
  penaltyMin: Number(r.penalty_min),
  solved: Number(r.solved),
  problems: JSON.parse(r.problems_json || '[]') as ResultProblem[],
});

function serializeAssignment(r: AssignmentRow): ContestAssignmentInfo {
  const set = JSON.parse(r.set_json) as ContestSet;
  return {
    id: r.id,
    classroomId: r.classroom_id,
    classroomName: r.classroom_name ?? '',
    title: r.title,
    setRef: r.set_ref,
    set,
    problemCount: set.problems.length,
    opensAt: r.opens_at,
    closesAt: r.closes_at,
    hideResults: Number(r.hide_results) === 1,
    createdAt: r.created_at,
  };
}

/** Bản cho học sinh: trước giờ mở đề thì chưa cho biết đề gồm những bài nào, lấy từ bộ đề nào */
function serializeForStudent(r: AssignmentRow): ContestAssignmentInfo {
  const info = serializeAssignment(r);
  if (!r.opens_at || Date.now() >= Date.parse(r.opens_at)) return info;
  const { kind, origin, durationMin, scoring } = info.set;
  return { ...info, setRef: '', set: { id: r.id, title: r.title, kind, origin, durationMin, scoring, problems: [] } };
}

// ===== Kiểm tra dữ liệu gửi lên =====

function parseSetBody(
  body: Record<string, unknown>,
  problemIndex: Map<string, ContestProblemRef & { setTitle: string }>,
): Omit<TeacherContestSet, 'id' | 'createdAt' | 'updatedAt'> {
  const title = str(body.title, 120);
  if (title.length < 2) throw new HttpError(400, 'Tên đề cần ít nhất 2 ký tự.');
  const durationMin = Math.round(Number(body.durationMin));
  if (!Number.isFinite(durationMin) || durationMin < MIN_DURATION_MIN || durationMin > MAX_DURATION_MIN) {
    throw new HttpError(400, `Thời gian làm bài từ ${MIN_DURATION_MIN} đến ${MAX_DURATION_MIN} phút.`);
  }
  const scoring: ContestScoring = body.scoring === 'icpc' ? 'icpc' : 'oi';
  const raw = Array.isArray(body.problems) ? body.problems : [];
  if (raw.length === 0 || raw.length > MAX_TEACHER_SET_PROBLEMS) {
    throw new HttpError(400, `Đề cần từ 1 đến ${MAX_TEACHER_SET_PROBLEMS} bài.`);
  }
  const seen = new Set<string>();
  const problems: TeacherSetProblem[] = raw.map((p) => {
    const itemId = str((p as Record<string, unknown>)?.itemId, 40);
    if (!problemIndex.has(itemId)) throw new HttpError(400, `Không có bài chấm được mã ${itemId || '(trống)'}.`);
    if (seen.has(itemId)) throw new HttpError(400, 'Một bài không được chọn hai lần trong cùng đề.');
    seen.add(itemId);
    const points = Math.round(Number((p as Record<string, unknown>)?.points ?? 100) * 100) / 100;
    if (!Number.isFinite(points) || points < 0.25 || points > 1000) throw new HttpError(400, 'Điểm mỗi bài từ 0,25 đến 1000.');
    return { itemId, points: scoring === 'icpc' ? 1 : points };
  });
  return { title, durationMin, scoring, problems };
}

function parseTime(value: unknown, label: string): string | null {
  if (value === null || value === undefined || value === '') return null;
  const t = Date.parse(String(value));
  if (!Number.isFinite(t)) throw new HttpError(400, `${label} không hợp lệ.`);
  return new Date(t).toISOString();
}

function parseResultProblems(set: ContestSet, raw: unknown): ResultProblem[] {
  if (!Array.isArray(raw) || raw.length !== set.problems.length) throw new HttpError(400, 'Kết quả không khớp số bài của đề.');
  return raw.map((x) => {
    const r = (x ?? {}) as Record<string, unknown>;
    const int = (v: unknown, max: number) => {
      const n = Math.round(Number(v));
      return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
    };
    const total = int(r.total, MAX_TESTS_PER_ITEM);
    const share = typeof r.share === 'number' && Number.isFinite(r.share) ? Math.max(0, Math.min(1, r.share)) : undefined;
    const solved = r.solvedAtMin === null || r.solvedAtMin === undefined ? null : int(r.solvedAtMin, set.durationMin);
    return {
      passed: Math.min(total, int(r.passed, MAX_TESTS_PER_ITEM)),
      total,
      share,
      attempts: int(r.attempts, MAX_ATTEMPTS),
      solvedAtMin: solved,
      wrongBefore: int(r.wrongBefore, MAX_ATTEMPTS),
    };
  });
}

// ===== Quyền =====

async function isAdminTeacher(db: D1DatabaseLike, teacherId: string): Promise<boolean> {
  const row = await db.prepare('SELECT is_admin FROM teachers WHERE id = ?').bind(teacherId).first<{ is_admin: number }>();
  return Number(row?.is_admin) === 1;
}

async function requireOwnClasses(db: D1DatabaseLike, teacherId: string, ids: string[]): Promise<Map<string, string>> {
  const admin = await isAdminTeacher(db, teacherId);
  const names = new Map<string, string>();
  for (const id of ids) {
    const row = await db
      .prepare('SELECT id, name, teacher_id FROM classrooms WHERE id = ?')
      .bind(id)
      .first<{ id: string; name: string; teacher_id: string }>();
    if (!row || (!admin && row.teacher_id !== teacherId)) throw new HttpError(404, 'Không tìm thấy lớp học.');
    names.set(row.id, row.name);
  }
  return names;
}

async function requireOwnAssignmentRow(db: D1DatabaseLike, teacherId: string, id: string): Promise<AssignmentRow> {
  const row = await db
    .prepare(
      `SELECT a.*, c.name AS classroom_name FROM contest_assignments a
       JOIN classrooms c ON c.id = a.classroom_id
       WHERE a.id = ?`,
    )
    .bind(id)
    .first<AssignmentRow>();
  if (!row) throw new HttpError(404, 'Không tìm thấy đề đã giao.');
  const owner = await db.prepare('SELECT teacher_id FROM classrooms WHERE id = ?').bind(row.classroom_id).first<{ teacher_id: string }>();
  if (owner?.teacher_id !== teacherId && !(await isAdminTeacher(db, teacherId))) throw new HttpError(404, 'Không tìm thấy đề đã giao.');
  return row;
}

async function studentOf(db: D1DatabaseLike, studentId: string) {
  const st = await db
    .prepare('SELECT id, classroom_id FROM students WHERE id = ?')
    .bind(studentId)
    .first<{ id: string; classroom_id: string }>();
  if (!st) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập.');
  return st;
}

/** Hạn cuối của một học sinh: hết thời gian làm bài tính từ lúc bắt đầu, hoặc giờ đóng đề, tùy cái nào sớm hơn */
export function studentDeadline(set: ContestSet, startedAt: string, closesAt: string | null): number {
  const byDuration = Date.parse(startedAt) + set.durationMin * 60_000;
  return closesAt ? Math.min(byDuration, Date.parse(closesAt)) : byDuration;
}

// ===== Xử lí từng đường API =====

async function handleSaveSet(
  db: D1DatabaseLike,
  catalog: ContestCatalog,
  request: Request,
  teacherId: string,
  id?: string,
): Promise<Response> {
  const body = parseSetBody(await readJson(request), catalog.problemIndex);
  const now = new Date().toISOString();
  if (id) {
    const row = await db.prepare('SELECT * FROM contest_sets WHERE id = ? AND teacher_id = ?').bind(id, teacherId).first<SetRow>();
    if (!row) throw new HttpError(404, 'Không tìm thấy đề.');
    await db
      .prepare('UPDATE contest_sets SET title = ?, duration_min = ?, scoring = ?, problems_json = ?, updated_at = ? WHERE id = ?')
      .bind(body.title, body.durationMin, body.scoring, JSON.stringify(body.problems), now, id)
      .run();
    return json({ success: true, set: { ...body, id, createdAt: row.created_at, updatedAt: now } });
  }
  const count = await db.prepare('SELECT COUNT(*) AS n FROM contest_sets WHERE teacher_id = ?').bind(teacherId).first<{ n: number }>();
  if (Number(count?.n) >= MAX_SETS_PER_TEACHER) throw new HttpError(400, `Mỗi giáo viên lưu tối đa ${MAX_SETS_PER_TEACHER} đề.`);
  const newId = `ct_${randomHex(8)}`;
  await db
    .prepare(
      'INSERT INTO contest_sets (id, teacher_id, title, duration_min, scoring, problems_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(newId, teacherId, body.title, body.durationMin, body.scoring, JSON.stringify(body.problems), now, now)
    .run();
  return json({ success: true, set: { ...body, id: newId, createdAt: now, updatedAt: now } }, 201);
}

async function snapshotFor(
  db: D1DatabaseLike,
  catalog: ContestCatalog,
  teacherId: string,
  setRef: string,
): Promise<ContestSet> {
  if (/^ct_[a-f0-9]{16}$/.test(setRef)) {
    const row = await db.prepare('SELECT * FROM contest_sets WHERE id = ? AND teacher_id = ?').bind(setRef, teacherId).first<SetRow>();
    if (!row) throw new HttpError(404, 'Không tìm thấy đề.');
    return teacherSetToContestSet(serializeSet(row), catalog.problemIndex);
  }
  const set = catalog.byId.get(setRef);
  if (!set) throw new HttpError(404, 'Không tìm thấy bộ đề.');
  if (!set.problems.some((p) => p.itemId)) throw new HttpError(400, 'Bộ đề này chưa có bài nào chấm được trong PyHero.');
  return set;
}

async function handleAssign(
  db: D1DatabaseLike,
  catalog: ContestCatalog,
  request: Request,
  teacherId: string,
): Promise<Response> {
  const body = await readJson(request);
  const setRef = str(body.setRef, 40);
  const set = await snapshotFor(db, catalog, teacherId, setRef);
  const classIds = Array.isArray(body.classroomIds) ? [...new Set(body.classroomIds.map((x) => str(x, 40)))].filter(Boolean) : [];
  if (classIds.length === 0 || classIds.length > MAX_CLASSES_PER_ASSIGN) {
    throw new HttpError(400, `Chọn từ 1 đến ${MAX_CLASSES_PER_ASSIGN} lớp.`);
  }
  const names = await requireOwnClasses(db, teacherId, classIds);
  const opensAt = parseTime(body.opensAt, 'Giờ mở đề');
  const closesAt = parseTime(body.closesAt, 'Giờ đóng đề');
  const now = Date.now();
  if (closesAt) {
    if (Date.parse(closesAt) <= now) throw new HttpError(400, 'Giờ đóng đề phải ở sau thời điểm hiện tại.');
    if (opensAt && Date.parse(closesAt) <= Date.parse(opensAt)) throw new HttpError(400, 'Giờ đóng đề phải sau giờ mở đề.');
    if (Date.parse(closesAt) - Math.max(now, opensAt ? Date.parse(opensAt) : now) > MAX_WINDOW_DAYS * 86_400_000) {
      throw new HttpError(400, `Đề mở tối đa ${MAX_WINDOW_DAYS} ngày.`);
    }
  }
  const title = str(body.title, 120) || set.title;
  const hide = body.hideResults ? 1 : 0;
  const createdAt = new Date(now).toISOString();
  const rows: AssignmentRow[] = classIds.map((cid) => ({
    id: `ca_${randomHex(8)}`,
    classroom_id: cid,
    teacher_id: teacherId,
    set_ref: setRef,
    title,
    set_json: JSON.stringify(set),
    opens_at: opensAt,
    closes_at: closesAt,
    hide_results: hide,
    created_at: createdAt,
    classroom_name: names.get(cid),
  }));
  await db.batch(
    rows.map((r) =>
      db
        .prepare(
          `INSERT INTO contest_assignments (id, classroom_id, teacher_id, set_ref, title, set_json, opens_at, closes_at, hide_results, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(r.id, r.classroom_id, r.teacher_id, r.set_ref, r.title, r.set_json, r.opens_at, r.closes_at, r.hide_results, r.created_at),
    ),
  );
  return json({ success: true, assignments: rows.map(serializeAssignment) }, 201);
}

async function handleTeacherAssignments(db: D1DatabaseLike, teacherId: string): Promise<Response> {
  const admin = await isAdminTeacher(db, teacherId);
  // Quá hạn nộp mà không có lần gửi kết thúc (tắt trình duyệt giữa chừng) vẫn tính là đã xong, giống effectiveEnd
  const cutoff = Math.floor((Date.now() - RESULT_GRACE_MS) / 1000);
  const res = await db
    .prepare(
      `SELECT a.*, c.name AS classroom_name,
         (SELECT COUNT(*) FROM students s WHERE s.classroom_id = a.classroom_id) AS student_count,
         (SELECT COUNT(*) FROM contest_results r JOIN students s ON s.id = r.student_id AND s.classroom_id = a.classroom_id
            WHERE r.assignment_id = a.id) AS started_count,
         (SELECT COUNT(*) FROM contest_results r JOIN students s ON s.id = r.student_id AND s.classroom_id = a.classroom_id
            WHERE r.assignment_id = a.id AND (r.ended_at IS NOT NULL
              OR unixepoch(r.started_at) + 60 * json_extract(a.set_json, '$.durationMin') < ?
              OR unixepoch(a.closes_at) < ?)) AS finished_count
       FROM contest_assignments a JOIN classrooms c ON c.id = a.classroom_id
       WHERE ${admin ? '1 = 1' : 'c.teacher_id = ?'}
       ORDER BY a.created_at DESC LIMIT 200`,
    )
    .bind(cutoff, cutoff, ...(admin ? [] : [teacherId]))
    .all<AssignmentRow & { student_count: number; started_count: number; finished_count: number }>();
  return json({
    success: true,
    assignments: res.results.map((r) => ({
      ...serializeAssignment(r),
      studentCount: Number(r.student_count || 0),
      startedCount: Number(r.started_count || 0),
      finishedCount: Number(r.finished_count || 0),
    })),
  });
}

async function handleScoreboard(db: D1DatabaseLike, row: AssignmentRow): Promise<Response> {
  const set = JSON.parse(row.set_json) as ContestSet;
  const [students, results] = await Promise.all([
    db
      .prepare('SELECT id, display_name, avatar FROM students WHERE classroom_id = ? ORDER BY display_name')
      .bind(row.classroom_id)
      .all<{ id: string; display_name: string; avatar: string }>(),
    db.prepare('SELECT * FROM contest_results WHERE assignment_id = ?').bind(row.id).all<ResultRow>(),
  ]);
  const byStudent = new Map(results.results.map((r) => [r.student_id, r]));
  const rows: ScoreboardRow[] = students.results.map((s) => {
    const r = byStudent.get(s.id);
    return {
      studentId: s.id,
      displayName: s.display_name,
      avatar: s.avatar,
      rank: null,
      result: r ? serializeResult(r, set, row.closes_at) : null,
    };
  });
  return json({ success: true, assignment: serializeAssignment(row), rows: rankRows(set.scoring, rows) });
}

async function handleStudentList(db: D1DatabaseLike, studentId: string): Promise<Response> {
  const st = await studentOf(db, studentId);
  const res = await db
    .prepare(
      `SELECT a.*, c.name AS classroom_name FROM contest_assignments a JOIN classrooms c ON c.id = a.classroom_id
       WHERE a.classroom_id = ? ORDER BY a.created_at DESC LIMIT 100`,
    )
    .bind(st.classroom_id)
    .all<AssignmentRow>();
  const mine = await db.prepare('SELECT * FROM contest_results WHERE student_id = ?').bind(studentId).all<ResultRow>();
  const byAsg = new Map(mine.results.map((r) => [r.assignment_id, r]));
  return json({
    success: true,
    now: new Date().toISOString(),
    assignments: res.results.map((a) => {
      const r = byAsg.get(a.id);
      const info = serializeForStudent(a);
      return { ...info, myResult: r ? serializeResult(r, info.set, a.closes_at) : null };
    }),
  });
}

async function studentAssignment(db: D1DatabaseLike, studentId: string, id: string): Promise<AssignmentRow> {
  const st = await studentOf(db, studentId);
  const row = await db
    .prepare('SELECT * FROM contest_assignments WHERE id = ? AND classroom_id = ?')
    .bind(id, st.classroom_id)
    .first<AssignmentRow>();
  if (!row) throw new HttpError(404, 'Không tìm thấy đề được giao.');
  return row;
}

async function handleStart(db: D1DatabaseLike, studentId: string, id: string): Promise<Response> {
  const row = await studentAssignment(db, studentId, id);
  const set = JSON.parse(row.set_json) as ContestSet;
  // Kèm giờ máy chủ để đồng hồ phòng thi vẫn đúng khi máy học sinh để sai giờ
  const reply = (r: ResultRow, status: number) =>
    json({ success: true, result: serializeResult(r, set, row.closes_at), now: new Date().toISOString() }, status);
  const existing = await db
    .prepare('SELECT * FROM contest_results WHERE assignment_id = ? AND student_id = ?')
    .bind(id, studentId)
    .first<ResultRow>();
  if (existing) {
    if (effectiveEnd(existing, set, row.closes_at)) throw new HttpError(409, 'Bài thi này đã kết thúc, không vào làm lại được.');
    return reply(existing, 200);
  }
  const now = Date.now();
  if (row.opens_at && now < Date.parse(row.opens_at)) throw new HttpError(409, 'Đề chưa đến giờ mở.');
  if (row.closes_at && now >= Date.parse(row.closes_at)) throw new HttpError(409, 'Đề đã đóng.');
  const empty = set.problems.map(() => ({ passed: 0, total: 0, attempts: 0, solvedAtMin: null, wrongBefore: 0 }));
  const totals = totalsFromResult(set, empty);
  const iso = new Date(now).toISOString();
  await db
    .prepare(
      `INSERT INTO contest_results (assignment_id, student_id, started_at, ended_at, score, max_score, penalty_min, solved, problems_json, updated_at)
       VALUES (?, ?, ?, NULL, 0, ?, 0, 0, ?, ?)
       ON CONFLICT(assignment_id, student_id) DO NOTHING`,
    )
    .bind(id, studentId, iso, totals.maxScore, JSON.stringify(empty), iso)
    .run();
  // Hai thiết bị bấm cùng lúc: đọc lại để cả hai cùng dùng một giờ bắt đầu
  const saved = await db
    .prepare('SELECT * FROM contest_results WHERE assignment_id = ? AND student_id = ?')
    .bind(id, studentId)
    .first<ResultRow>();
  return reply(saved!, 201);
}

async function handleResult(db: D1DatabaseLike, request: Request, studentId: string, id: string): Promise<Response> {
  const row = await studentAssignment(db, studentId, id);
  const body = await readJson(request);
  const existing = await db
    .prepare('SELECT * FROM contest_results WHERE assignment_id = ? AND student_id = ?')
    .bind(id, studentId)
    .first<ResultRow>();
  if (!existing) throw new HttpError(409, 'Bạn chưa bắt đầu đề này.');
  if (existing.ended_at) throw new HttpError(409, 'Bài thi đã kết thúc, không nộp thêm được.');
  const set = JSON.parse(row.set_json) as ContestSet;
  const now = Date.now();
  const deadline = studentDeadline(set, existing.started_at, row.closes_at);
  if (now > deadline + RESULT_GRACE_MS) throw new HttpError(409, 'Đã hết giờ làm bài.');
  const problems = mergeResultProblems(
    set.scoring,
    JSON.parse(existing.problems_json || '[]') as ResultProblem[],
    parseResultProblems(set, body.problems),
  );
  const totals = totalsFromResult(set, problems);
  // Hết giờ thì phòng thi còn chấm nốt từng bài: chỉ khóa khi có lần gửi kết thúc hoặc quá thời gian cho phép trễ
  const ended = body.ended === true;
  const iso = new Date(now).toISOString();
  const endedAt = ended ? new Date(Math.min(now, deadline)).toISOString() : null;
  await db
    .prepare(
      `UPDATE contest_results SET score = ?, max_score = ?, penalty_min = ?, solved = ?, problems_json = ?, ended_at = ?, updated_at = ?
       WHERE assignment_id = ? AND student_id = ? AND ended_at IS NULL`,
    )
    .bind(totals.score, totals.maxScore, totals.penaltyMin, totals.solvedCount, JSON.stringify(problems), endedAt, iso, id, studentId)
    .run();
  return json({
    success: true,
    result: {
      startedAt: existing.started_at,
      endedAt,
      score: totals.score,
      maxScore: totals.maxScore,
      penaltyMin: totals.penaltyMin,
      solved: totals.solvedCount,
      problems,
    } satisfies ContestResultInfo,
  });
}

export async function handleContestApi(
  db: D1DatabaseLike,
  request: Request,
  path: string,
  env: Env = {},
): Promise<Response | null> {
  if (!path.startsWith('/api/teacher/contest') && !path.startsWith('/api/student/contests')) return null;
  await ensureContestSchema(db);
  const method = request.method;

  if (path.startsWith('/api/teacher/')) {
    const s = await requireRole(db, request, 'teacher');
    if (path === '/api/teacher/contests' && method === 'GET') {
      const res = await db
        .prepare('SELECT * FROM contest_sets WHERE teacher_id = ? ORDER BY updated_at DESC')
        .bind(s.subjectId)
        .all<SetRow>();
      return json({ success: true, sets: res.results.map(serializeSet) });
    }
    if (path === '/api/teacher/contests' && method === 'POST') {
      const catalog = await getContestCatalog(env);
      return handleSaveSet(db, catalog, request, s.subjectId);
    }
    const own = path.match(/^\/api\/teacher\/contests\/(ct_[a-f0-9]{16})$/);
    if (own && method === 'PUT') {
      const catalog = await getContestCatalog(env);
      return handleSaveSet(db, catalog, request, s.subjectId, own[1]);
    }
    if (own && method === 'DELETE') {
      const r = await db.prepare('DELETE FROM contest_sets WHERE id = ? AND teacher_id = ?').bind(own[1], s.subjectId).run();
      if (!r.meta?.changes) throw new HttpError(404, 'Không tìm thấy đề.');
      return json({ success: true });
    }

    if (path === '/api/teacher/contest-assignments' && method === 'GET') return handleTeacherAssignments(db, s.subjectId);
    if (path === '/api/teacher/contest-assignments' && method === 'POST') {
      const catalog = await getContestCatalog(env);
      return handleAssign(db, catalog, request, s.subjectId);
    }
    const asg = path.match(/^\/api\/teacher\/contest-assignments\/(ca_[a-f0-9]{16})(\/results)?$/);
    if (asg) {
      const row = await requireOwnAssignmentRow(db, s.subjectId, asg[1]);
      if (asg[2] && method === 'GET') return handleScoreboard(db, row);
      if (!asg[2] && method === 'DELETE') {
        await db.batch([
          db.prepare('DELETE FROM contest_results WHERE assignment_id = ?').bind(row.id),
          db.prepare('DELETE FROM contest_assignments WHERE id = ?').bind(row.id),
        ]);
        return json({ success: true });
      }
    }
    return null;
  }

  const s = await requireRole(db, request, 'student');
  if (path === '/api/student/contests' && method === 'GET') return handleStudentList(db, s.subjectId);
  const m = path.match(/^\/api\/student\/contests\/(ca_[a-f0-9]{16})\/(start|result)$/);
  if (m && m[2] === 'start' && method === 'POST') return handleStart(db, s.subjectId, m[1]);
  if (m && m[2] === 'result' && method === 'PUT') return handleResult(db, request, s.subjectId, m[1]);
  return null;
}
