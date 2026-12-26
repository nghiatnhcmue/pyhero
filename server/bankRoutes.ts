/** Kho bài tập: bài giáo viên soạn, duyệt bài, và kết quả từng bài của học sinh. */
import { CONTEST_ITEM_ID } from '../src/data/contest/types.ts';
import { SYSTEM_ITEM_ID, TEACHER_ITEM_ID, UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import {
  ItemContentError,
  isExerciseLevel,
  itemTitle,
  sanitizeItemContent,
  type BankItemStatus,
  type PublicBankItem,
  type TeacherBankItem,
  type TeacherExercise,
} from '../src/lib/bank/itemContent.ts';
import { assignmentDoneAt, assignmentNodeIds, type AssignmentTarget } from '../src/lib/engine/assignments.ts';
import type { D1DatabaseLike, D1PreparedStatementLike } from './d1Types.ts';
import {
  HttpError,
  MAX_TESTS_PER_ITEM,
  getSession,
  json,
  pastTime,
  randomHex,
  readJson,
  requireAdmin,
  requireRole,
  str,
} from './lib.ts';

const VALID_UNIT_IDS: ReadonlySet<string> = new Set(UNIT_IDS);
const ITEM_BODY_LIMIT = 256 * 1024;
const MAX_ITEMS_PER_TEACHER = 300;
export const MAX_ITEMS_PER_ASSIGNMENT = 60;
const MAX_RESULT_CODE = 8000;

interface BankItemRow {
  id: string;
  author_id: string;
  author_name: string;
  unit_id: string;
  level: number;
  kind: string;
  title: string;
  status: BankItemStatus;
  content_json: string;
  published_json: string | null;
  review_note: string;
  created_at: string;
  updated_at: string;
}

interface ItemResultRow {
  student_id: string;
  item_id: string;
  passed: number;
  first_try_passed: number;
  attempts: number;
  passed_tests: number;
  total_tests: number;
  code: string | null;
  updated_at: string;
  /** Lần đầu làm đạt. Dòng lưu trước khi có cột này thì để trống. */
  passed_at?: string | null;
}

/** Bản nháp mới nhất của người soạn */
function draftOf(row: BankItemRow): PublicBankItem {
  return {
    id: row.id,
    unitId: row.unit_id,
    level: row.level as PublicBankItem['level'],
    authorName: row.author_name,
    exercise: JSON.parse(row.content_json) as TeacherExercise,
  };
}

/** Bản đã được Admin duyệt, không đổi khi người soạn sửa tiếp */
function publishedOf(row: BankItemRow): PublicBankItem | null {
  return row.published_json ? (JSON.parse(row.published_json) as PublicBankItem) : null;
}

function serializeForTeacher(row: BankItemRow): TeacherBankItem {
  return {
    ...draftOf(row),
    status: row.status,
    isPublished: row.published_json !== null,
    reviewNote: row.review_note,
    updatedAt: row.updated_at,
  };
}

const placeholders = (n: number) => Array.from({ length: n }, () => '?').join(', ');

async function loadRows(db: D1DatabaseLike, ids: string[]): Promise<BankItemRow[]> {
  if (ids.length === 0) return [];
  const res = await db
    .prepare(`SELECT * FROM bank_items WHERE id IN (${placeholders(ids.length)})`)
    .bind(...ids)
    .all<BankItemRow>();
  return res.results;
}

async function assignedItemIds(db: D1DatabaseLike, classroomId: string): Promise<Set<string>> {
  const res = await db
    .prepare('SELECT item_ids_json FROM assignments WHERE classroom_id = ?')
    .bind(classroomId)
    .all<{ item_ids_json: string }>();
  return new Set(res.results.flatMap((a) => JSON.parse(a.item_ids_json || '[]') as string[]));
}

async function loadOwnItem(db: D1DatabaseLike, teacherId: string, itemId: string): Promise<BankItemRow> {
  const row = await db.prepare('SELECT * FROM bank_items WHERE id = ?').bind(itemId).first<BankItemRow>();
  if (!row || row.author_id !== teacherId || row.status === 'archived') {
    throw new HttpError(404, 'Không tìm thấy bài này trong danh sách bài bạn soạn.');
  }
  return row;
}

interface ItemPayload {
  unitId: string;
  level: number;
  content: TeacherExercise;
  submit: boolean;
}

async function readItemPayload(request: Request, itemId: string): Promise<ItemPayload> {
  const body = await readJson<{ unitId?: string; level?: number; content?: unknown; submit?: boolean }>(
    request,
    ITEM_BODY_LIMIT,
  );
  const unitId = str(body.unitId, 30);
  if (!VALID_UNIT_IDS.has(unitId)) throw new HttpError(400, 'Hãy chọn chương cho bài này.');
  if (!isExerciseLevel(body.level)) throw new HttpError(400, 'Hãy chọn mức độ cho bài này.');
  try {
    return {
      unitId,
      level: body.level,
      content: sanitizeItemContent(body.content, itemId),
      submit: body.submit === true,
    };
  } catch (err) {
    if (err instanceof ItemContentError) throw new HttpError(400, err.message);
    throw err;
  }
}

/**
 * Lọc danh sách bài giáo viên định giao cho một lớp. Bài của PyHero luôn dùng được.
 * Bài giáo viên soạn: lớp của chính người soạn dùng được bản nháp, lớp khác chỉ dùng bài đã duyệt.
 */
export async function sanitizeAssignedItems(
  db: D1DatabaseLike,
  classTeacherId: string,
  list: unknown,
): Promise<string[]> {
  if (!Array.isArray(list)) return [];
  const ids = [...new Set(list.map((x) => str(x, 40)))];
  if (ids.length > MAX_ITEMS_PER_ASSIGNMENT) {
    throw new HttpError(400, `Mỗi lần giao tối đa ${MAX_ITEMS_PER_ASSIGNMENT} bài. Hãy chia thành nhiều bài giao.`);
  }
  const rows = await loadRows(
    db,
    ids.filter((id) => TEACHER_ITEM_ID.test(id)),
  );
  const usable = new Set(
    rows
      .filter((r) => r.status !== 'archived' && (r.published_json !== null || r.author_id === classTeacherId))
      .map((r) => r.id),
  );
  const invalid = ids.filter((id) => !SYSTEM_ITEM_ID.test(id) && !usable.has(id));
  if (invalid.length > 0) {
    throw new HttpError(400, `Có ${invalid.length} bài không dùng được cho lớp này. Hãy tải lại kho rồi chọn lại.`);
  }
  return ids;
}

/** Câu lệnh dọn toàn bộ dữ liệu của một lớp */
export function deleteClassroomStatements(db: D1DatabaseLike, classId: string): D1PreparedStatementLike[] {
  const inClass = '(SELECT id FROM students WHERE classroom_id = ?)';
  return [
    'DELETE FROM boss_submissions WHERE classroom_id = ?',
    `DELETE FROM item_results WHERE student_id IN ${inClass}`,
    `DELETE FROM questions WHERE student_id IN ${inClass}`,
    `DELETE FROM student_progress WHERE student_id IN ${inClass}`,
    `DELETE FROM sessions WHERE subject_id IN ${inClass}`,
    'DELETE FROM students WHERE classroom_id = ?',
    'DELETE FROM assignments WHERE classroom_id = ?',
    'DELETE FROM classrooms WHERE id = ?',
  ].map((sql) => db.prepare(sql).bind(classId));
}

/** Xóa giáo viên: bài chưa duyệt bị xóa theo, bài đã duyệt vẫn ở lại Kho chung */
export function deleteAuthorStatements(db: D1DatabaseLike, teacherId: string): D1PreparedStatementLike[] {
  return [db.prepare('DELETE FROM bank_items WHERE author_id = ? AND published_json IS NULL').bind(teacherId)];
}

const clampInt = (value: unknown, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.floor(Number(value)) || min));

