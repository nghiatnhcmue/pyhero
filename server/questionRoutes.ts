import {
  QUESTION_LIMITS,
  type ClassQuestion,
  type Question,
  type QuestionMessage,
  type QuestionStatus,
} from '../src/lib/questions.ts';
import { SELF_STUDY_CODE } from '../src/lib/roster.ts';
import type { D1DatabaseLike } from './d1Types.ts';
import { HttpError, json, randomHex, readJson, requireRole, requireTeacherClassroom, str } from './lib.ts';

/** Hỏi đáp trong lớp. Câu hỏi đi theo học sinh: đổi lớp thì thầy cô của lớp mới trả lời tiếp. */

const MIN_TEXT = 5;
const STUDENT_LIST = 100;
const CLASS_LIST = 200;
const ITEM_ID = /^[A-Za-z0-9_-]{1,60}$/;

interface QuestionRow {
  id: string;
  student_id: string;
  topic: string;
  item_id: string | null;
  code: string;
  status: QuestionStatus;
  seen: number;
  messages_json: string;
  created_at: string;
  updated_at: string;
}

/** Số câu hỏi đang chờ của một lớp, ghép vào truy vấn có bảng classrooms tên c */
export const WAITING_QUESTIONS_SQL = `(SELECT COUNT(*) FROM students qs JOIN questions q ON q.student_id = qs.id
  WHERE qs.classroom_id = c.id AND q.status = 'waiting')`;

/** Số câu hỏi đã được trả lời mà học sinh chưa mở đọc */
export async function countNewAnswers(db: D1DatabaseLike, studentId: string): Promise<number> {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM questions WHERE student_id = ? AND status = 'answered' AND seen = 0")
    .bind(studentId)
    .first<{ n: number }>();
  return Number(row?.n ?? 0);
}

