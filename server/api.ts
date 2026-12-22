import { BOSS_NODE_IDS, UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { assignmentProgress } from '../src/lib/engine/assignments.ts';
import { PIN_FORMAT, STUDENT_USERNAME_FORMAT } from '../src/lib/roster.ts';
import {
  deleteAuthorStatements,
  deleteClassroomStatements,
  handleBankApi,
  loadItemResults,
  loadPassedItems,
  sanitizeAssignedItems,
  saveItemResults,
} from './bankRoutes.ts';
import { contestCleanupStatements, ensureContestSchema, handleContestApi } from './contestRoutes.ts';
import type { D1DatabaseLike, D1PreparedStatementLike, Env } from './d1Types.ts';
import { verifyGoogleIdToken } from './googleAuth.ts';
import {
  HttpError,
  MAX_TESTS_PER_ITEM,
  TEACHER_PENDING_MESSAGE,
  assertTeacherActive,
  checkOrigin,
  checkRateLimit,
  clearFailures,
  clientIp,
  createSession,
  ensureSchema,
  fail,
  generateClassCode,
  getSession,
  hashSecret,
  json,
  pastTime,
  pruneExpiredSessions,
  randomHex,
  readJson,
  recordFailure,
  requireAdmin,
  requireDb,
  requireRole,
  safeEqual,
  str,
  verifySecret,
} from './lib.ts';
import {
  DEMO_ACCOUNT_IDS,
  DEMO_ADMIN_ID,
  DEMO_CLASS_ID,
  ensureDemoAccounts,
  revokeDemoSessionStatements,
  revokeDemoSessionsOnce,
} from './seed.ts';
import { getRuntimeSettings, updateRuntimeSettings } from './settings.ts';

const VALID_UNIT_IDS: ReadonlySet<string> = new Set(UNIT_IDS);
/** Một lượt đồng bộ có thể kèm code của nhiều bài vừa làm */
const SYNC_BODY_LIMIT = 512 * 1024;
const SAFE_AVATARS = new Set(['bibi']);
const DEMO_ACCOUNT_SET = new Set(DEMO_ACCOUNT_IDS);
/** Lớp tự học dùng chung cho mọi người chưa vào lớp thầy cô: không thuộc riêng giáo viên nào */
const SELF_STUDY_CODE = 'TUHOC';

interface TeacherRow {
  id: string;
  username: string;
  display_name: string;
  email?: string | null;
  google_sub?: string | null;
  is_admin?: number;
  status?: string | null;
  pass_hash: string;
  salt: string;
  created_at: string;
}

interface ClassroomRow {
  id: string;
  code: string;
  name: string;
  teacher_id: string;
  allow_self_join: number;
  unlocked_units_json: string;
  created_at: string;
}

interface StudentRow {
  id: string;
  classroom_id: string;
  username: string;
  display_name: string;
  email?: string | null;
  google_sub?: string | null;
  avatar: string;
  pin_hash: string;
  salt: string;
  created_at: string;
}

interface ProgressRow {
  student_id: string;
  xp: number;
  streak: number;
  hearts: number;
  completed_nodes_json: string;
  mistake_stats_json: string;
  client_state_json?: string;
  updated_at: string;
}

/** Tiến độ một chặng lưu trong completed_nodes_json */
interface SavedNode {
  bestAccuracy?: number;
  xpEarned?: number;
  /** Lần làm gần nhất */
  completedAt?: string;
  /** Lần đầu xong: học lại sau hạn không biến bài nộp đúng hạn thành nộp muộn */
  firstAt?: string;
  attempts?: number;
}

interface CloudMistakeRecord {
  exerciseId: string;
  unitId: string;
  nodeId: string;
  conceptTag: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: string;
  lastCorrectDate?: string | null;
}

interface CloudClientState {
  lastActiveDate?: string | null;
  todayXp?: number;
  todayNodesDone?: number;
  todayPerfectNodes?: number;
  todayBossPassed?: number;
  nextHeartAt?: number | null;
  unlockedUnitJumpIds?: string[];
  mistakes?: Record<string, CloudMistakeRecord>;
  theme?: 'light' | 'dark';
  soundEnabled?: boolean;
}

interface AssignmentRow {
  id: string;
  classroom_id: string;
  title: string;
  unit_ids_json: string;
  item_ids_json: string;
  require_boss: number;
  target_xp: number;
  due_at: string | null;
  created_at: string;
}

interface BossSubRow {
  id: string;
  student_id: string;
  classroom_id: string;
  node_id: string;
  code: string;
  passed_tests: number;
  total_tests: number;
  passed: number;
  created_at: string;
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Số trong khoảng cho phép; giá trị không phải số thì dùng mặc định thay vì ghi NaN vào cơ sở dữ liệu */
function boundedNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = value === null || value === undefined ? NaN : Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

/** Hạn nộp là một ngày có thật, dạng "2026-09-30". Không gửi thì không có hạn. */
function parseDueDate(value: unknown): string | null {
  const raw = str(value, 40);
  if (!raw) return null;
  const day = raw.slice(0, 10);
  const time = /^\d{4}-\d{2}-\d{2}(T|$)/.test(raw) ? Date.parse(`${day}T00:00:00.000Z`) : NaN;
  // Date.parse chấp nhận 30/02 và tự đổi sang tháng 3, nên phải so lại
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== day) {
    throw new HttpError(400, 'Hạn nộp không hợp lệ.');
  }
  return day;
}

function sanitizeUnitIds(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const unique = new Set<string>();
  for (const item of list) {
    const id = str(item, 30);
    if (VALID_UNIT_IDS.has(id)) unique.add(id);
  }
  return [...unique];
}

function sanitizeAvatar(val: unknown): string {
  const s = str(val, 24);
  return SAFE_AVATARS.has(s) ? s : 'bibi';
}

function serializeClassroom(c: ClassroomRow) {
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    allowSelfJoin: Number(c.allow_self_join) === 1,
    unlockedUnits: parseJsonSafe<string[]>(c.unlocked_units_json, []),
    createdAt: c.created_at,
  };
}

function serializeAssignment(a: AssignmentRow) {
  return {
    id: a.id,
    classroomId: a.classroom_id,
    title: a.title,
    unitIds: parseJsonSafe<string[]>(a.unit_ids_json, []),
    itemIds: parseJsonSafe<string[]>(a.item_ids_json, []),
    requireBoss: Number(a.require_boss) === 1,
    targetXp: Number(a.target_xp || 0),
    dueAt: a.due_at || null,
    createdAt: a.created_at,
  };
}

function serializeStudentPublic(s: StudentRow) {
  return {
    id: s.id,
    classroomId: s.classroom_id,
    username: s.username,
    displayName: s.display_name,
    email: s.email || null,
    avatar: s.avatar || 'bibi',
  };
}

function serializeTeacherPublic(t: {
  id: string;
  username: string;
  display_name: string;
  email?: string | null;
  is_admin?: number;
  status?: string | null;
}) {
  return {
    id: t.id,
    username: t.username,
    displayName: t.display_name,
    email: t.email || null,
    isAdmin: Number(t.is_admin) === 1,
    status: t.status || 'active',
  };
}

function isConfiguredAdminEmail(email: string, adminEmails?: string): boolean {
  if (!adminEmails) return false;
  const list = adminEmails
    .split(/[,;\s]+/)
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

function slugFromEmail(email: string, fallback = 'user'): string {
  const local = email.split('@')[0]?.toLowerCase() || fallback;
  const cleaned = local.replace(/[^a-z0-9._-]/g, '').slice(0, 28);
  return cleaned.length >= 2 ? cleaned : fallback;
}

async function allocateUniqueTeacherUsername(db: D1DatabaseLike, base: string): Promise<string> {
  const clean = slugFromEmail(base, 'gv');
  if (!(await db.prepare('SELECT id FROM teachers WHERE username = ?').bind(clean).first())) {
    return clean;
  }
  for (let i = 2; i < 20; i++) {
    const cand = `${clean.slice(0, 32)}_${i}`;
    if (!(await db.prepare('SELECT id FROM teachers WHERE username = ?').bind(cand).first())) {
      return cand;
    }
  }
  return `${clean.slice(0, 24)}_${randomHex(3)}`;
}

async function allocateUniqueStudentUsername(
  db: D1DatabaseLike,
  classroomId: string,
  base: string,
): Promise<string> {
  const clean = slugFromEmail(base, 'hs');
  if (
    !(await db
      .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
      .bind(classroomId, clean)
      .first())
  ) {
    return clean;
  }
  for (let i = 2; i < 20; i++) {
    const cand = `${clean.slice(0, 32)}_${i}`;
    if (
      !(await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
        .bind(classroomId, cand)
        .first())
    ) {
      return cand;
    }
  }
  return `${clean.slice(0, 24)}_${randomHex(3)}`;
}

/** Chuyển học sinh sang lớp khác, giữ nguyên tiến độ. Tên đăng nhập có thể đổi nếu lớp mới đã có người dùng tên đó. */
async function moveStudentToClass(db: D1DatabaseLike, student: StudentRow, target: ClassroomRow): Promise<StudentRow> {
  const username = await allocateUniqueStudentUsername(db, target.id, student.username);
  await db.batch([
    db.prepare('UPDATE students SET classroom_id = ?, username = ? WHERE id = ?').bind(target.id, username, student.id),
    db.prepare('UPDATE item_results SET classroom_id = ? WHERE student_id = ?').bind(target.id, student.id),
    db.prepare('UPDATE boss_submissions SET classroom_id = ? WHERE student_id = ?').bind(target.id, student.id),
  ]);
  return { ...student, classroom_id: target.id, username };
}

/** Tài khoản học sinh gắn với một tài khoản Google, ưu tiên tài khoản học gần đây nhất */
async function findGoogleStudent(
  db: D1DatabaseLike,
  profile: { sub: string; email: string },
  classroomId?: string,
): Promise<StudentRow | null> {
  return db
    .prepare(
      `SELECT s.* FROM students s LEFT JOIN student_progress p ON p.student_id = s.id
       WHERE (s.google_sub = ? OR LOWER(s.email) = ?) AND (? IS NULL OR s.classroom_id = ?)
       ORDER BY p.updated_at DESC, s.created_at DESC LIMIT 1`,
    )
    .bind(profile.sub, profile.email, classroomId ?? null, classroomId ?? null)
    .first<StudentRow>();
}

/** Xóa lớp cùng tài khoản, tiến độ, bài giao và kết quả thi của lớp */
async function removeClassroom(db: D1DatabaseLike, cls: { id: string; code: string }): Promise<void> {
  if (cls.code === SELF_STUDY_CODE) {
    throw new HttpError(400, 'Đây là lớp chung của mọi người tự học nên không xóa được.');
  }
  await ensureContestSchema(db);
  await db.batch([...deleteClassroomStatements(db, cls.id), ...contestCleanupStatements(db, { classroomId: cls.id })]);
}

async function requireTeacherClassroom(db: D1DatabaseLike, teacherId: string, classroomId: string): Promise<ClassroomRow> {
  const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(classroomId).first<ClassroomRow>();
  if (!cls) {
    throw new HttpError(404, 'Không tìm thấy lớp học.');
  }
  if (cls.teacher_id !== teacherId) {
    const t = await db.prepare('SELECT is_admin FROM teachers WHERE id = ?').bind(teacherId).first<{ is_admin?: number }>();
    if (!t || Number(t.is_admin) !== 1) {
      throw new HttpError(404, 'Không tìm thấy lớp học hoặc bạn không có quyền quản lý lớp này.');
    }
  }
  return cls;
}

async function allocateUniqueClassCode(db: D1DatabaseLike, preferred?: string): Promise<string> {
  if (preferred) {
    const code = preferred.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code.length < 4 || code.length > 8) {
      throw new HttpError(400, 'Mã lớp tùy chỉnh cần 4–8 ký tự chữ hoặc số.');
    }
    const existing = await db.prepare('SELECT id FROM classrooms WHERE code = ?').bind(code).first();
    if (existing) throw new HttpError(409, `Mã lớp ${code} đã tồn tại, hãy chọn mã khác.`);
    return code;
  }
  for (let i = 0; i < 8; i++) {
    const code = generateClassCode(6);
    const existing = await db.prepare('SELECT id FROM classrooms WHERE code = ?').bind(code).first();
    if (!existing) return code;
  }
  throw new HttpError(500, 'Không thể tạo mã lớp duy nhất, vui lòng thử lại.');
}