/**
 * Lưu kết quả từng bài. Gói cả lượt vào một câu lệnh để không vượt giới hạn số truy vấn của D1.
 * Code đã đạt thì không bị một bản chưa đạt ghi đè.
 */
export async function saveItemResults(
  db: D1DatabaseLike,
  student: { id: string; classroom_id: string },
  list: unknown,
): Promise<void> {
  if (!Array.isArray(list) || list.length === 0) return;
  const now = new Date().toISOString();
  const clean = list.slice(0, 200).flatMap((raw) => {
    const itemId = str(raw?.itemId, 40);
    if (![SYSTEM_ITEM_ID, TEACHER_ITEM_ID, CONTEST_ITEM_ID].some((id) => id.test(itemId))) return [];
    const totalTests = clampInt(raw.totalTests, 1, MAX_TESTS_PER_ITEM);
    return [
      {
        itemId,
        passed: raw.passed ? 1 : 0,
        firstTry: raw.firstTry ? 1 : 0,
        attempts: clampInt(raw.attempts, 1, 10_000),
        passedTests: clampInt(raw.passedTests, 0, totalTests),
        totalTests,
        code: typeof raw.code === 'string' ? raw.code.slice(0, MAX_RESULT_CODE) : null,
        passedAt: raw.passed ? pastTime(raw.updatedAt, now) : null,
      },
    ];
  });
  if (clean.length === 0) return;
  const fields = ['itemId', 'passed', 'firstTry', 'attempts', 'passedTests', 'totalTests', 'code', 'passedAt'];
  await db
    .prepare(
      `INSERT INTO item_results
         (student_id, classroom_id, item_id, passed, first_try_passed, attempts, passed_tests, total_tests, code, passed_at, updated_at)
       SELECT ?, ?, ${fields.map((name) => `json_extract(value, '$.${name}')`).join(', ')}, ?
       FROM json_each(?) WHERE true
       ON CONFLICT(student_id, item_id) DO UPDATE SET
         passed = MAX(item_results.passed, excluded.passed),
         attempts = MAX(item_results.attempts, excluded.attempts),
         passed_tests = MIN(excluded.total_tests, MAX(item_results.passed_tests, excluded.passed_tests)),
         total_tests = excluded.total_tests,
         code = CASE WHEN item_results.passed > excluded.passed THEN COALESCE(item_results.code, excluded.code)
                ELSE COALESCE(excluded.code, item_results.code) END,
         passed_at = COALESCE(item_results.passed_at, CASE WHEN item_results.passed = 1 THEN item_results.updated_at END, excluded.passed_at),
         updated_at = excluded.updated_at`,
    )
    .bind(student.id, student.classroom_id, now, JSON.stringify(clean))
    .run();
}

