import { beforeEach, describe, expect, it } from 'vitest';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { assignmentDoneAt, isDoneLate } from '../src/lib/engine/assignments.ts';
import { adminToken, apiCall, approvedTeacher, createClass, joinClass, type Data } from './support.ts';

let db: D1DatabaseLike;
let owner: { id: string; token: string };
let stranger: { id: string; token: string };
let cls: { id: string; code: string };

beforeEach(async () => {
  db = createSqliteD1(':memory:');
  owner = await approvedTeacher(db, 'gv_chinh', 'GV Chính');
  stranger = await approvedTeacher(db, 'gv_khac', 'GV Khác');
  cls = await createClass(db, owner.token, 'LOP001');
});

const send = (method: string, path: string, token: string, body?: unknown) => apiCall(db, path, { method, token, body });
const count = async (table: string) => Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>())!.n);
const node = (completedAt: string) => ({ bestAccuracy: 100, xpEarned: 10, completedAt, attempts: 1 });
const item = (over: Data = {}) => ({
  itemId: 'b1-01', passed: true, firstTry: true, attempts: 1, passedTests: 1, totalTests: 1, updatedAt: '2026-01-05T08:00:00.000Z', ...over,
});

async function assign(body: Data): Promise<Data> {
  const res = await send('POST', `/api/teacher/classes/${cls.id}/assignments`, owner.token, { title: 'Bài tuần này', ...body });
  expect(res.status).toBe(201);
  return res.data.assignment;
}