function sanitizeClientState(raw: unknown): CloudClientState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const out: CloudClientState = {};
  if (obj.lastActiveDate === null || typeof obj.lastActiveDate === 'string') {
    const d = obj.lastActiveDate ? str(obj.lastActiveDate, 20) : null;
    if (!d || /^\d{4}-\d{2}-\d{2}$/.test(d)) out.lastActiveDate = d;
  }
  if (typeof obj.todayXp === 'number') out.todayXp = Math.max(0, Math.min(100_000, Math.floor(obj.todayXp)));
  if (typeof obj.todayNodesDone === 'number') out.todayNodesDone = Math.max(0, Math.min(1000, Math.floor(obj.todayNodesDone)));
  if (typeof obj.todayPerfectNodes === 'number') out.todayPerfectNodes = Math.max(0, Math.min(1000, Math.floor(obj.todayPerfectNodes)));
  if (typeof obj.todayBossPassed === 'number') out.todayBossPassed = Math.max(0, Math.min(1000, Math.floor(obj.todayBossPassed)));
  if (obj.nextHeartAt === null) out.nextHeartAt = null;
  else if (typeof obj.nextHeartAt === 'number' && Number.isFinite(obj.nextHeartAt)) out.nextHeartAt = obj.nextHeartAt;
  if (Array.isArray(obj.unlockedUnitJumpIds)) out.unlockedUnitJumpIds = sanitizeUnitIds(obj.unlockedUnitJumpIds);
  if (obj.theme === 'light' || obj.theme === 'dark') out.theme = obj.theme;
  if (typeof obj.soundEnabled === 'boolean') out.soundEnabled = obj.soundEnabled;
  if (obj.mistakes && typeof obj.mistakes === 'object' && !Array.isArray(obj.mistakes)) {
    const mistakes: Record<string, CloudMistakeRecord> = {};
    for (const [k, v] of Object.entries(obj.mistakes as Record<string, unknown>).slice(0, 500)) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) continue;
      const rec = v as Record<string, unknown>;
      const exId = str(rec.exerciseId || k, 50);
      if (!exId) continue;
      mistakes[exId] = {
        exerciseId: exId,
        unitId: str(rec.unitId, 30),
        nodeId: str(rec.nodeId, 40),
        conceptTag: str(rec.conceptTag, 80),
        wrongCount: Math.max(1, Math.min(10_000, Math.floor(Number(rec.wrongCount) || 1))),
        consecutiveCorrect: Math.max(0, Math.min(100, Math.floor(Number(rec.consecutiveCorrect) || 0))),
        lastWrongAt: str(rec.lastWrongAt, 40) || new Date().toISOString(),
        lastCorrectDate: typeof rec.lastCorrectDate === 'string' ? str(rec.lastCorrectDate, 20) : null,
      };
    }
    out.mistakes = mistakes;
  }
  return out;
}

function mergeClientState(prevRaw: CloudClientState, incomingRaw: unknown): CloudClientState {
  const prev = sanitizeClientState(prevRaw);
  const inc = sanitizeClientState(incomingRaw);
  if (Object.keys(inc).length === 0) return prev;

  const prevDate = prev.lastActiveDate || '';
  const incDate = inc.lastActiveDate || '';
  let lastActiveDate = prev.lastActiveDate ?? null;
  let todayXp = prev.todayXp ?? 0;
  let todayNodesDone = prev.todayNodesDone ?? 0;
  let todayPerfectNodes = prev.todayPerfectNodes ?? 0;
  let todayBossPassed = prev.todayBossPassed ?? 0;

  if (incDate > prevDate) {
    lastActiveDate = inc.lastActiveDate ?? null;
    todayXp = inc.todayXp ?? 0;
    todayNodesDone = inc.todayNodesDone ?? 0;
    todayPerfectNodes = inc.todayPerfectNodes ?? 0;
    todayBossPassed = inc.todayBossPassed ?? 0;
  } else if (incDate && incDate === prevDate) {
    todayXp = Math.max(todayXp, inc.todayXp ?? 0);
    todayNodesDone = Math.max(todayNodesDone, inc.todayNodesDone ?? 0);
    todayPerfectNodes = Math.max(todayPerfectNodes, inc.todayPerfectNodes ?? 0);
    todayBossPassed = Math.max(todayBossPassed, inc.todayBossPassed ?? 0);
  }

  const mistakes: Record<string, CloudMistakeRecord> = { ...(prev.mistakes || {}) };
  for (const [id, m] of Object.entries(inc.mistakes || {})) {
    const old = mistakes[id];
    if (!old || m.wrongCount > old.wrongCount) {
      mistakes[id] = m;
    } else if (m.wrongCount === old.wrongCount) {
      const mDate = m.lastCorrectDate || '';
      const oDate = old.lastCorrectDate || '';
      if (m.consecutiveCorrect > old.consecutiveCorrect || mDate > oDate) {
        mistakes[id] = m;
      }
    }
  }

  return {
    lastActiveDate,
    todayXp,
    todayNodesDone,
    todayPerfectNodes,
    todayBossPassed,
    nextHeartAt: inc.nextHeartAt !== undefined ? inc.nextHeartAt : (prev.nextHeartAt ?? null),
    unlockedUnitJumpIds: [...new Set([...(prev.unlockedUnitJumpIds || []), ...(inc.unlockedUnitJumpIds || [])])],
    mistakes,
    theme: inc.theme ?? prev.theme,
    soundEnabled: inc.soundEnabled !== undefined ? inc.soundEnabled : prev.soundEnabled,
  };
}

/** Tạo lớp Tự học Đám mây (TUHOC) khi có người học chọn tự học mà chưa vào lớp thầy cô */
async function ensureSelfStudyClassroom(db: D1DatabaseLike): Promise<ClassroomRow> {
  const existing = await db.prepare('SELECT * FROM classrooms WHERE code = ?').bind(SELF_STUDY_CODE).first<ClassroomRow>();
  if (existing) return existing;
  // Chỉ Admin đứng tên lớp này: giáo viên thường không được thấy toàn bộ người tự học. Ưu tiên Admin thật hơn Admin mẫu.
  const admin = await db
    .prepare(
      "SELECT id FROM teachers WHERE is_admin = 1 AND COALESCE(status, 'active') = 'active' ORDER BY id = ?, created_at LIMIT 1",
    )
    .bind(DEMO_ADMIN_ID)
    .first<{ id: string }>();
  let ownerId = admin?.id;
  const now = new Date().toISOString();
  if (!ownerId) {
    ownerId = 't_system_self';
    const { hash, salt } = await hashSecret(randomHex(24));
    await db
      .prepare(
        'INSERT OR IGNORE INTO teachers (id, username, display_name, is_admin, pass_hash, salt, created_at) VALUES (?, ?, ?, 0, ?, ?, ?)',
      )
      .bind(ownerId, 'system_self', 'Hệ thống Tự học PyHero', hash, salt, now)
      .run();
  }
  await db
    .prepare(
      'INSERT OR IGNORE INTO classrooms (id, code, name, teacher_id, allow_self_join, unlocked_units_json, created_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
    )
    .bind('cls_self_study', SELF_STUDY_CODE, 'Tự học Đám mây PyHero', ownerId, '[]', now)
    .run();
  return (await db.prepare('SELECT * FROM classrooms WHERE code = ?').bind(SELF_STUDY_CODE).first<ClassroomRow>())!;
}

async function findClassroomByCode(db: D1DatabaseLike, code: string): Promise<ClassroomRow | null> {
  if (!code) return null;
  if (code === SELF_STUDY_CODE) return ensureSelfStudyClassroom(db);
  return db.prepare('SELECT * FROM classrooms WHERE code = ?').bind(code).first<ClassroomRow>();
}

/** Tiến độ đã lưu của học sinh, gửi về máy ngay sau khi đăng nhập */
async function loadSavedProgress(db: D1DatabaseLike, studentId: string) {
  const prog = await db.prepare('SELECT * FROM student_progress WHERE student_id = ?').bind(studentId).first<ProgressRow>();
  if (!prog) return null;
  return {
    xp: Number(prog.xp || 0),
    streak: Number(prog.streak || 0),
    hearts: Number(prog.hearts ?? 5),
    completedNodes: parseJsonSafe<Record<string, unknown>>(prog.completed_nodes_json, {}),
    mistakeStats: parseJsonSafe<Record<string, number>>(prog.mistake_stats_json, {}),
    clientState: sanitizeClientState(parseJsonSafe<CloudClientState>(prog.client_state_json, {})),
    itemResults: await loadItemResults(db, studentId),
  };
}