function serializeResult(r: ItemResultRow) {
  return {
    passed: Number(r.passed) === 1,
    firstTry: Number(r.first_try_passed) === 1,
    attempts: Number(r.attempts),
    passedTests: Number(r.passed_tests),
    totalTests: Number(r.total_tests),
    updatedAt: r.updated_at,
  };
}

/** Kết quả đã lưu của một học sinh, không kèm code */
export async function loadItemResults(db: D1DatabaseLike, studentId: string) {
  const res = await db
    .prepare(
      `SELECT student_id, item_id, passed, first_try_passed, attempts, passed_tests, total_tests, NULL AS code, updated_at
       FROM item_results WHERE student_id = ?`,
    )
    .bind(studentId)
    .all<ItemResultRow>();
  return Object.fromEntries(res.results.map((r) => [r.item_id, serializeResult(r)]));
}

async function handlePublicItems(db: D1DatabaseLike, url: URL): Promise<Response> {
  const unitId = str(url.searchParams.get('unit'), 30);
  if (!VALID_UNIT_IDS.has(unitId)) throw new HttpError(400, 'Chương không hợp lệ.');
  const res = await db
    .prepare(
      `SELECT * FROM bank_items
       WHERE published_json IS NOT NULL AND status != 'archived' AND json_extract(published_json, '$.unitId') = ?
       ORDER BY created_at`,
    )
    .bind(unitId)
    .all<BankItemRow>();
  return json({ success: true, items: res.results.map(publishedOf) });
}

/** Lấy nội dung theo mã bài, mỗi người chỉ nhận những bài mình được xem */
async function handleItemsByIds(db: D1DatabaseLike, request: Request, url: URL): Promise<Response> {
  const ids = [...new Set((url.searchParams.get('ids') ?? '').split(','))]
    .filter((id) => TEACHER_ITEM_ID.test(id))
    .slice(0, MAX_ITEMS_PER_ASSIGNMENT);
  const rows = await loadRows(db, ids);
  const session = await getSession(db, request);

  let canSeeDraft = (_row: BankItemRow) => false;
  if (session?.role === 'teacher') {
    const t = await db
      .prepare('SELECT status FROM teachers WHERE id = ?')
      .bind(session.subjectId)
      .first<{ status: string | null }>();
    if (t && (!t.status || t.status === 'active')) {
      canSeeDraft = (row) => row.author_id === session.subjectId;
    }
  } else if (session) {
    const cls = await db
      .prepare('SELECT c.id, c.teacher_id FROM students s JOIN classrooms c ON c.id = s.classroom_id WHERE s.id = ?')
      .bind(session.subjectId)
      .first<{ id: string; teacher_id: string }>();
    if (cls) {
      const assigned = await assignedItemIds(db, cls.id);
      canSeeDraft = (row) => row.author_id === cls.teacher_id && assigned.has(row.id);
    }
  }
  const items = rows.map((row) => (canSeeDraft(row) ? draftOf(row) : publishedOf(row))).filter(Boolean);
  return json({ success: true, items });
}

