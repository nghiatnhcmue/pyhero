import { beforeEach, describe, expect, it } from 'vitest';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { QUESTION_LIMITS, questionTopic, splitMessage, withCodeBlock } from '../src/lib/questions.ts';
import { apiCall, approvedTeacher, adminToken, createClass, joinClass } from './support.ts';

type Who = { id: string; token: string };

let db: D1DatabaseLike;
let teacher: Who;
let other: Who;
let cls: { id: string; code: string };
let an: Who;
let binh: Who;

const ask = (who: Who, body: object) => apiCall(db, '/api/student/questions', { method: 'POST', token: who.token, body });
const mine = async (who: Who) => (await apiCall(db, '/api/student/questions', { token: who.token })).data.questions;
const inClass = (who: Who, classId = cls.id) => apiCall(db, `/api/teacher/classes/${classId}/questions`, { token: who.token });
const waiting = async (who: Who, classId = cls.id) =>
  (await apiCall(db, '/api/teacher/classes', { token: who.token })).data.classes.find((c: { id: string }) => c.id === classId)
    .waitingQuestions;
const newAnswers = async (who: Who) => (await apiCall(db, '/api/student/classroom', { token: who.token })).data.newAnswers;
const say = (who: Who, side: 'student' | 'teacher', id: string, text: string) =>
  apiCall(db, `/api/${side}/questions/${id}/messages`, { method: 'POST', token: who.token, body: { text } });

beforeEach(async () => {
  db = createSqliteD1(':memory:');
  teacher = await approvedTeacher(db, 'cohoa', 'Cô Hoa');
  other = await approvedTeacher(db, 'thaylong', 'Thầy Long');
  cls = await createClass(db, teacher.token, 'HOA10');
  an = await joinClass(db, 'HOA10', 'an', 'Nguyễn An');
  binh = await joinClass(db, 'HOA10', 'binh', 'Trần Bình');
});