async function buildStudentClassroomPayload(db: D1DatabaseLike, student: StudentRow, classroom: ClassroomRow) {
  const [assignmentsRes, rosterRes] = await Promise.all([
    db.prepare('SELECT * FROM assignments WHERE classroom_id = ? ORDER BY created_at DESC').bind(classroom.id).all<AssignmentRow>(),
    db
      .prepare(
        `SELECT s.id, s.display_name, s.avatar, COALESCE(p.xp, 0) AS xp, COALESCE(p.streak, 0) AS streak,
                COALESCE(p.completed_nodes_json, '{}') AS completed_nodes_json
         FROM students s
         LEFT JOIN student_progress p ON p.student_id = s.id
         WHERE s.classroom_id = ?
         ORDER BY xp DESC, s.display_name ASC`,
      )
      .bind(classroom.id)
      .all<{
        id: string;
        display_name: string;
        avatar: string;
        xp: number;
        streak: number;
        completed_nodes_json: string;
      }>(),
  ]);

  const leaderboard = rosterRes.results.map((r) => {
    const completed = parseJsonSafe<Record<string, unknown>>(r.completed_nodes_json, {});
    return {
      id: r.id,
      displayName: r.display_name,
      avatar: r.avatar || '🐍',
      xp: Number(r.xp || 0),
      streak: Number(r.streak || 0),
      completedCount: Object.keys(completed).length,
      isMe: r.id === student.id,
    };
  });

  return {
    classroom: serializeClassroom(classroom),
    assignments: assignmentsRes.results.map(serializeAssignment),
    leaderboard,
  };
}

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method;

  if (path === '/api/health') {
    return method === 'GET' ? json({ success: true, hasD1: !!env.DB }) : fail(405, 'Method Not Allowed');
  }

  try {
    checkOrigin(request);
    const db = requireDb(env);
    await ensureSchema(db);
    const settings = await getRuntimeSettings(db, env);
    if (settings.demoAccountsEnabled) {
      await ensureDemoAccounts(db);
    } else {
      await revokeDemoSessionsOnce(db);
    }

    // ---------------- AUTH CHUNG ----------------
    if (path === '/api/auth/config' && method === 'GET') {
      return json({
        success: true,
        googleClientId: settings.googleClientId || null,
        firebaseApiKey: settings.firebaseApiKey || null,
        firebaseProjectId: settings.firebaseProjectId || null,
        firebaseAuthDomain: settings.firebaseAuthDomain || null,
        demoAccountsEnabled: settings.demoAccountsEnabled,
        requireTeacherInvite: Boolean(settings.teacherInviteCode),
      });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      const s = await getSession(db, request);
      if (!s) return json({ success: true, role: null });
      if (s.role === 'teacher') {
        const t = await db
          .prepare('SELECT id, username, display_name, email, is_admin, status FROM teachers WHERE id = ?')
          .bind(s.subjectId)
          .first<{
            id: string;
            username: string;
            display_name: string;
            email: string | null;
            is_admin: number;
            status: string | null;
          }>();
        // Tài khoản chưa được duyệt hoặc bị khóa không được coi là đã đăng nhập
        if (!t || (t.status && t.status !== 'active')) return json({ success: true, role: null });
        const serialized = serializeTeacherPublic(t);
        return json({
          success: true,
          role: serialized.isAdmin ? 'admin' : 'teacher',
          teacher: serialized,
        });
      }
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) return json({ success: true, role: null });
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      return json({
        success: true,
        role: 'student',
        student: serializeStudentPublic(st),
        classroom: cls ? serializeClassroom(cls) : null,
        progress: await loadSavedProgress(db, st.id),
      });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const s = await getSession(db, request);
      if (s) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(s.tokenHash).run();
      return json({ success: true });
    }

    // ---------------- GOOGLE OAUTH ----------------
    if (path === '/api/auth/account' && method === 'PATCH') {
      const session = await getSession(db, request);
      if (!session) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập.');
      await requireRole(db, request, session.role);
      const id = session.subjectId;
      if (DEMO_ACCOUNT_SET.has(id)) {
        throw new HttpError(403, 'Đây là tài khoản mẫu dùng chung nên không đổi được tên và mật khẩu.');
      }
      const body = await readJson<{ displayName?: string; currentSecret?: string; newSecret?: string }>(request);
      const isStudent = session.role === 'student';
      const st = isStudent ? await db.prepare('SELECT * FROM students WHERE id = ?').bind(id).first<StudentRow>() : null;
      const teacher = isStudent ? null : await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(id).first<TeacherRow>();
      const account = st ?? teacher;
      if (!account) throw new HttpError(404, 'Không tìm thấy tài khoản.');

      const updates: D1PreparedStatementLike[] = [];
      const table = isStudent ? 'students' : 'teachers';
      if (body.displayName !== undefined) {
        const displayName = str(body.displayName, 80);
        if (displayName.length < 2) throw new HttpError(400, 'Tên hiển thị cần ít nhất 2 ký tự.');
        if (st) {
          const cls = await db.prepare('SELECT code FROM classrooms WHERE id = ?').bind(st.classroom_id).first<{ code: string }>();
          if (cls?.code !== SELF_STUDY_CODE) {
            throw new HttpError(403, 'Tên trong lớp do thầy/cô quản lý. Hãy nhờ thầy/cô sửa giúp.');
          }
        }
        updates.push(db.prepare(`UPDATE ${table} SET display_name = ? WHERE id = ?`).bind(displayName, id));
        account.display_name = displayName;
      }
      if (body.newSecret !== undefined) {
        const next = isStudent ? str(body.newSecret, 12) : String(body.newSecret);
        if (isStudent && !PIN_FORMAT.test(next)) throw new HttpError(400, 'Mã PIN mới cần 4–8 ký tự chữ hoặc số.');
        if (!isStudent && next.length < 8) throw new HttpError(400, 'Mật khẩu mới cần ít nhất 8 ký tự.');
        const rateKey = `p:${id}`;
        await checkRateLimit(db, rateKey);
        const current = isStudent ? str(body.currentSecret, 20) : String(body.currentSecret ?? '');
        if (!(await verifySecret(current, st?.pin_hash ?? teacher!.pass_hash, account.salt))) {
          await recordFailure(db, rateKey);
          throw new HttpError(400, isStudent ? 'Mã PIN hiện tại chưa đúng.' : 'Mật khẩu hiện tại chưa đúng.');
        }
        await clearFailures(db, rateKey);
        const { hash, salt } = await hashSecret(next);
        updates.push(
          db.prepare(`UPDATE ${table} SET ${isStudent ? 'pin_hash' : 'pass_hash'} = ?, salt = ? WHERE id = ?`).bind(hash, salt, id),
          // Các máy khác phải đăng nhập lại bằng mã mới
          db.prepare('DELETE FROM sessions WHERE subject_id = ? AND token_hash != ?').bind(id, session.tokenHash),
        );
      }
      if (updates.length === 0) throw new HttpError(400, 'Chưa có thay đổi nào để lưu.');
      await db.batch(updates);
      return json({ success: true, ...(st ? { student: serializeStudentPublic(st) } : { teacher: serializeTeacherPublic(teacher!) }) });
    }

    if (path === '/api/auth/google' && method === 'POST') {
      if (!settings.googleClientId && !settings.firebaseProjectId) {
        throw new HttpError(
          503,
          'Máy chủ chưa cấu hình Google OAuth / Firebase. Admin có thể cấu hình ngay trong trang Quản trị (/admin).',
        );
      }
      const body = await readJson<{
        idToken?: string;
        role?: string;
        classCode?: string;
        initialProgress?: {
          xp?: number;
          streak?: number;
          hearts?: number;
          completedNodes?: Record<string, unknown>;
          mistakeStats?: Record<string, number>;
          clientState?: unknown;
        };
      }>(request, SYNC_BODY_LIMIT);

      const profile = await verifyGoogleIdToken(
        String(body.idToken || ''),
        settings.googleClientId,
        undefined,
        settings.firebaseProjectId,
      );
      const requestedRole = body.role === 'admin' ? 'admin' : body.role === 'student' ? 'student' : 'teacher';

      if (requestedRole === 'teacher' || requestedRole === 'admin') {
        let teacher = await db
          .prepare('SELECT * FROM teachers WHERE google_sub = ? OR LOWER(email) = ? LIMIT 1')
          .bind(profile.sub, profile.email)
          .first<TeacherRow>();

        const shouldBeAdmin = isConfiguredAdminEmail(profile.email, settings.adminEmails);
        let justRequested = false;

        if (!teacher) {
          if (requestedRole === 'admin' && !shouldBeAdmin) {
            throw new HttpError(403, `Email ${profile.email} chưa được cấp quyền Quản trị viên (Admin).`);
          }
          const username = await allocateUniqueTeacherUsername(db, profile.email);
          const { hash, salt } = await hashSecret(randomHex(24));
          const id = `t_${randomHex(8)}`;
          const now = new Date().toISOString();
          // Email nằm trong danh sách Admin được dùng ngay; mọi email khác chỉ tạo yêu cầu CHỜ DUYỆT
          const initialStatus = shouldBeAdmin ? 'active' : 'pending';
          justRequested = !shouldBeAdmin;
          await db
            .prepare(
              'INSERT INTO teachers (id, username, display_name, email, google_sub, is_admin, status, pass_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            )
            .bind(id, username, profile.name, profile.email, profile.sub, shouldBeAdmin ? 1 : 0, initialStatus, hash, salt, now)
            .run();
          teacher = (await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(id).first<TeacherRow>())!;
        } else {
          const nextIsAdmin = shouldBeAdmin ? 1 : Number(teacher.is_admin || 0);
          const nextStatus = shouldBeAdmin ? 'active' : teacher.status || 'active';
          if (
            teacher.google_sub !== profile.sub ||
            teacher.email !== profile.email ||
            Number(teacher.is_admin || 0) !== nextIsAdmin ||
            (teacher.status || 'active') !== nextStatus
          ) {
            await db
              .prepare('UPDATE teachers SET google_sub = ?, email = ?, is_admin = ?, status = ? WHERE id = ?')
              .bind(profile.sub, profile.email, nextIsAdmin, nextStatus, teacher.id)
              .run();
            teacher.google_sub = profile.sub;
            teacher.email = profile.email;
            teacher.is_admin = nextIsAdmin;
            teacher.status = nextStatus;
          }
        }

        // Quyền giáo viên chỉ có hiệu lực sau khi Admin duyệt: chưa duyệt thì KHÔNG cấp phiên đăng nhập
        if (justRequested) {
          throw new HttpError(
            403,
            `Đã gửi yêu cầu làm giáo viên cho ${profile.email}. ${TEACHER_PENDING_MESSAGE}`,
            { pendingApproval: true, justRequested: true },
          );
        }
        assertTeacherActive(teacher.status);
        if (requestedRole === 'admin' && Number(teacher.is_admin) !== 1) {
          throw new HttpError(403, `Tài khoản Google (${profile.email}) không có quyền Admin.`);
        }

        const token = await createSession(db, 'teacher', teacher.id);
        const serialized = serializeTeacherPublic(teacher);
        return json({
          success: true,
          role: serialized.isAdmin ? 'admin' : 'teacher',
          token,
          teacher: serialized,
        });
      }

      // Google Student Flow
      const classCode = str(body.classCode, 12).toUpperCase();
      if (classCode) {
        let cls = await findClassroomByCode(db, classCode);
        if (!cls) throw new HttpError(404, 'Không tìm thấy lớp học với mã này. Hãy hỏi lại thầy/cô nhé.');
        let student = await findGoogleStudent(db, profile, cls.id);

        // Đã học bằng tài khoản Google này ở nơi khác thì dùng tiếp tài khoản đó, đừng tạo một tài khoản trống
        if (!student && cls.code === SELF_STUDY_CODE) {
          // Tự học rồi đã chuyển vào lớp thầy cô, nay đăng nhập lại ở mục Tự học (lựa chọn mặc định)
          student = await findGoogleStudent(db, profile);
          const current = student
            ? await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(student.classroom_id).first<ClassroomRow>()
            : null;
          if (current) cls = current;
          else student = null;
        } else if (!student && Number(cls.allow_self_join) === 1) {
          // Đang tự học, nay nhập mã lớp thầy cô ngay ở màn đăng nhập
          const selfStudy = await ensureSelfStudyClassroom(db);
          const learner = await findGoogleStudent(db, profile, selfStudy.id);
          if (learner) student = await moveStudentToClass(db, learner, cls);
        }

        if (!student) {
          if (Number(cls.allow_self_join) !== 1) {
            throw new HttpError(403, 'Lớp học này đang khóa tự đăng ký.');
          }
          const username = await allocateUniqueStudentUsername(db, cls.id, profile.email);
          const { hash, salt } = await hashSecret(randomHex(24));
          const studentId = `st_${randomHex(8)}`;
          const now = new Date().toISOString();
          const initXp = Math.max(0, Math.min(1_000_000, Number(body.initialProgress?.xp || 0) || 0));
          const initStreak = Math.max(0, Math.min(3650, Number(body.initialProgress?.streak || 0) || 0));
          const initHearts = boundedNumber(body.initialProgress?.hearts, 0, 5, 5);
          const initNodes = JSON.stringify(body.initialProgress?.completedNodes || {});
          const initMistakes = JSON.stringify(body.initialProgress?.mistakeStats || {});
          const initClientState = JSON.stringify(sanitizeClientState(body.initialProgress?.clientState));
          await db.batch([
            db
              .prepare(
                'INSERT INTO students (id, classroom_id, username, display_name, email, google_sub, avatar, pin_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
              )
              .bind(studentId, cls.id, username, profile.name, profile.email, profile.sub, 'bibi', hash, salt, now),
            db
              .prepare(
                'INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, client_state_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
              )
              .bind(studentId, initXp, initStreak, initHearts, initNodes, initMistakes, initClientState, now),
          ]);
          student = (await db.prepare('SELECT * FROM students WHERE id = ?').bind(studentId).first<StudentRow>())!;
        }
        if (student.google_sub !== profile.sub || student.email !== profile.email) {
          await db
            .prepare('UPDATE students SET google_sub = ?, email = ? WHERE id = ?')
            .bind(profile.sub, profile.email, student.id)
            .run();
          student.google_sub = profile.sub;
          student.email = profile.email;
        }

        const token = await createSession(db, 'student', student.id);
        const payload = await buildStudentClassroomPayload(db, student, cls);
        return json({
          success: true,
          role: 'student',
          token,
          student: serializeStudentPublic(student),
          progress: await loadSavedProgress(db, student.id),
          ...payload,
        });
      }

      const existingStudent = await findGoogleStudent(db, profile);
      if (!existingStudent) {
        return fail(428, 'Hãy nhập Mã lớp (6 ký tự, VD: DEMO10) rồi bấm Vào lớp bằng Google lần đầu.', {
          needsClassCode: true,
        });
      }
      if (existingStudent.google_sub !== profile.sub || existingStudent.email !== profile.email) {
        await db
          .prepare('UPDATE students SET google_sub = ?, email = ? WHERE id = ?')
          .bind(profile.sub, profile.email, existingStudent.id)
          .run();
        existingStudent.google_sub = profile.sub;
        existingStudent.email = profile.email;
      }
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(existingStudent.classroom_id).first<ClassroomRow>();
      if (!cls) {
        throw new HttpError(404, 'Lớp học liên kết với tài khoản Google này không còn tồn tại.');
      }
      const token = await createSession(db, 'student', existingStudent.id);
      const payload = await buildStudentClassroomPayload(db, existingStudent, cls);
      return json({
        success: true,
        role: 'student',
        token,
        student: serializeStudentPublic(existingStudent),
        progress: await loadSavedProgress(db, existingStudent.id),
        ...payload,
      });
    }

    // ---------------- ADMIN AUTH & MANAGEMENT ----------------
    if (path === '/api/auth/admin/login' && method === 'POST') {
      const body = await readJson<{ username?: string; password?: string }>(request);
      const username = str(body.username, 40).toLowerCase();
      const rateKey = `a:${username}:${clientIp(request)}`;
      await checkRateLimit(db, rateKey);

      const row = await db.prepare('SELECT * FROM teachers WHERE username = ?').bind(username).first<TeacherRow>();
      const ok = row ? await verifySecret(String(body.password || ''), row.pass_hash, row.salt) : false;
      if (!ok || !row) {
        await recordFailure(db, rateKey);
        throw new HttpError(401, 'Tên đăng nhập hoặc mật khẩu Admin chưa đúng.');
      }
      if (Number(row.is_admin) !== 1) {
        throw new HttpError(403, 'Tài khoản này không có quyền Quản trị viên (Admin).');
      }
      if (!settings.demoAccountsEnabled && DEMO_ACCOUNT_SET.has(row.id)) {
        throw new HttpError(403, 'Tài khoản mẫu đang bị tắt trong Cấu hình hệ thống.');
      }
      assertTeacherActive(row.status);
      await clearFailures(db, rateKey);
      const token = await createSession(db, 'teacher', row.id);
      return json({
        success: true,
        token,
        teacher: serializeTeacherPublic(row),
      });
    }

    if (path === '/api/admin/overview' && method === 'GET') {
      await requireAdmin(db, request);
      const [teachersRes, classesRes, statsRow] = await Promise.all([
        db
          .prepare(
            `SELECT t.id, t.username, t.display_name, t.email, t.is_admin, t.status, t.created_at,
                    (SELECT COUNT(*) FROM classrooms c WHERE c.teacher_id = t.id) AS class_count,
                    (SELECT COUNT(*) FROM students st JOIN classrooms c2 ON st.classroom_id = c2.id WHERE c2.teacher_id = t.id) AS student_count
             FROM teachers t
             ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END, t.is_admin DESC, t.created_at DESC`,
          )
          .all<{
            id: string;
            username: string;
            display_name: string;
            email: string | null;
            is_admin: number;
            created_at: string;
            class_count: number;
            student_count: number;
          }>(),
        db
          .prepare(
            `SELECT c.*, t.display_name AS teacher_name, t.username AS teacher_username,
                    (SELECT COUNT(*) FROM students st WHERE st.classroom_id = c.id) AS student_count,
                    (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id) AS assignment_count,
                    (SELECT COALESCE(SUM(p.xp), 0) FROM student_progress p JOIN students st2 ON st2.id = p.student_id WHERE st2.classroom_id = c.id) AS total_xp
             FROM classrooms c
             LEFT JOIN teachers t ON t.id = c.teacher_id
             ORDER BY c.created_at DESC`,
          )
          .all<
            ClassroomRow & {
              teacher_name: string | null;
              teacher_username: string | null;
              student_count: number;
              assignment_count: number;
              total_xp: number;
            }
          >(),
        db
          .prepare(
            `SELECT
               (SELECT COUNT(*) FROM teachers) AS teacher_count,
               (SELECT COUNT(*) FROM teachers WHERE status = 'pending') AS pending_teacher_count,
               (SELECT COUNT(*) FROM classrooms) AS class_count,
               (SELECT COUNT(*) FROM students) AS student_count,
               (SELECT COALESCE(SUM(xp), 0) FROM student_progress) AS total_xp,
               (SELECT COUNT(*) FROM boss_submissions) AS boss_submission_count,
               (SELECT COUNT(*) FROM sessions WHERE expires_at > ?) AS active_session_count`,
          )
          .bind(Date.now())
          .first<{
            teacher_count: number;
            pending_teacher_count: number;
            class_count: number;
            student_count: number;
            total_xp: number;
            boss_submission_count: number;
            active_session_count: number;
          }>(),
      ]);

      return json({
        success: true,
        stats: {
          teacherCount: Number(statsRow?.teacher_count || 0),
          pendingTeacherCount: Number(statsRow?.pending_teacher_count || 0),
          classCount: Number(statsRow?.class_count || 0),
          studentCount: Number(statsRow?.student_count || 0),
          totalXp: Number(statsRow?.total_xp || 0),
          bossSubmissionCount: Number(statsRow?.boss_submission_count || 0),
          activeSessionCount: Number(statsRow?.active_session_count || 0),
        },
        teachers: teachersRes.results.map((t) => ({
          ...serializeTeacherPublic(t),
          classCount: Number(t.class_count || 0),
          studentCount: Number(t.student_count || 0),
          createdAt: t.created_at,
        })),
        classrooms: classesRes.results.map((c) => ({
          ...serializeClassroom(c),
          teacherId: c.teacher_id,
          teacherName: c.teacher_name || '—',
          teacherUsername: c.teacher_username || '—',
          studentCount: Number(c.student_count || 0),
          assignmentCount: Number(c.assignment_count || 0),
          totalXp: Number(c.total_xp || 0),
        })),
      });
    }

    if (path === '/api/admin/teachers' && method === 'POST') {
      await requireAdmin(db, request);
      const body = await readJson<{
        username?: string;
        displayName?: string;
        password?: string;
        email?: string;
        isAdmin?: boolean;
      }>(request);
      const username = str(body.username, 40).toLowerCase();
      if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập cần 2–40 ký tự không dấu (a-z, 0-9, ., _, -).');
      }
      const password = String(body.password || '');
      if (password.length < 8) {
        throw new HttpError(400, 'Mật khẩu cần ít nhất 8 ký tự.');
      }
      const dup = await db.prepare('SELECT id FROM teachers WHERE username = ?').bind(username).first();
      if (dup) throw new HttpError(409, 'Tên đăng nhập này đã tồn tại.');

      const displayName = str(body.displayName, 80) || username;
      const email = body.email ? str(body.email, 120).toLowerCase() : null;
      const isAdmin = body.isAdmin ? 1 : 0;
      const { hash, salt } = await hashSecret(password);
      const id = `t_${randomHex(8)}`;
      const now = new Date().toISOString();
      await db
        .prepare(
          'INSERT INTO teachers (id, username, display_name, email, is_admin, pass_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, username, displayName, email, isAdmin, hash, salt, now)
        .run();
      return json(
        {
          success: true,
          teacher: { id, username, displayName, email, isAdmin: isAdmin === 1, status: 'active' },
        },
        201,
      );
    }

    const adminTeacherMatch = path.match(/^\/api\/admin\/teachers\/([^/]+)$/);
    if (adminTeacherMatch && method === 'PATCH') {
      const { admin, session } = await requireAdmin(db, request);
      const targetId = adminTeacherMatch[1];
      const target = await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(targetId).first<TeacherRow>();
      if (!target) throw new HttpError(404, 'Không tìm thấy tài khoản giáo viên.');

      const body = await readJson<{
        isAdmin?: boolean;
        password?: string;
        displayName?: string;
        status?: string;
      }>(request);
      if (body.isAdmin === false && target.id === admin.id) {
        throw new HttpError(400, 'Không thể tự hạ quyền Admin của chính mình.');
      }
      if (body.status !== undefined && !['active', 'pending', 'suspended'].includes(body.status)) {
        throw new HttpError(400, 'Trạng thái tài khoản không hợp lệ.');
      }
      if (body.status !== undefined && body.status !== 'active' && target.id === admin.id) {
        throw new HttpError(400, 'Không thể tự khóa tài khoản Admin của chính mình.');
      }

      let nextIsAdmin = body.isAdmin !== undefined ? (body.isAdmin ? 1 : 0) : Number(target.is_admin || 0);
      let nextStatus = body.status !== undefined ? body.status : target.status || 'active';
      // Cấp quyền Admin cho một tài khoản đồng nghĩa với việc duyệt tài khoản đó
      if (body.isAdmin === true && body.status === undefined) nextStatus = 'active';
      if (nextIsAdmin === 1 && nextStatus !== 'active' && Number(target.is_admin) !== 1) {
        nextIsAdmin = 0;
      }
      // Luôn phải còn ít nhất một Admin đang hoạt động
      const losesAdmin =
        Number(target.is_admin) === 1 && (nextIsAdmin !== 1 || nextStatus !== 'active') && (target.status || 'active') === 'active';
      if (losesAdmin) {
        const others = await db
          .prepare("SELECT COUNT(*) AS n FROM teachers WHERE is_admin = 1 AND COALESCE(status, 'active') = 'active' AND id != ?")
          .bind(target.id)
          .first<{ n: number }>();
        if (Number(others?.n || 0) < 1) {
          throw new HttpError(400, 'Phải còn ít nhất một Admin đang hoạt động.');
        }
      }
      const nextDisplayName = body.displayName !== undefined ? str(body.displayName, 80) || target.display_name : target.display_name;
      if (body.password !== undefined) {
        const pwd = String(body.password);
        if (pwd.length < 8) throw new HttpError(400, 'Mật khẩu mới cần ít nhất 8 ký tự.');
        const { hash, salt } = await hashSecret(pwd);
        await db
          .prepare('UPDATE teachers SET is_admin = ?, status = ?, display_name = ?, pass_hash = ?, salt = ? WHERE id = ?')
          .bind(nextIsAdmin, nextStatus, nextDisplayName, hash, salt, target.id)
          .run();
      } else {
        await db
          .prepare('UPDATE teachers SET is_admin = ?, status = ?, display_name = ? WHERE id = ?')
          .bind(nextIsAdmin, nextStatus, nextDisplayName, target.id)
          .run();
      }
      // Đổi mật khẩu, khóa, đưa về chờ duyệt hoặc hạ quyền Admin thì buộc đăng nhập lại ở mọi máy,
      // trừ phiên của Admin đang tự đổi mật khẩu cho mình
      if (body.password !== undefined || nextStatus !== 'active' || (Number(target.is_admin) === 1 && nextIsAdmin !== 1)) {
        await db
          .prepare('DELETE FROM sessions WHERE subject_id = ? AND token_hash != ?')
          .bind(target.id, session.tokenHash)
          .run();
      }

      const updated = (await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(target.id).first<TeacherRow>())!;
      return json({ success: true, teacher: serializeTeacherPublic(updated) });
    }

    if (adminTeacherMatch && method === 'DELETE') {
      const { admin } = await requireAdmin(db, request);
      const targetId = adminTeacherMatch[1];
      if (targetId === admin.id) {
        throw new HttpError(400, 'Không thể tự xóa tài khoản Admin đang đăng nhập.');
      }
      if (targetId === DEMO_ADMIN_ID && settings.demoAccountsEnabled) {
        throw new HttpError(
          400,
          'Khi còn bật Tài khoản Mẫu, tài khoản này sẽ tự được tạo lại. Hãy tắt “Tài khoản Mẫu 1 chạm” trong Cấu hình hệ thống trước.',
        );
      }
      const target = await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(targetId).first<TeacherRow>();
      if (!target) throw new HttpError(404, 'Không tìm thấy tài khoản giáo viên.');

      const clsRows = await db
        .prepare('SELECT id FROM classrooms WHERE teacher_id = ? AND code != ?')
        .bind(targetId, SELF_STUDY_CODE)
        .all<{ id: string }>();
      await ensureContestSchema(db);
      await db.batch([
        // Lớp tự học là của chung: giao lại cho Admin đang thao tác, không xóa theo người đứng tên
        db.prepare('UPDATE classrooms SET teacher_id = ? WHERE teacher_id = ? AND code = ?').bind(admin.id, targetId, SELF_STUDY_CODE),
        ...clsRows.results.flatMap((c) => [...deleteClassroomStatements(db, c.id), ...contestCleanupStatements(db, { classroomId: c.id })]),
        ...deleteAuthorStatements(db, targetId),
        db.prepare('DELETE FROM contest_sets WHERE teacher_id = ?').bind(targetId),
        db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(targetId),
        db.prepare('DELETE FROM teachers WHERE id = ?').bind(targetId),
      ]);
      return json({ success: true });
    }

    const adminClassMatch = path.match(/^\/api\/admin\/classes\/([^/]+)$/);
    if (adminClassMatch && method === 'DELETE') {
      await requireAdmin(db, request);
      const classId = adminClassMatch[1];
      const cls = await db.prepare('SELECT id, code FROM classrooms WHERE id = ?').bind(classId).first<{ id: string; code: string }>();
      if (!cls) throw new HttpError(404, 'Không tìm thấy lớp học.');
      await removeClassroom(db, cls);
      return json({ success: true });
    }

    if (path === '/api/admin/reset-demo' && method === 'POST') {
      await requireAdmin(db, request);
      await ensureContestSchema(db);
      await db.batch(contestCleanupStatements(db, { classroomId: DEMO_CLASS_ID }));
      await ensureDemoAccounts(db, true);
      return json({ success: true });
    }

    if (path === '/api/admin/settings' && method === 'GET') {
      await requireAdmin(db, request);
      return json({ success: true, settings });
    }

    if (path === '/api/admin/settings' && method === 'PUT') {
      const { admin } = await requireAdmin(db, request);
      const body = await readJson<{
        googleClientId?: string;
        firebaseApiKey?: string;
        firebaseProjectId?: string;
        firebaseAuthDomain?: string;
        adminEmails?: string;
        teacherInviteCode?: string;
        demoAccountsEnabled?: boolean;
      }>(request);

      if (body.demoAccountsEnabled === false && DEMO_ACCOUNT_SET.has(admin.id)) {
        throw new HttpError(
          400,
          'Không thể tắt tài khoản mẫu khi đang đăng nhập bằng tài khoản admin mẫu. Hãy đăng nhập bằng Google Admin trước.',
        );
      }

      await updateRuntimeSettings(db, {
        ...(body.googleClientId !== undefined ? { googleClientId: body.googleClientId } : {}),
        ...(body.firebaseApiKey !== undefined ? { firebaseApiKey: body.firebaseApiKey } : {}),
        ...(body.firebaseProjectId !== undefined ? { firebaseProjectId: body.firebaseProjectId } : {}),
        ...(body.firebaseAuthDomain !== undefined ? { firebaseAuthDomain: body.firebaseAuthDomain } : {}),
        ...(body.adminEmails !== undefined ? { adminEmails: body.adminEmails } : {}),
        ...(body.teacherInviteCode !== undefined ? { teacherInviteCode: body.teacherInviteCode } : {}),
        ...(body.demoAccountsEnabled !== undefined ? { demoAccountsEnabled: Boolean(body.demoAccountsEnabled) } : {}),
      });
      const updated = await getRuntimeSettings(db, env);
      if (updated.demoAccountsEnabled) {
        await ensureDemoAccounts(db);
      } else {
        // Thu hồi ngay các phiên đăng nhập của tài khoản mẫu để mật khẩu công khai không còn dùng được
        await db.batch(revokeDemoSessionStatements(db));
      }
      return json({ success: true, settings: updated });
    }

    // ---------------- TEACHER AUTH ----------------
    if (path === '/api/auth/teacher/register' && method === 'POST') {
      const body = await readJson<{ username?: string; displayName?: string; password?: string; inviteCode?: string }>(request);
      // Chống spam yêu cầu: mỗi IP chỉ gửi vài yêu cầu mỗi 15 phút
      const regKey = `r:${clientIp(request)}`;
      await checkRateLimit(db, regKey, 5);
      if (settings.teacherInviteCode) {
        // Đếm riêng số lần nhập sai mã mời, để không dò mã được mà cũng không trừ vào lượt gửi yêu cầu
        const inviteKey = `i:${clientIp(request)}`;
        await checkRateLimit(db, inviteKey);
        if (!safeEqual(str(body.inviteCode, 100), settings.teacherInviteCode)) {
          await recordFailure(db, inviteKey);
          throw new HttpError(403, 'Mã mời Giáo viên chưa đúng.');
        }
      }
      const username = str(body.username, 40).toLowerCase();
      if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập giáo viên cần 2–40 ký tự (chữ thường, số, ., _, -).');
      }
      const password = String(body.password || '');
      if (password.length < 8) {
        throw new HttpError(400, 'Mật khẩu giáo viên cần ít nhất 8 ký tự.');
      }
      const existing = await db.prepare('SELECT id FROM teachers WHERE username = ?').bind(username).first();
      if (existing) throw new HttpError(409, 'Tên đăng nhập này đã được sử dụng.');

      const displayName = str(body.displayName, 80) || username;
      const { hash, salt } = await hashSecret(password);
      const id = `t_${randomHex(8)}`;
      // Đăng ký tự do chỉ tạo yêu cầu CHỜ DUYỆT, không cấp phiên đăng nhập cho đến khi Admin duyệt
      await db
        .prepare(
          "INSERT INTO teachers (id, username, display_name, is_admin, status, pass_hash, salt, created_at) VALUES (?, ?, ?, 0, 'pending', ?, ?, ?)",
        )
        .bind(id, username, displayName, hash, salt, new Date().toISOString())
        .run();
      await recordFailure(db, regKey);
      return json(
        {
          success: true,
          pendingApproval: true,
          message: `Đã gửi yêu cầu tạo tài khoản giáo viên @${username}. ${TEACHER_PENDING_MESSAGE}`,
          teacher: { id, username, displayName, email: null, isAdmin: false, status: 'pending' },
        },
        202,
      );
    }

    if (path === '/api/auth/teacher/login' && method === 'POST') {
      const body = await readJson<{ username?: string; password?: string }>(request);
      const username = str(body.username, 40).toLowerCase();
      const rateKey = `t:${username}:${clientIp(request)}`;
      await checkRateLimit(db, rateKey);

      const row = await db.prepare('SELECT * FROM teachers WHERE username = ?').bind(username).first<TeacherRow>();
      const ok = row ? await verifySecret(String(body.password || ''), row.pass_hash, row.salt) : false;
      if (!ok || !row) {
        await recordFailure(db, rateKey);
        throw new HttpError(401, 'Tên đăng nhập hoặc mật khẩu giáo viên chưa đúng.');
      }
      await clearFailures(db, rateKey);
      if (!settings.demoAccountsEnabled && DEMO_ACCOUNT_SET.has(row.id)) {
        throw new HttpError(403, 'Tài khoản mẫu đang bị tắt trong Cấu hình hệ thống.');
      }
      assertTeacherActive(row.status);
      const token = await createSession(db, 'teacher', row.id);
      return json({
        success: true,
        token,
        teacher: serializeTeacherPublic(row),
      });
    }

    // ---------------- TEACHER CLASSROOMS ----------------
    if (path === '/api/teacher/classes' && method === 'GET') {
      const s = await requireRole(db, request, 'teacher');
      const actor = await db
        .prepare('SELECT is_admin FROM teachers WHERE id = ?')
        .bind(s.subjectId)
        .first<{ is_admin?: number }>();
      const isAdmin = Boolean(actor && Number(actor.is_admin) === 1);
      const rows = isAdmin
        ? await db
            .prepare(
              `SELECT c.*,
                 (SELECT COUNT(*) FROM students st WHERE st.classroom_id = c.id) AS student_count,
                 (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id) AS assignment_count
               FROM classrooms c
               ORDER BY c.created_at DESC`,
            )
            .all<ClassroomRow & { student_count: number; assignment_count: number }>()
        : await db
            .prepare(
              `SELECT c.*,
                 (SELECT COUNT(*) FROM students st WHERE st.classroom_id = c.id) AS student_count,
                 (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id) AS assignment_count
               FROM classrooms c
               WHERE c.teacher_id = ?
               ORDER BY c.created_at DESC`,
            )
            .bind(s.subjectId)
            .all<ClassroomRow & { student_count: number; assignment_count: number }>();
      return json({
        success: true,
        classes: rows.results.map((c) => ({
          ...serializeClassroom(c),
          studentCount: Number(c.student_count || 0),
          assignmentCount: Number(c.assignment_count || 0),
        })),
      });
    }

    if (path === '/api/teacher/classes' && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const body = await readJson<{
        name?: string;
        customCode?: string;
        allowSelfJoin?: boolean;
        unlockedUnits?: string[];
      }>(request);
      const name = str(body.name, 80);
      if (name.length < 2) throw new HttpError(400, 'Tên lớp học cần ít nhất 2 ký tự.');
      const code = await allocateUniqueClassCode(db, body.customCode ? str(body.customCode, 10) : undefined);
      const unlockedUnits = sanitizeUnitIds(body.unlockedUnits);
      const allowSelfJoin = body.allowSelfJoin === false ? 0 : 1;
      const id = `cls_${randomHex(8)}`;
      const now = new Date().toISOString();

      await db
        .prepare(
          'INSERT INTO classrooms (id, code, name, teacher_id, allow_self_join, unlocked_units_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, code, name, s.subjectId, allowSelfJoin, JSON.stringify(unlockedUnits), now)
        .run();

      const created = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(id).first<ClassroomRow>();
      return json({ success: true, classroom: serializeClassroom(created!) }, 201);
    }

    const classMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)$/);
    if (classMatch && method === 'PATCH') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classMatch[1]);
      const body = await readJson<{ name?: string; allowSelfJoin?: boolean; unlockedUnits?: string[] }>(request);
      const nextName = body.name !== undefined ? str(body.name, 80) : cls.name;
      if (nextName.length < 2) throw new HttpError(400, 'Tên lớp học cần ít nhất 2 ký tự.');
      const nextSelfJoin = body.allowSelfJoin !== undefined ? (body.allowSelfJoin ? 1 : 0) : cls.allow_self_join;
      const nextUnlocked =
        body.unlockedUnits !== undefined
          ? JSON.stringify(sanitizeUnitIds(body.unlockedUnits))
          : cls.unlocked_units_json;

      await db
        .prepare('UPDATE classrooms SET name = ?, allow_self_join = ?, unlocked_units_json = ? WHERE id = ?')
        .bind(nextName, nextSelfJoin, nextUnlocked, cls.id)
        .run();

      const updated = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(cls.id).first<ClassroomRow>();
      return json({ success: true, classroom: serializeClassroom(updated!) });
    }

    if (classMatch && method === 'DELETE') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classMatch[1]);
      if (cls.id === DEMO_CLASS_ID && settings.demoAccountsEnabled) {
        throw new HttpError(400, 'Đây là lớp mẫu dùng chung nên không xóa được khi tài khoản mẫu còn bật.');
      }
      await removeClassroom(db, cls);
      return json({ success: true });
    }

    const classStudentsMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/students$/);
    if (classStudentsMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classStudentsMatch[1]);
      const body = await readJson<{ displayName?: string; username?: string; pin?: string; avatar?: string }>(request);
      const displayName = str(body.displayName, 80);
      const username = str(body.username, 40).toLowerCase();
      const pin = str(body.pin, 12);
      if (displayName.length < 2) throw new HttpError(400, 'Họ tên học sinh cần ít nhất 2 ký tự.');
      if (!STUDENT_USERNAME_FORMAT.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập học sinh gồm 2–40 ký tự không dấu, số, ., _, -.');
      }
      if (!PIN_FORMAT.test(pin)) {
        throw new HttpError(400, 'Mã PIN cần 4–8 ký tự chữ hoặc số.');
      }
      const dup = await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
        .bind(cls.id, username)
        .first();
      if (dup) throw new HttpError(409, 'Tên đăng nhập này đã tồn tại trong lớp.');

      const { hash, salt } = await hashSecret(pin);
      const studentId = `st_${randomHex(8)}`;
      const now = new Date().toISOString();
      const avatar = sanitizeAvatar(body.avatar);
      await db.batch([
        db
          .prepare(
            'INSERT INTO students (id, classroom_id, username, display_name, avatar, pin_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, cls.id, username, displayName, avatar, hash, salt, now),
        db
          .prepare(
            "INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, updated_at) VALUES (?, 0, 0, 5, '{}', '{}', ?)",
          )
          .bind(studentId, now),
      ]);
      return json(
        {
          success: true,
          student: { id: studentId, classroomId: cls.id, username, displayName, avatar },
        },
        201,
      );
    }

    const resetPinMatch = path.match(/^\/api\/teacher\/students\/([^/]+)\/reset-pin$/);
    if (resetPinMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(resetPinMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      const body = await readJson<{ pin?: string }>(request);
      const pin = str(body.pin, 12);
      if (!PIN_FORMAT.test(pin)) throw new HttpError(400, 'Mã PIN mới cần 4–8 ký tự chữ hoặc số.');
      const { hash, salt } = await hashSecret(pin);
      await db.batch([
        db.prepare('UPDATE students SET pin_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, st.id),
        db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(st.id),
      ]);
      return json({ success: true });
    }

    const bossCodeMatch = path.match(/^\/api\/teacher\/students\/([^/]+)\/boss$/);
    if (bossCodeMatch && method === 'GET') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(bossCodeMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      // Mỗi ải lấy một bài: bài đạt gần nhất, chưa đạt thì bài nộp gần nhất
      const res = await db
        .prepare(
          `SELECT * FROM (
             SELECT b.*, ROW_NUMBER() OVER (PARTITION BY node_id ORDER BY passed DESC, created_at DESC) AS pick
             FROM boss_submissions b WHERE student_id = ?
           ) WHERE pick = 1 ORDER BY created_at DESC`,
        )
        .bind(st.id)
        .all<BossSubRow>();
      return json({
        success: true,
        submissions: res.results.map((b) => ({
          id: b.id,
          nodeId: b.node_id,
          code: b.code,
          passedTests: Number(b.passed_tests),
          totalTests: Number(b.total_tests),
          passed: Number(b.passed) === 1,
          createdAt: b.created_at,
        })),
      });
    }

    const studentMatch = path.match(/^\/api\/teacher\/students\/([^/]+)$/);
    if (studentMatch && method === 'PATCH') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(studentMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      const body = await readJson<{ displayName?: string; username?: string }>(request);
      const displayName = body.displayName === undefined ? st.display_name : str(body.displayName, 80);
      const username = body.username === undefined ? st.username : str(body.username, 40).toLowerCase();
      if (displayName.length < 2) throw new HttpError(400, 'Họ tên học sinh cần ít nhất 2 ký tự.');
      if (!STUDENT_USERNAME_FORMAT.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập học sinh gồm 2–40 ký tự không dấu, số, ., _, -.');
      }
      const dup = await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ? AND id != ?')
        .bind(st.classroom_id, username, st.id)
        .first();
      if (dup) throw new HttpError(409, 'Tên đăng nhập này đã tồn tại trong lớp.');
      await db.prepare('UPDATE students SET display_name = ?, username = ? WHERE id = ?').bind(displayName, username, st.id).run();
      return json({ success: true, student: serializeStudentPublic({ ...st, display_name: displayName, username }) });
    }

    if (studentMatch && method === 'DELETE') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(studentMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      await ensureContestSchema(db);
      await db.batch([
        db.prepare('DELETE FROM boss_submissions WHERE student_id = ?').bind(st.id),
        db.prepare('DELETE FROM item_results WHERE student_id = ?').bind(st.id),
        ...contestCleanupStatements(db, { studentId: st.id }),
        db.prepare('DELETE FROM student_progress WHERE student_id = ?').bind(st.id),
        db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(st.id),
        db.prepare('DELETE FROM students WHERE id = ?').bind(st.id),
      ]);
      return json({ success: true });
    }

    const classAssignMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/assignments$/);
    if (classAssignMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classAssignMatch[1]);
      const body = await readJson<{
        title?: string;
        unitIds?: string[];
        itemIds?: string[];
        requireBoss?: boolean;
        targetXp?: number;
        dueAt?: string;
        alsoUnlockUnits?: boolean;
      }>(request);
      const title = str(body.title, 120);
      if (title.length < 2) throw new HttpError(400, 'Tiêu đề bài giao cần ít nhất 2 ký tự.');
      const unitIds = sanitizeUnitIds(body.unitIds);
      const itemIds = await sanitizeAssignedItems(db, cls.teacher_id, body.itemIds);
      if (unitIds.length === 0 && itemIds.length === 0) {
        throw new HttpError(400, 'Hãy chọn ít nhất 1 chuyên đề (Unit) hoặc 1 bài trong Kho để giao.');
      }

      const id = `asg_${randomHex(8)}`;
      const now = new Date().toISOString();
      const requireBoss = body.requireBoss ? 1 : 0;
      const targetXp = Math.max(0, Math.min(10000, Number(body.targetXp || 0) || 0));
      const dueAt = parseDueDate(body.dueAt);

      const stmts = [
        db
          .prepare(
            'INSERT INTO assignments (id, classroom_id, title, unit_ids_json, item_ids_json, require_boss, target_xp, due_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(id, cls.id, title, JSON.stringify(unitIds), JSON.stringify(itemIds), requireBoss, targetXp, dueAt, now),
      ];

      let nextUnlocked = parseJsonSafe<string[]>(cls.unlocked_units_json, []);
      if (body.alsoUnlockUnits) {
        nextUnlocked = [...new Set([...nextUnlocked, ...unitIds])];
        stmts.push(
          db.prepare('UPDATE classrooms SET unlocked_units_json = ? WHERE id = ?').bind(JSON.stringify(nextUnlocked), cls.id),
        );
      }

      await db.batch(stmts);
      const created = await db.prepare('SELECT * FROM assignments WHERE id = ?').bind(id).first<AssignmentRow>();
      return json(
        {
          success: true,
          assignment: serializeAssignment(created!),
          unlockedUnits: nextUnlocked,
        },
        201,
      );
    }

    const assignMatch = path.match(/^\/api\/teacher\/assignments\/([^/]+)$/);
    if (assignMatch && (method === 'DELETE' || method === 'PATCH')) {
      const s = await requireRole(db, request, 'teacher');
      const asg = await db.prepare('SELECT * FROM assignments WHERE id = ?').bind(assignMatch[1]).first<AssignmentRow>();
      if (!asg) throw new HttpError(404, 'Không tìm thấy bài giao.');
      await requireTeacherClassroom(db, s.subjectId, asg.classroom_id);
      if (method === 'DELETE') {
        await db.prepare('DELETE FROM assignments WHERE id = ?').bind(asg.id).run();
        return json({ success: true });
      }
      const body = await readJson<{ title?: string; dueAt?: string | null; requireBoss?: boolean }>(request);
      const title = body.title === undefined ? asg.title : str(body.title, 120);
      if (title.length < 2) throw new HttpError(400, 'Tiêu đề bài giao cần ít nhất 2 ký tự.');
      const next: AssignmentRow = {
        ...asg,
        title,
        due_at: body.dueAt === undefined ? asg.due_at : parseDueDate(body.dueAt),
        require_boss: body.requireBoss === undefined ? asg.require_boss : body.requireBoss ? 1 : 0,
      };
      await db
        .prepare('UPDATE assignments SET title = ?, due_at = ?, require_boss = ? WHERE id = ?')
        .bind(next.title, next.due_at, next.require_boss, asg.id)
        .run();
      return json({ success: true, assignment: serializeAssignment(next) });
    }

    const dashboardMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/dashboard$/);
    if (dashboardMatch && method === 'GET') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, dashboardMatch[1]);

      const assignmentsRes = await db
        .prepare('SELECT * FROM assignments WHERE classroom_id = ? ORDER BY created_at DESC')
        .bind(cls.id)
        .all<AssignmentRow>();
      const assignments = assignmentsRes.results.map(serializeAssignment);
      const [studentsRes, bossRes, passedItems] = await Promise.all([
        db
          .prepare(
            `SELECT s.id, s.username, s.display_name, s.avatar, s.created_at,
                    COALESCE(p.xp, 0) AS xp, COALESCE(p.streak, 0) AS streak, COALESCE(p.hearts, 5) AS hearts,
                    COALESCE(p.completed_nodes_json, '{}') AS completed_nodes_json,
                    COALESCE(p.mistake_stats_json, '{}') AS mistake_stats_json,
                    p.updated_at AS progress_updated_at
             FROM students s
             LEFT JOIN student_progress p ON p.student_id = s.id
             WHERE s.classroom_id = ?
             ORDER BY xp DESC, s.display_name ASC`,
          )
          .bind(cls.id)
          .all<{
            id: string;
            username: string;
            display_name: string;
            avatar: string;
            created_at: string;
            xp: number;
            streak: number;
            hearts: number;
            completed_nodes_json: string;
            mistake_stats_json: string;
            progress_updated_at: string | null;
          }>(),
        db
          .prepare('SELECT student_id, COUNT(DISTINCT node_id) AS n FROM boss_submissions WHERE classroom_id = ? GROUP BY student_id')
          .bind(cls.id)
          .all<{ student_id: string; n: number }>(),
        loadPassedItems(db, cls.id, assignments.flatMap((a) => a.itemIds)),
      ]);
      const bossCounts = new Map(bossRes.results.map((b) => [b.student_id, Number(b.n)]));

      const mistakeCounter = new Map<string, number>();
      const students = studentsRes.results.map((st) => {
        const completedNodes = parseJsonSafe<Record<string, unknown>>(st.completed_nodes_json, {});
        const mistakeStats = parseJsonSafe<Record<string, number>>(st.mistake_stats_json, {});
        for (const [exId, count] of Object.entries(mistakeStats)) {
          const n = Number(count || 0);
          if (n > 0) mistakeCounter.set(exId, (mistakeCounter.get(exId) || 0) + n);
        }
        return {
          id: st.id,
          username: st.username,
          displayName: st.display_name,
          avatar: st.avatar || '🐍',
          xp: Number(st.xp || 0),
          streak: Number(st.streak || 0),
          hearts: Number(st.hearts ?? 5),
          completedNodes,
          completedCount: Object.keys(completedNodes).length,
          bossPassedCount: Object.keys(completedNodes).filter((id) => BOSS_NODE_IDS.has(id)).length,
          bossSubmissionCount: bossCounts.get(st.id) ?? 0,
          updatedAt: st.progress_updated_at || st.created_at,
        };
      });

      const commonMistakes = [...mistakeCounter.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([exerciseId, count]) => ({ exerciseId, count }));

      return json({
        success: true,
        classroom: serializeClassroom(cls),
        assignments: assignments.map((a) => ({
          ...a,
          doneCount: students.filter(
            (st) =>
              assignmentProgress(
                a,
                (id) => Boolean(st.completedNodes[id]),
                (id) => Boolean(passedItems.get(st.id)?.has(id)),
              ).finished,
          ).length,
        })),
        students,
        commonMistakes,
      });
    }

    // ---------------- STUDENT CLASSROOM ----------------
    if (path === '/api/student/join' && method === 'POST') {
      const body = await readJson<{
        classCode?: string;
        displayName?: string;
        username?: string;
        pin?: string;
        avatar?: string;
        initialProgress?: {
          xp?: number;
          streak?: number;
          hearts?: number;
          completedNodes?: Record<string, unknown>;
          mistakeStats?: Record<string, number>;
          clientState?: unknown;
        };
      }>(request, SYNC_BODY_LIMIT);

      const code = str(body.classCode, 12).toUpperCase();
      const cls = await findClassroomByCode(db, code);
      if (!cls) throw new HttpError(404, 'Không tìm thấy lớp học với mã này. Hãy hỏi lại thầy/cô nhé.');
      if (Number(cls.allow_self_join) !== 1) {
        throw new HttpError(403, 'Lớp học này đang khóa tự đăng ký. Hãy đăng nhập bằng tài khoản thầy/cô đã cấp.');
      }

      const displayName = str(body.displayName, 80);
      const username = str(body.username, 40).toLowerCase();
      const pin = str(body.pin, 12);
      if (displayName.length < 2) throw new HttpError(400, 'Họ và tên cần ít nhất 2 ký tự.');
      if (!STUDENT_USERNAME_FORMAT.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập cần 2–40 ký tự viết liền không dấu (chữ, số, ., _, -).');
      }
      if (!PIN_FORMAT.test(pin)) {
        throw new HttpError(400, 'Mã PIN cần 4–8 ký tự chữ hoặc số.');
      }

      const dup = await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
        .bind(cls.id, username)
        .first();
      if (dup) {
        throw new HttpError(409, 'Tên đăng nhập này đã có trong lớp. Nếu là bạn, hãy chuyển sang tab Đăng nhập nhé!');
      }

      const { hash, salt } = await hashSecret(pin);
      const studentId = `st_${randomHex(8)}`;
      const now = new Date().toISOString();
      const avatar = sanitizeAvatar(body.avatar);
      const initXp = Math.max(0, Math.min(1_000_000, Number(body.initialProgress?.xp || 0) || 0));
      const initStreak = Math.max(0, Math.min(3650, Number(body.initialProgress?.streak || 0) || 0));
      const initHearts = boundedNumber(body.initialProgress?.hearts, 0, 5, 5);
      const initNodes = JSON.stringify(body.initialProgress?.completedNodes || {});
      const initMistakes = JSON.stringify(body.initialProgress?.mistakeStats || {});
      const initClientState = JSON.stringify(sanitizeClientState(body.initialProgress?.clientState));

      await db.batch([
        db
          .prepare(
            'INSERT INTO students (id, classroom_id, username, display_name, avatar, pin_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, cls.id, username, displayName, avatar, hash, salt, now),
        db
          .prepare(
            'INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, client_state_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, initXp, initStreak, initHearts, initNodes, initMistakes, initClientState, now),
      ]);

      const token = await createSession(db, 'student', studentId);
      const studentRow = (await db.prepare('SELECT * FROM students WHERE id = ?').bind(studentId).first<StudentRow>())!;
      const payload = await buildStudentClassroomPayload(db, studentRow, cls);
      return json(
        {
          success: true,
          token,
          student: serializeStudentPublic(studentRow),
          progress: await loadSavedProgress(db, studentId),
          ...payload,
        },
        201,
      );
    }

    if (path === '/api/student/login' && method === 'POST') {
      const body = await readJson<{ classCode?: string; username?: string; pin?: string }>(request);
      const code = str(body.classCode, 12).toUpperCase();
      const username = str(body.username, 40).toLowerCase();
      const cls = await findClassroomByCode(db, code);
      const row = cls
        ? await db
            .prepare('SELECT * FROM students WHERE classroom_id = ? AND username = ?')
            .bind(cls.id, username)
            .first<StudentRow>()
        : null;

      const subject = row?.id || `${code}:${username}`;
      const ipKey = `s:${subject}:${clientIp(request)}`;
      const accountKey = `s:${subject}`;
      await checkRateLimit(db, ipKey, 10);
      await checkRateLimit(db, accountKey, 20);

      const ok = row ? await verifySecret(str(body.pin, 20), row.pin_hash, row.salt) : false;
      if (!ok || !row || !cls) {
        await recordFailure(db, ipKey);
        await recordFailure(db, accountKey);
        throw new HttpError(401, 'Mã lớp, tên đăng nhập hoặc mã PIN chưa đúng.');
      }

      await clearFailures(db, ipKey);
      await clearFailures(db, accountKey);
      if (!settings.demoAccountsEnabled && DEMO_ACCOUNT_SET.has(row.id)) {
        throw new HttpError(403, 'Tài khoản mẫu đang bị tắt trong Cấu hình hệ thống.');
      }
      if (Math.random() < 0.05) {
        await pruneExpiredSessions(db).catch(() => {});
      }

      const token = await createSession(db, 'student', row.id);
      const payload = await buildStudentClassroomPayload(db, row, cls);

      return json({
        success: true,
        token,
        student: serializeStudentPublic(row),
        progress: await loadSavedProgress(db, row.id),
        ...payload,
      });
    }

    if (path === '/api/student/classroom' && method === 'GET') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      if (!cls) throw new HttpError(404, 'Lớp học không còn tồn tại.');
      const payload = await buildStudentClassroomPayload(db, st, cls);
      return json({ success: true, ...payload });
    }

    if (path === '/api/student/switch-class' && method === 'POST') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');

      const body = await readJson<{ classCode?: string }>(request);
      const code = str(body.classCode, 12).toUpperCase();
      const targetCls = await findClassroomByCode(db, code);
      if (!targetCls) {
        throw new HttpError(404, 'Không tìm thấy lớp học với mã này. Hãy kiểm tra lại mã lớp nhé.');
      }
      if (targetCls.id === st.classroom_id) {
        const payload = await buildStudentClassroomPayload(db, st, targetCls);
        return json({ success: true, student: serializeStudentPublic(st), ...payload });
      }
      if (Number(targetCls.allow_self_join) !== 1) {
        throw new HttpError(403, 'Lớp học này đang khóa tự tham gia.');
      }

      const updatedSt = await moveStudentToClass(db, st, targetCls);
      const payload = await buildStudentClassroomPayload(db, updatedSt, targetCls);
      return json({
        success: true,
        student: serializeStudentPublic(updatedSt),
        ...payload,
      });
    }

    if (path === '/api/student/sync' && method === 'POST') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      if (!cls) throw new HttpError(404, 'Lớp học không còn tồn tại.');

      const body = await readJson<{
        xp?: number;
        streak?: number;
        hearts?: number;
        avatar?: string;
        completedNodes?: Record<string, SavedNode>;
        mistakeStats?: Record<string, number>;
        clientState?: unknown;
        itemResults?: unknown;
        pullItemResults?: boolean;
      }>(request, SYNC_BODY_LIMIT);

      await saveItemResults(db, st, body.itemResults);
      if (body.avatar && SAFE_AVATARS.has(str(body.avatar, 16))) {
        const cleanAvatar = str(body.avatar, 16);
        await db.prepare('UPDATE students SET avatar = ? WHERE id = ?').bind(cleanAvatar, st.id).run();
        st.avatar = cleanAvatar;
      }

      const existing = await db.prepare('SELECT * FROM student_progress WHERE student_id = ?').bind(st.id).first<ProgressRow>();
      const prevNodes = parseJsonSafe<Record<string, SavedNode>>(existing?.completed_nodes_json, {});
      const prevMistakes = parseJsonSafe<Record<string, number>>(existing?.mistake_stats_json, {});
      const prevClientState = parseJsonSafe<CloudClientState>(existing?.client_state_json, {});
      const mergedClientState = mergeClientState(prevClientState, body.clientState);

      const mergedNodes = { ...prevNodes };
      const syncedAt = new Date().toISOString();
      if (body.completedNodes && typeof body.completedNodes === 'object') {
        for (const [nodeId, info] of Object.entries(body.completedNodes)) {
          if (!info || typeof info !== 'object') continue;
          const prev = mergedNodes[nodeId];
          mergedNodes[nodeId] = {
            bestAccuracy: Math.max(Number(prev?.bestAccuracy || 0), Number(info.bestAccuracy || 0)),
            xpEarned: Math.max(Number(prev?.xpEarned || 0), Number(info.xpEarned || 0)),
            completedAt: info.completedAt || prev?.completedAt || syncedAt,
            firstAt: prev?.firstAt || prev?.completedAt || pastTime(info.completedAt, syncedAt),
            attempts: Math.max(Number(prev?.attempts || 0), Number(info.attempts || 1)),
          };
        }
      }

      const mergedMistakes = { ...prevMistakes };
      if (body.mistakeStats && typeof body.mistakeStats === 'object') {
        for (const [exId, cnt] of Object.entries(body.mistakeStats)) {
          mergedMistakes[exId] = Math.max(Number(mergedMistakes[exId] || 0), Number(cnt || 0));
        }
      }
      for (const [exId, rec] of Object.entries(mergedClientState.mistakes || {})) {
        mergedMistakes[exId] = Math.max(Number(mergedMistakes[exId] || 0), rec.wrongCount);
      }

      const nextXp = Math.max(Number(existing?.xp || 0), Math.min(1_000_000, Number(body.xp || 0) || 0));
      // Streak phải giảm được khi học sinh bỏ ngày học, nên lấy giá trị mới nhất thay vì giá trị lớn nhất
      const nextStreak =
        body.streak === undefined
          ? Number(existing?.streak || 0)
          : Math.max(0, Math.min(3650, Number(body.streak) || 0));
      const nextHearts = boundedNumber(body.hearts, 0, 5, Number(existing?.hearts ?? 5));
      const now = new Date().toISOString();

      await db
        .prepare(
          `INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, client_state_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id) DO UPDATE SET
             xp = excluded.xp,
             streak = excluded.streak,
             hearts = excluded.hearts,
             completed_nodes_json = excluded.completed_nodes_json,
             mistake_stats_json = excluded.mistake_stats_json,
             client_state_json = excluded.client_state_json,
             updated_at = excluded.updated_at`,
        )
        .bind(
          st.id,
          nextXp,
          nextStreak,
          nextHearts,
          JSON.stringify(mergedNodes),
          JSON.stringify(mergedMistakes),
          JSON.stringify(mergedClientState),
          now,
        )
        .run();

      const payload = await buildStudentClassroomPayload(db, st, cls);
      return json({
        success: true,
        progress: {
          xp: nextXp,
          streak: nextStreak,
          hearts: nextHearts,
          completedNodes: mergedNodes,
          mistakeStats: mergedMistakes,
          clientState: mergedClientState,
          ...(body.pullItemResults ? { itemResults: await loadItemResults(db, st.id) } : {}),
        },
        ...payload,
      });
    }

    if (path === '/api/student/boss-submit' && method === 'POST') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');

      const body = await readJson<{
        nodeId?: string;
        code?: string;
        passedTests?: number;
        totalTests?: number;
        passed?: boolean;
      }>(request);

      const nodeId = str(body.nodeId, 40);
      if (!BOSS_NODE_IDS.has(nodeId)) {
        throw new HttpError(400, 'Mã ải Boss không hợp lệ.');
      }
      const code = String(body.code ?? '').slice(0, 16_000);
      const totalTests = Math.max(1, Math.min(MAX_TESTS_PER_ITEM, Number(body.totalTests || 1) || 1));
      const passedTests = Math.max(0, Math.min(totalTests, Number(body.passedTests || 0) || 0));
      const passed = body.passed ? 1 : 0;
      const id = `bs_${randomHex(8)}`;
      const now = new Date().toISOString();

      await db
        .prepare(
          'INSERT INTO boss_submissions (id, student_id, classroom_id, node_id, code, passed_tests, total_tests, passed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, st.id, st.classroom_id, nodeId, code, passedTests, totalTests, passed, now)
        .run();

      return json({ success: true, id, createdAt: now }, 201);
    }

    return (
      (await handleBankApi(db, request, path, url)) ??
      (await handleContestApi(db, request, path, env)) ??
      fail(404, 'Không tìm thấy API.')
    );
  } catch (err) {
    if (err instanceof HttpError) {
      return fail(err.status, err.message, err.extra);
    }
    console.error('PyHero API Error:', path, err);
    return fail(500, 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.');
  }
}