async function handleCreate(db: D1DatabaseLike, request: Request): Promise<Response> {
  const s = await requireRole(db, request, 'teacher');
  const author = await db
    .prepare(
      `SELECT display_name, (SELECT COUNT(*) FROM bank_items WHERE author_id = teachers.id AND status != 'archived') AS total
       FROM teachers WHERE id = ?`,
    )
    .bind(s.subjectId)
    .first<{ display_name: string; total: number }>();
  if (!author) throw new HttpError(404, 'Không tìm thấy tài khoản giáo viên.');
  if (Number(author.total) >= MAX_ITEMS_PER_TEACHER) {
    throw new HttpError(400, `Mỗi giáo viên lưu tối đa ${MAX_ITEMS_PER_TEACHER} bài. Hãy xóa bớt bài không dùng.`);
  }
  const id = `tb_${randomHex(8)}`;
  const item = await readItemPayload(request, id);
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO bank_items
         (id, author_id, author_name, unit_id, level, kind, title, status, content_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      s.subjectId,
      author.display_name,
      item.unitId,
      item.level,
      item.content.type,
      itemTitle(item.content),
      item.submit ? 'pending' : 'private',
      JSON.stringify(item.content),
      now,
      now,
    )
    .run();
  return json({ success: true, item: serializeForTeacher(await loadOwnItem(db, s.subjectId, id)) }, 201);
}

async function handleUpdate(db: D1DatabaseLike, request: Request, itemId: string): Promise<Response> {
  const s = await requireRole(db, request, 'teacher');
  await loadOwnItem(db, s.subjectId, itemId);
  const item = await readItemPayload(request, itemId);
  await db
    .prepare(
      `UPDATE bank_items
       SET unit_id = ?, level = ?, kind = ?, title = ?, status = ?, content_json = ?, updated_at = ?,
           author_name = (SELECT display_name FROM teachers WHERE id = author_id)
       WHERE id = ?`,
    )
    .bind(
      item.unitId,
      item.level,
      item.content.type,
      itemTitle(item.content),
      item.submit ? 'pending' : 'private',
      JSON.stringify(item.content),
      new Date().toISOString(),
      itemId,
    )
    .run();
  return json({ success: true, item: serializeForTeacher(await loadOwnItem(db, s.subjectId, itemId)) });
}

async function handleDelete(db: D1DatabaseLike, request: Request, itemId: string): Promise<Response> {
  const s = await requireRole(db, request, 'teacher');
  await loadOwnItem(db, s.subjectId, itemId);
  const inUse = await db
    .prepare('SELECT id FROM assignments WHERE item_ids_json LIKE ? LIMIT 1')
    .bind(`%"${itemId}"%`)
    .first();
  // Bài đang được giao thì chỉ ẩn khỏi Kho, để lớp đang làm không bị mất đề
  const sql = inUse ? "UPDATE bank_items SET status = 'archived' WHERE id = ?" : 'DELETE FROM bank_items WHERE id = ?';
  await db.prepare(sql).bind(itemId).run();
  return json({ success: true, archived: Boolean(inUse) });
}

async function handleReview(db: D1DatabaseLike, request: Request, itemId: string): Promise<Response> {
  await requireAdmin(db, request);
  const [row] = await loadRows(db, [itemId]);
  if (!row || row.status === 'archived') throw new HttpError(404, 'Không tìm thấy bài này.');
  const body = await readJson<{
    action?: string;
    note?: string;
    unitId?: string;
    level?: number;
    expectedUpdatedAt?: string;
  }>(request);
  const note = str(body.note, 500);
  const now = new Date().toISOString();
  if (body.action !== 'unpublish' && row.status !== 'pending') {
    throw new HttpError(409, 'Bài này không còn chờ duyệt.');
  }

  if (body.action === 'approve') {
    if (body.expectedUpdatedAt !== row.updated_at) {
      throw new HttpError(409, 'Người soạn vừa sửa bài này. Hãy tải lại và xem bản mới trước khi duyệt.');
    }
    const unitId = body.unitId === undefined ? row.unit_id : str(body.unitId, 30);
    const level = body.level ?? row.level;
    if (!VALID_UNIT_IDS.has(unitId) || !isExerciseLevel(level)) throw new HttpError(400, 'Chương hoặc mức chưa đúng.');
    const published: PublicBankItem = { ...draftOf(row), unitId, level };
    await db
      .prepare(
        `UPDATE bank_items
         SET status = 'approved', unit_id = ?, level = ?, published_json = ?, review_note = ?, updated_at = ? WHERE id = ?`,
      )
      .bind(unitId, level, JSON.stringify(published), note, now, itemId)
      .run();
  } else if (body.action === 'reject' || body.action === 'unpublish') {
    if (note.length < 5) throw new HttpError(400, 'Hãy ghi lí do để người soạn biết cần sửa gì.');
    await db
      .prepare(
        `UPDATE bank_items SET status = 'rejected', review_note = ?, updated_at = ?
         ${body.action === 'unpublish' ? ', published_json = NULL' : ''} WHERE id = ?`,
      )
      .bind(note, now, itemId)
      .run();
  } else {
    throw new HttpError(400, 'Thao tác duyệt bài không hợp lệ.');
  }
  const [updated] = await loadRows(db, [itemId]);
  return json({ success: true, item: serializeForTeacher(updated) });
}