describe('hỏi thầy cô', () => {
  it('học sinh hỏi, thầy cô trả lời, học sinh đọc rồi hỏi tiếp', async () => {
    const sent = await ask(an, { topic: 'Tính tổng', itemId: 'b13-1', code: 'print(1)\n\n', text: '  Em không biết sai ở đâu.\nEm "thử" rồi. ' });
    expect(sent.status).toBe(201);
    const { id } = sent.data.question;
    expect(sent.data.question).toMatchObject({
      topic: 'Tính tổng',
      itemId: 'b13-1',
      code: 'print(1)',
      status: 'waiting',
      seen: true,
      messages: [{ from: 'student', text: 'Em không biết sai ở đâu.\nEm "thử" rồi.' }],
    });

    expect(await waiting(teacher)).toBe(1);
    const list = await inClass(teacher);
    expect(list.data.questions).toMatchObject([{ id, student: { id: an.id, displayName: 'Nguyễn An' } }]);

    expect(await newAnswers(an)).toBe(0);
    const reply = await say(teacher, 'teacher', id, 'Em xem lại dòng 1 nhé.');
    expect(reply.data.question).toMatchObject({ status: 'answered', seen: false, messages: [{ from: 'student' }, { from: 'teacher' }] });
    expect(await waiting(teacher)).toBe(0);
    expect(await newAnswers(an)).toBe(1);
    expect(await newAnswers(binh)).toBe(0);
    const sync = await apiCall(db, '/api/student/sync', { method: 'POST', token: an.token, body: { xp: 0 } });
    expect(sync.data.newAnswers).toBe(1);

    const read = await apiCall(db, `/api/student/questions/${id}`, { method: 'PATCH', token: an.token, body: {} });
    expect(read.data).toMatchObject({ newAnswers: 0, question: { status: 'answered', seen: true } });

    const more = await say(an, 'student', id, 'Em vẫn chưa hiểu ạ.');
    expect(more.data.question).toMatchObject({ status: 'waiting', seen: true });
    expect(more.data.question.messages).toHaveLength(3);
    expect(await waiting(teacher)).toBe(1);

    const done = await apiCall(db, `/api/student/questions/${id}`, { method: 'PATCH', token: an.token, body: { done: true } });
    expect(done.data.question.status).toBe('done');
    expect(await waiting(teacher)).toBe(0);
  });

  it('thầy cô đóng câu đã trả lời trên lớp', async () => {
    const { id } = (await ask(an, { topic: 'Vòng lặp', text: 'Em chưa hiểu range ạ' })).data.question;
    const closed = await apiCall(db, `/api/teacher/questions/${id}`, { method: 'PATCH', token: teacher.token, body: {} });
    expect(closed.data.question.status).toBe('done');
    expect([await waiting(teacher), await newAnswers(an)]).toEqual([0, 0]);
  });

  it('chỉ người hỏi và thầy cô của lớp đọc được', async () => {
    const { id } = (await ask(an, { topic: 'Riêng', text: 'Câu hỏi của An' })).data.question;
    expect(await mine(binh)).toEqual([]);
    for (const [method, path, body] of [
      ['PATCH', `/api/student/questions/${id}`, { done: true }],
      ['DELETE', `/api/student/questions/${id}`, undefined],
      ['POST', `/api/student/questions/${id}/messages`, { text: 'Chen vào' }],
    ] as const) {
      expect((await apiCall(db, path, { method, token: binh.token, body })).status).toBe(404);
    }

    expect((await inClass(other)).status).toBe(404);
    expect((await say(other, 'teacher', id, 'Trả lời hộ')).status).toBe(404);
    expect((await apiCall(db, `/api/teacher/questions/${id}`, { method: 'PATCH', token: other.token, body: {} })).status).toBe(404);

    expect((await say(an, 'teacher', id, 'Giả làm thầy cô')).status).toBe(403);
    expect((await apiCall(db, '/api/student/questions')).status).toBe(401);
    expect((await inClass({ id: '', token: await adminToken(db) })).status).toBe(200);
    expect((await mine(an))[0].messages).toHaveLength(1);
  });

  it('nội dung quá ngắn, thiếu chủ đề, mã bài lạ, code quá dài', async () => {
    for (const text of ['', '   ab   ', undefined]) expect((await ask(an, { topic: 'x', text })).status).toBe(400);
    const { question } = (await ask(an, { text: 'Hỏi chung thôi ạ', itemId: "x' OR 1=1", code: 'a'.repeat(9000) })).data;
    expect(question).toMatchObject({ topic: 'Câu hỏi chung', itemId: null });
    expect(question.code).toHaveLength(QUESTION_LIMITS.code);
    expect((await say(teacher, 'teacher', question.id, 'ok')).status).toBe(400);
    expect((await say(teacher, 'teacher', 'q_0000000000000000', 'Không có câu này')).status).toBe(404);
  });

  it('gửi dồn dập cũng không vượt số câu mỗi ngày', async () => {
    const results = await Promise.all(
      Array.from({ length: QUESTION_LIMITS.perDay + 3 }, (_, i) => ask(an, { topic: `Câu ${i}`, text: 'Em hỏi nhiều lắm' })),
    );
    expect(results.filter((r) => r.status === 201)).toHaveLength(QUESTION_LIMITS.perDay);
    expect(results.filter((r) => r.status === 429)).toHaveLength(3);
    expect((await ask(binh, { topic: 'Bạn khác', text: 'Vẫn hỏi được' })).status).toBe(201);
    // Qua ngày hôm sau thì hỏi tiếp được
    await db.prepare("UPDATE questions SET created_at = '2026-01-01T00:00:00.000Z' WHERE student_id = ?").bind(an.id).run();
    expect((await ask(an, { topic: 'Hôm sau', text: 'Em hỏi tiếp ạ' })).status).toBe(201);
  });

  it('hai bên gửi cùng lúc không mất tin nhắn nào, dài quá thì mở câu mới', async () => {
    const { id } = (await ask(an, { topic: 'Dài', text: 'Tin nhắn 1' })).data.question;
    await Promise.all(
      Array.from({ length: 20 }, (_, i) => (i % 2 ? say(an, 'student', id, `Học sinh ${i}`) : say(teacher, 'teacher', id, `Thầy cô ${i}`))),
    );
    expect((await mine(an))[0].messages).toHaveLength(21);
    for (let i = 21; i < QUESTION_LIMITS.messages; i++) await say(an, 'student', id, `Thêm ${i}`);
    const full = await say(an, 'student', id, 'Quá số cho phép');
    expect([full.status, (await mine(an))[0].messages.length]).toEqual([400, QUESTION_LIMITS.messages]);
  });

  it('tự học thì chưa có thầy cô để hỏi, vào lớp nào thì thầy cô lớp đó trả lời', async () => {
    const solo = await joinClass(db, 'TUHOC', 'tuhoc1');
    expect((await ask(solo, { topic: 'x', text: 'Có ai không ạ' })).status).toBe(403);

    const { id } = (await ask(an, { topic: 'Chuyển lớp', text: 'Em sắp chuyển lớp' })).data.question;
    const next = await createClass(db, other.token, 'LONG10');
    await apiCall(db, '/api/student/switch-class', { method: 'POST', token: an.token, body: { classCode: 'LONG10' } });
    expect((await inClass(teacher)).data.questions).toEqual([]);
    expect((await say(teacher, 'teacher', id, 'Không còn quyền')).status).toBe(404);
    expect([await waiting(teacher), await waiting(other, next.id)]).toEqual([0, 1]);
    expect((await say(other, 'teacher', id, 'Thầy trả lời tiếp')).status).toBe(200);
  });

  it('xóa câu hỏi, xóa học sinh, xóa lớp thì dữ liệu hỏi đáp cũng mất', async () => {
    const count = async () => Number((await db.prepare('SELECT COUNT(*) AS n FROM questions').first<{ n: number }>())!.n);
    const { id } = (await ask(an, { topic: 'Xóa', text: 'Em gửi nhầm' })).data.question;
    await say(teacher, 'teacher', id, 'Không sao em');
    const removed = await apiCall(db, `/api/student/questions/${id}`, { method: 'DELETE', token: an.token });
    expect([removed.data.newAnswers, await count()]).toEqual([0, 0]);

    await ask(an, { topic: 'a', text: 'Của An đây' });
    await ask(binh, { topic: 'b', text: 'Của Bình đây' });
    await apiCall(db, `/api/teacher/students/${an.id}`, { method: 'DELETE', token: teacher.token });
    expect(await count()).toBe(1);
    await apiCall(db, `/api/teacher/classes/${cls.id}`, { method: 'DELETE', token: teacher.token });
    expect(await count()).toBe(0);
  });
});