describe('quản lý lớp và học sinh', () => {
  it('xóa lớp: chỉ chủ lớp, dọn hết dữ liệu, không đụng lớp khác', async () => {
    const st = await joinClass(db, 'LOP001', 'an');
    await assign({ unitIds: ['unit-1'] });
    await send('POST', '/api/student/sync', st.token, { xp: 10, itemResults: [item()] });
    await send('POST', '/api/student/boss-submit', st.token, { nodeId: 'unit-1-node-5', code: 'pass', passedTests: 1, totalTests: 4, passed: false });
    await createClass(db, owner.token, 'LOP002');
    await joinClass(db, 'LOP002', 'an');
    const studentsBefore = await count('students');

    expect((await send('DELETE', `/api/teacher/classes/${cls.id}`, stranger.token)).status).toBe(404);
    expect((await send('DELETE', `/api/teacher/classes/${cls.id}`, st.token)).status).toBe(403);
    expect((await send('DELETE', `/api/teacher/classes/${cls.id}`, owner.token)).status).toBe(200);

    expect(await count('students')).toBe(studentsBefore - 1);
    expect(await count('item_results')).toBe(0);
    expect((await apiCall(db, '/api/student/login', { method: 'POST', body: { classCode: 'LOP001', username: 'an', pin: '2468' } })).status).not.toBe(200);
    expect((await apiCall(db, '/api/student/login', { method: 'POST', body: { classCode: 'LOP002', username: 'an', pin: '2468' } })).status).toBe(200);
    expect((await send('GET', '/api/teacher/classes', owner.token)).data.classes.map((c: Data) => c.code)).toEqual(['LOP002']);
  });

  it('không ai xóa được lớp chung của người tự học, kể cả Admin', async () => {
    await joinClass(db, 'TUHOC', 'tu_hoc');
    const admin = await adminToken(db);
    const id = (await db.prepare("SELECT id FROM classrooms WHERE code = 'TUHOC'").first<{ id: string }>())!.id;
    expect((await send('DELETE', `/api/admin/classes/${id}`, admin)).status).toBe(400);
    expect((await send('DELETE', `/api/teacher/classes/${id}`, admin)).status).toBe(400);
    expect((await send('DELETE', `/api/teacher/classes/${id}`, owner.token)).status).toBe(404);
  });

  it('sửa tên và tên đăng nhập của học sinh, không cho trùng trong lớp', async () => {
    const an = await joinClass(db, 'LOP001', 'an');
    await joinClass(db, 'LOP001', 'binh');
    const edit = (body: Data, token = owner.token) => send('PATCH', `/api/teacher/students/${an.id}`, token, body);

    expect((await edit({ displayName: 'Nguyễn An', username: 'An.10a1' })).data.student).toMatchObject({ displayName: 'Nguyễn An', username: 'an.10a1' });
    expect((await edit({ username: 'binh' })).status).toBe(409);
    expect((await edit({ username: 'có dấu' })).status).toBe(400);
    expect((await edit({ displayName: 'A' })).status).toBe(400);
    expect((await edit({ displayName: 'Tên lạ' }, stranger.token)).status).toBe(404);
    const login = await apiCall(db, '/api/student/login', { method: 'POST', body: { classCode: 'LOP001', username: 'an.10a1', pin: '2468' } });
    expect(login.data.student).toMatchObject({ id: an.id, displayName: 'Nguyễn An' });
  });

  it('code Boss: mỗi ải một bài, ưu tiên bài đạt, không giới hạn số lần nộp của cả lớp', async () => {
    const an = await joinClass(db, 'LOP001', 'an');
    const binh = await joinClass(db, 'LOP001', 'binh');
    const submit = (token: string, nodeId: string, code: string, passed: boolean) =>
      send('POST', '/api/student/boss-submit', token, { nodeId, code, passedTests: passed ? 4 : 1, totalTests: 4, passed });
    await submit(an.token, 'unit-1-node-5', 'an đạt', true);
    await submit(an.token, 'unit-1-node-5', 'an thử lại chưa đạt', false);
    await submit(an.token, 'unit-2-node-5', 'an ải 2', false);
    // Bạn khác nộp rất nhiều: trước đây chỉ 200 lần nộp gần nhất của lớp được hiện nên code của An biến mất
    await db.batch(
      Array.from({ length: 230 }, (_, i) =>
        db
          .prepare('INSERT INTO boss_submissions VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
          .bind(`bs_${i}`, binh.id, cls.id, 'unit-1-node-5', 'binh', 1, 4, 0, '2099-01-01T00:00:00.000Z'),
      ),
    );

    const boss = await send('GET', `/api/teacher/students/${an.id}/boss`, owner.token);
    expect(Object.fromEntries(boss.data.submissions.map((s: Data) => [s.nodeId, s.code]))).toEqual({
      'unit-1-node-5': 'an đạt',
      'unit-2-node-5': 'an ải 2',
    });
    expect((await send('GET', `/api/teacher/students/${an.id}/boss`, stranger.token)).status).toBe(404);
    const dash = await send('GET', `/api/teacher/classes/${cls.id}/dashboard`, owner.token);
    expect(dash.data.students.find((s: Data) => s.id === an.id).bossSubmissionCount).toBe(2);
  });
});

describe('bài giao và kết quả', () => {
  it('sửa bài giao: đổi tên, hạn nộp, yêu cầu Boss; học sinh thấy ngay', async () => {
    const st = await joinClass(db, 'LOP001', 'an');
    const asg = await assign({ unitIds: ['unit-1'], requireBoss: true, dueAt: '2026-01-10' });
    const edit = (body: Data, token = owner.token) => send('PATCH', `/api/teacher/assignments/${asg.id}`, token, body);

    expect((await edit({ dueAt: '2026-02-30' })).status).toBe(400);
    expect((await edit({ title: 'A' })).status).toBe(400);
    expect((await edit({ title: 'Tên khác' }, stranger.token)).status).toBe(404);
    expect((await edit({ title: 'Ôn Unit 1', dueAt: '2026-01-20', requireBoss: false })).data.assignment).toMatchObject({
      id: asg.id, title: 'Ôn Unit 1', dueAt: '2026-01-20', requireBoss: false, unitIds: ['unit-1'],
    });
    // Chỉ gửi phần cần đổi thì phần còn lại giữ nguyên
    expect((await edit({ dueAt: null })).data.assignment).toMatchObject({ title: 'Ôn Unit 1', dueAt: null, requireBoss: false });
    const sync = await send('POST', '/api/student/sync', st.token, { xp: 0 });
    expect(sync.data.assignments).toEqual([expect.objectContaining({ id: asg.id, title: 'Ôn Unit 1', dueAt: null })]);
  });

  it('tính xong bài theo lần đạt đầu tiên: làm lại sau hạn không bị thành nộp muộn', async () => {
    const st = await joinClass(db, 'LOP001', 'an');
    await joinClass(db, 'LOP001', 'binh');
    const asg = await assign({ unitIds: ['unit-1'], itemIds: ['b1-01'], requireBoss: false, dueAt: '2026-01-05' });
    const sync = (body: Data) => send('POST', '/api/student/sync', st.token, body);
    const mine = async () => {
      const res = await send('GET', `/api/teacher/assignments/${asg.id}/results`, owner.token);
      return res.data.students.find((s: Data) => s.id === st.id);
    };
    const doneCount = async () =>
      (await send('GET', `/api/teacher/classes/${cls.id}/dashboard`, owner.token)).data.assignments[0].doneCount;

    const nodes = Object.fromEntries([1, 2, 3, 4].map((n) => [`unit-1-node-${n}`, node(`2026-01-0${n}T08:00:00.000Z`)]));
    await sync({ completedNodes: nodes });
    expect(await mine()).toMatchObject({ doneAt: null });
    expect(await doneCount()).toBe(0);

    await sync({ itemResults: [item({ passed: false, updatedAt: '2026-01-04T08:00:00.000Z' })] });
    expect(await doneCount()).toBe(0);
    await sync({ itemResults: [item()] });
    expect(await mine()).toMatchObject({ doneAt: '2026-01-05T08:00:00.000Z' });
    expect(await doneCount()).toBe(1);

    await sync({
      completedNodes: { 'unit-1-node-1': node('2026-01-09T08:00:00.000Z') },
      itemResults: [item({ attempts: 2, updatedAt: '2026-01-09T08:00:00.000Z' })],
    });
    expect((await mine()).doneAt).toBe('2026-01-05T08:00:00.000Z');
    expect(isDoneLate((await mine()).doneAt, asg.dueAt)).toBe(false);

    // Bắt thêm Ải Boss thì bài này lại thành chưa xong
    await send('PATCH', `/api/teacher/assignments/${asg.id}`, owner.token, { requireBoss: true });
    expect(await mine()).toMatchObject({ doneAt: null });
    expect(await doneCount()).toBe(0);
  });

  it('giờ ở máy học sinh chạy nhanh thì lấy giờ máy chủ, không ghi xong ở tương lai', async () => {
    const st = await joinClass(db, 'LOP001', 'an');
    const asg = await assign({ unitIds: [], itemIds: ['b1-01'] });
    await send('POST', '/api/student/sync', st.token, { itemResults: [item({ updatedAt: '2199-01-01T00:00:00.000Z' })] });
    const res = await send('GET', `/api/teacher/assignments/${asg.id}/results`, owner.token);
    expect(Date.parse(res.data.students[0].doneAt)).toBeLessThanOrEqual(Date.now());
  });

  it('kết quả đạt từ trước khi có cột giờ đạt vẫn tính theo lần lưu cũ', async () => {
    const st = await joinClass(db, 'LOP001', 'an');
    const asg = await assign({ unitIds: [], itemIds: ['b1-01'] });
    await db
      .prepare('INSERT INTO item_results (student_id, classroom_id, item_id, passed, first_try_passed, attempts, passed_tests, total_tests, updated_at) VALUES (?, ?, ?, 1, 1, 1, 1, 1, ?)')
      .bind(st.id, cls.id, 'b1-01', '2025-12-01T00:00:00.000Z')
      .run();
    const doneAt = async () => (await send('GET', `/api/teacher/assignments/${asg.id}/results`, owner.token)).data.students[0].doneAt;
    expect(await doneAt()).toBe('2025-12-01T00:00:00.000Z');
    await send('POST', '/api/student/sync', st.token, { itemResults: [item({ attempts: 2 })] });
    expect(await doneAt()).toBe('2025-12-01T00:00:00.000Z');
  });

  it('máy chủ và giao diện tính giống nhau', () => {
    const target = { unitIds: ['unit-1'], itemIds: ['b1-01'], requireBoss: false };
    const times: Record<string, string> = Object.fromEntries([1, 2, 3, 4].map((n) => [`unit-1-node-${n}`, `2026-01-0${n}T08:00:00.000Z`]));
    expect(assignmentDoneAt(target, (id) => times[id], () => null)).toBeNull();
    expect(assignmentDoneAt(target, (id) => times[id], () => '2026-01-02T00:00:00.000Z')).toBe('2026-01-04T08:00:00.000Z');
  });
});