interface AssignmentAccess extends AssignmentTarget {
  classroomId: string;
}

async function requireOwnAssignment(
  db: D1DatabaseLike,
  request: Request,
  assignmentId: string,
): Promise<AssignmentAccess> {
  const s = await requireRole(db, request, 'teacher');
  const row = await db
    .prepare(
      `SELECT a.classroom_id, a.unit_ids_json, a.item_ids_json, a.require_boss FROM assignments a
       JOIN classrooms c ON c.id = a.classroom_id
       JOIN teachers t ON t.id = ?
       WHERE a.id = ? AND (c.teacher_id = t.id OR t.is_admin = 1)`,
    )
    .bind(s.subjectId, assignmentId)
    .first<{ classroom_id: string; unit_ids_json: string; item_ids_json: string; require_boss: number }>();
  if (!row) throw new HttpError(404, 'Không tìm thấy bài giao.');
  return {
    classroomId: row.classroom_id,
    unitIds: JSON.parse(row.unit_ids_json || '[]') as string[],
    itemIds: JSON.parse(row.item_ids_json || '[]') as string[],
    requireBoss: Number(row.require_boss) === 1,
  };
}

/** Bài trong Kho mà từng học sinh của lớp đã làm đạt */
export async function loadPassedItems(
  db: D1DatabaseLike,
  classroomId: string,
  itemIds: string[],
): Promise<Map<string, Set<string>>> {
  const passed = new Map<string, Set<string>>();
  if (itemIds.length === 0) return passed;
  const res = await db
    .prepare(
      `SELECT r.student_id, r.item_id FROM item_results r JOIN students s ON s.id = r.student_id
       WHERE s.classroom_id = ? AND r.passed = 1 AND r.item_id IN (SELECT value FROM json_each(?))`,
    )
    .bind(classroomId, JSON.stringify([...new Set(itemIds)]))
    .all<{ student_id: string; item_id: string }>();
  for (const r of res.results) {
    const items = passed.get(r.student_id) ?? new Set<string>();
    items.add(r.item_id);
    passed.set(r.student_id, items);
  }
  return passed;
}

async function handleAssignmentResults(db: D1DatabaseLike, asg: AssignmentAccess): Promise<Response> {
  const [studentsRes, resultsRes] = await Promise.all([
    db
      .prepare(
        `SELECT s.id, s.display_name, s.username, p.completed_nodes_json
         FROM students s LEFT JOIN student_progress p ON p.student_id = s.id
         WHERE s.classroom_id = ? ORDER BY s.display_name`,
      )
      .bind(asg.classroomId)
      .all<{ id: string; display_name: string; username: string; completed_nodes_json: string | null }>(),
    db
      .prepare(
        `SELECT r.student_id, r.item_id, r.passed, r.first_try_passed, r.attempts, r.passed_tests, r.total_tests,
                NULL AS code, r.updated_at, COALESCE(r.passed_at, CASE WHEN r.passed = 1 THEN r.updated_at END) AS passed_at
         FROM item_results r JOIN students s ON s.id = r.student_id
         WHERE s.classroom_id = ? AND r.item_id IN (SELECT value FROM json_each(?))`,
      )
      .bind(asg.classroomId, JSON.stringify(asg.itemIds))
      .all<ItemResultRow>(),
  ]);
  const byStudent = new Map<string, Record<string, ItemResultRow>>();
  for (const r of resultsRes.results) {
    const entry = byStudent.get(r.student_id) ?? {};
    entry[r.item_id] = r;
    byStudent.set(r.student_id, entry);
  }
  const nodeIds = assignmentNodeIds(asg);
  return json({
    success: true,
    unitIds: asg.unitIds,
    itemIds: asg.itemIds,
    requireBoss: asg.requireBoss,
    students: studentsRes.results.map((st) => {
      const nodes = JSON.parse(st.completed_nodes_json || '{}') as Record<string, { completedAt?: string; firstAt?: string }>;
      const results = byStudent.get(st.id) ?? {};
      return {
        id: st.id,
        displayName: st.display_name,
        username: st.username,
        doneNodes: nodeIds.filter((id) => nodes[id]),
        doneAt: assignmentDoneAt(
          asg,
          (id) => nodes[id]?.firstAt ?? nodes[id]?.completedAt,
          (id) => results[id]?.passed_at,
        ),
        results: Object.fromEntries(Object.entries(results).map(([id, r]) => [id, serializeResult(r)])),
      };
    }),
  });
}