describe('nội dung tin nhắn', () => {
  it('tách chữ và code', () => {
    expect(splitMessage('Em xem nhé:\n```python\nfor i in range(3):\n    print(i)\n```\n\nHiểu chưa?')).toEqual([
      { code: false, text: 'Em xem nhé:' },
      { code: true, text: 'for i in range(3):\n    print(i)' },
      { code: false, text: 'Hiểu chưa?' },
    ]);
    // Khung chưa đóng, khung rỗng, dòng đầu thụt lề
    expect(splitMessage('```\n    x = 1')).toEqual([{ code: true, text: '    x = 1' }]);
    expect(splitMessage('a\n```\n\n```\nb')).toEqual([{ code: false, text: 'a' }, { code: false, text: 'b' }]);
  });

  it('chèn khung code vào chỗ đang gõ', () => {
    const { text, cursor } = withCodeBlock('Sửa thế này: ', 'x = 1\n');
    expect(text).toBe('Sửa thế này:\n```\nx = 1\n```\n');
    expect(text.slice(0, cursor)).toBe('Sửa thế này:\n```\nx = 1');
    expect(splitMessage(text)).toEqual([{ code: false, text: 'Sửa thế này:' }, { code: true, text: 'x = 1' }]);
    const empty = withCodeBlock('', '');
    expect(empty.text.slice(0, empty.cursor)).toBe('```\n');
  });

  it('chủ đề dài thì cắt ở chỗ hết từ', () => {
    expect(questionTopic('  Tính\n tổng ')).toBe('Tính tổng');
    const long = questionTopic('từ '.repeat(100));
    expect(long.length).toBeLessThanOrEqual(QUESTION_LIMITS.topic);
    expect(long).toMatch(/từ…$/);
    expect(questionTopic('a'.repeat(300))).toHaveLength(QUESTION_LIMITS.topic);
  });
});