const serialize = (row: QuestionRow): Question => ({
  id: row.id,
  topic: row.topic,
  itemId: row.item_id,
  code: row.code,
  status: row.status,
  seen: Number(row.seen) === 1,
  messages: JSON.parse(row.messages_json) as QuestionMessage[],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

function readText(value: unknown): string {
  const text = str(value, QUESTION_LIMITS.text);
  if (text.length < MIN_TEXT) throw new HttpError(400, `Nội dung cần ít nhất ${MIN_TEXT} ký tự.`);
  return text;
}

const message = (from: QuestionMessage['from'], text: string, at: string): string =>
  JSON.stringify({ from, text, at } satisfies QuestionMessage);

/** Thêm tin nhắn bằng một câu lệnh, để hai bên cùng gửi một lúc không ghi đè nhau */
async function addMessage(db: D1DatabaseLike, id: string, from: QuestionMessage['from'], text: string): Promise<void> {
  const now = new Date().toISOString();
  const status: QuestionStatus = from === 'student' ? 'waiting' : 'answered';
  const done = await db
    .prepare(
      `UPDATE questions SET messages_json = json_insert(messages_json, '$[#]', json(?)), status = ?, seen = ?, updated_at = ?
       WHERE id = ? AND json_array_length(messages_json) < ?`,
    )
    .bind(message(from, text, now), status, from === 'student' ? 1 : 0, now, id, QUESTION_LIMITS.messages)
    .run();
  if (!done.meta?.changes) throw new HttpError(400, 'Câu hỏi này đã dài. Hãy mở một câu hỏi mới nhé.');
}

async function questionOf(db: D1DatabaseLike, id: string): Promise<QuestionRow> {
  const row = await db.prepare('SELECT * FROM questions WHERE id = ?').bind(id).first<QuestionRow>();
  if (!row) throw new HttpError(404, 'Không tìm thấy câu hỏi.');
  return row;
}

async function handleStudent(db: D1DatabaseLike, request: Request, studentId: string, path: string): Promise<Response | null> {
  const { method } = request;
  if (path === '/api/student/questions' && method === 'GET') {
    const res = await db
      .prepare('SELECT * FROM questions WHERE student_id = ? ORDER BY updated_at DESC LIMIT ?')
      .bind(studentId, STUDENT_LIST)
      .all<QuestionRow>();
    return json({ success: true, questions: res.results.map(serialize) });
  }

  if (path === '/api/student/questions' && method === 'POST') {
    const cls = await db
      .prepare('SELECT c.code FROM students s JOIN classrooms c ON c.id = s.classroom_id WHERE s.id = ?')
      .bind(studentId)
      .first<{ code: string }>();
    if (!cls || cls.code === SELF_STUDY_CODE) {
      throw new HttpError(403, 'Bạn cần vào lớp của thầy/cô rồi mới gửi câu hỏi được.');
    }
    const body = await readJson<{ topic?: string; itemId?: string; code?: string; text?: string }>(request);
    const text = readText(body.text);
    const itemId = String(body.itemId ?? '');
    const now = new Date();
    const id = `q_${randomHex(8)}`;
    // Đếm và ghi trong cùng một câu lệnh, để bấm gửi dồn dập cũng không vượt được giới hạn
    const done = await db
      .prepare(
        `INSERT INTO questions (id, student_id, topic, item_id, code, status, seen, messages_json, created_at, updated_at)
         SELECT ?, ?, ?, ?, ?, 'waiting', 1, json_array(json(?)), ?, ?
         WHERE (SELECT COUNT(*) FROM questions WHERE student_id = ? AND created_at > ?) < ?`,
      )
      .bind(
        id,
        studentId,
        str(body.topic, QUESTION_LIMITS.topic) || 'Câu hỏi chung',
        ITEM_ID.test(itemId) ? itemId : null,
        String(body.code ?? '').slice(0, QUESTION_LIMITS.code).trimEnd(),
        message('student', text, now.toISOString()),
        now.toISOString(),
        now.toISOString(),
        studentId,
        new Date(now.getTime() - 86_400_000).toISOString(),
        QUESTION_LIMITS.perDay,
      )
      .run();
    if (!done.meta?.changes) {
      throw new HttpError(429, `Mỗi ngày gửi được ${QUESTION_LIMITS.perDay} câu hỏi. Bạn đợi thầy cô trả lời rồi hỏi tiếp nhé.`);
    }
    return json({ success: true, question: serialize(await questionOf(db, id)) }, 201);
  }

  const match = path.match(/^\/api\/student\/questions\/(q_[a-f0-9]{16})(\/messages)?$/);
  if (!match) return null;
  const [, id, toMessages] = match;
  const row = await questionOf(db, id);
  if (row.student_id !== studentId) throw new HttpError(404, 'Không tìm thấy câu hỏi.');

  if (toMessages && method === 'POST') {
    await addMessage(db, id, 'student', readText((await readJson<{ text?: string }>(request)).text));
  } else if (!toMessages && method === 'PATCH') {
    const { done } = await readJson<{ done?: boolean }>(request);
    // Mở ra đọc thì đánh dấu đã đọc. Giờ cập nhật giữ nguyên vì nội dung không đổi.
    await db
      .prepare(`UPDATE questions SET seen = 1${done ? ", status = 'done'" : ''} WHERE id = ?`)
      .bind(id)
      .run();
  } else if (!toMessages && method === 'DELETE') {
    await db.prepare('DELETE FROM questions WHERE id = ?').bind(id).run();
    return json({ success: true, newAnswers: await countNewAnswers(db, studentId) });
  } else {
    return null;
  }
  return json({ success: true, question: serialize(await questionOf(db, id)), newAnswers: await countNewAnswers(db, studentId) });
}

async function handleTeacher(db: D1DatabaseLike, request: Request, teacherId: string, path: string): Promise<Response | null> {
  const { method } = request;
  const list = path.match(/^\/api\/teacher\/classes\/([^/]+)\/questions$/);
  if (list && method === 'GET') {
    const cls = await requireTeacherClassroom(db, teacherId, list[1]);
    const res = await db
      .prepare(
        `SELECT q.*, s.display_name, s.avatar FROM students s JOIN questions q ON q.student_id = s.id
         WHERE s.classroom_id = ? ORDER BY q.status = 'waiting' DESC, q.updated_at DESC LIMIT ?`,
      )
      .bind(cls.id, CLASS_LIST)
      .all<QuestionRow & { display_name: string; avatar: string }>();
    const questions: ClassQuestion[] = res.results.map((row) => ({
      ...serialize(row),
      student: { id: row.student_id, displayName: row.display_name, avatar: row.avatar || 'bibi' },
    }));
    return json({ success: true, questions });
  }

  const match = path.match(/^\/api\/teacher\/questions\/(q_[a-f0-9]{16})(\/messages)?$/);
  if (!match) return null;
  const [, id, toMessages] = match;
  const row = await questionOf(db, id);
  const student = await db.prepare('SELECT classroom_id FROM students WHERE id = ?').bind(row.student_id).first<{ classroom_id: string }>();
  await requireTeacherClassroom(db, teacherId, student?.classroom_id ?? '');

  if (toMessages && method === 'POST') {
    await addMessage(db, id, 'teacher', readText((await readJson<{ text?: string }>(request)).text));
  } else if (!toMessages && method === 'PATCH') {
    // Đã trả lời trên lớp thì đóng lại, không cần viết
    await db
      .prepare("UPDATE questions SET status = 'done', updated_at = ? WHERE id = ?")
      .bind(new Date().toISOString(), id)
      .run();
  } else {
    return null;
  }
  return json({ success: true, question: serialize(await questionOf(db, id)) });
}

export async function handleQuestionApi(db: D1DatabaseLike, request: Request, path: string): Promise<Response | null> {
  if (path.startsWith('/api/student/questions')) {
    const s = await requireRole(db, request, 'student');
    return handleStudent(db, request, s.subjectId, path);
  }
  if (path.startsWith('/api/teacher/questions') || /^\/api\/teacher\/classes\/[^/]+\/questions$/.test(path)) {
    const s = await requireRole(db, request, 'teacher');
    return handleTeacher(db, request, s.subjectId, path);
  }
  return null;
}