async function handleStudentCode(db: D1DatabaseLike, asg: AssignmentAccess, url: URL): Promise<Response> {
  const row = await db
    .prepare(
      `SELECT r.* FROM item_results r JOIN students s ON s.id = r.student_id
       WHERE s.classroom_id = ? AND r.student_id = ? AND r.item_id = ?`,
    )
    .bind(asg.classroomId, str(url.searchParams.get('student'), 40), str(url.searchParams.get('item'), 40))
    .first<ItemResultRow>();
  if (!row || !asg.itemIds.includes(row.item_id)) throw new HttpError(404, 'Học sinh chưa làm bài này.');
  return json({ success: true, code: row.code ?? '', result: serializeResult(row) });
}

/** Trả về null nếu đường dẫn không thuộc Kho bài tập */
export async function handleBankApi(
  db: D1DatabaseLike,
  request: Request,
  path: string,
  url: URL,
): Promise<Response | null> {
  const method = request.method;

  if (path === '/api/bank/items' && method === 'GET') {
    return url.searchParams.has('ids') ? handleItemsByIds(db, request, url) : handlePublicItems(db, url);
  }

  if (path === '/api/student/item-code' && method === 'GET') {
    const s = await requireRole(db, request, 'student');
    const row = await db
      .prepare('SELECT code FROM item_results WHERE student_id = ? AND item_id = ?')
      .bind(s.subjectId, str(url.searchParams.get('item'), 40))
      .first<{ code: string | null }>();
    if (!row?.code) throw new HttpError(404, 'Chưa có code nào được lưu cho bài này.');
    return json({ success: true, code: row.code });
  }

  if (path === '/api/teacher/bank' && method === 'GET') {
    const s = await requireRole(db, request, 'teacher');
    const res = await db
      .prepare("SELECT * FROM bank_items WHERE author_id = ? AND status != 'archived' ORDER BY updated_at DESC")
      .bind(s.subjectId)
      .all<BankItemRow>();
    return json({ success: true, items: res.results.map(serializeForTeacher) });
  }
  if (path === '/api/teacher/bank' && method === 'POST') return handleCreate(db, request);

  const ownItem = path.match(/^\/api\/teacher\/bank\/(tb_[a-f0-9]{16})$/);
  if (ownItem && method === 'PUT') return handleUpdate(db, request, ownItem[1]);
  if (ownItem && method === 'DELETE') return handleDelete(db, request, ownItem[1]);

  if (path === '/api/admin/bank' && method === 'GET') {
    await requireAdmin(db, request);
    const where =
      url.searchParams.get('status') === 'published'
        ? "published_json IS NOT NULL AND status != 'archived'"
        : "status = 'pending'";
    const res = await db
      .prepare(`SELECT * FROM bank_items WHERE ${where} ORDER BY updated_at LIMIT 200`)
      .all<BankItemRow>();
    return json({ success: true, items: res.results.map(serializeForTeacher) });
  }
  const review = path.match(/^\/api\/admin\/bank\/(tb_[a-f0-9]{16})\/review$/);
  if (review && method === 'POST') return handleReview(db, request, review[1]);

  const results = path.match(/^\/api\/teacher\/assignments\/([^/]+)\/(results|code)$/);
  if (results && method === 'GET') {
    const asg = await requireOwnAssignment(db, request, results[1]);
    return results[2] === 'results' ? handleAssignmentResults(db, asg) : handleStudentCode(db, asg, url);
  }
  return null;
}
