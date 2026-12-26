import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi } from '../server/api.ts';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { TEST_ENV } from './support.ts';

type Data = Record<string, any>;

let db: D1DatabaseLike;

async function call(method: string, url: string, token?: string, body?: unknown): Promise<{ status: number; data: Data }> {
  const headers = new Headers();
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await handleApi(
    new Request(`http://localhost${url}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    { DB: db, ...TEST_ENV },
  );
  return { status: res.status, data: (await res.json()) as Data };
}

async function teacherWithClass(username: string, code: string) {
  // GV tự đăng ký phải được Admin duyệt mới đăng nhập được
  const reg = await call('POST', '/api/auth/teacher/register', undefined, {
    username,
    displayName: `GV ${username}`,
    password: 'password123',
  });
  expect(reg.status).toBe(202);
  const admin = await call('POST', '/api/auth/admin/login', undefined, { username: 'admin', password: 'admin12345' });
  const approve = await call('PATCH', `/api/admin/teachers/${reg.data.teacher.id}`, admin.data.token, { status: 'active' });
  expect(approve.status).toBe(200);
  const login = await call('POST', '/api/auth/teacher/login', undefined, { username, password: 'password123' });
  const token = login.data.token as string;
  const cls = await call('POST', '/api/teacher/classes', token, { name: `Lớp ${code}`, customCode: code });
  const student = await call('POST', '/api/student/join', undefined, {
    classCode: code,
    displayName: `HS ${code}`,
    username: 'hs_moi',
    pin: '1234',
    avatar: 'bibi',
  });
  return {
    id: reg.data.teacher.id as string,
    token,
    classId: cls.data.classroom.id as string,
    studentId: student.data.student.id as string,
    studentToken: student.data.token as string,
  };
}

const codeItem = (over: Data = {}) => ({
  type: 'code_boss',
  title: 'Tổng hai số',
  prompt: 'Đọc hai số nguyên, in ra tổng.',
  explanationVi: 'Đổi sang số nguyên rồi cộng.',
  solutionCode: 'print(int(input()) + int(input()))',
  starterCode: '',
  hints: ['Dùng int().'],
  testCases: [
    { stdin: '2\n3', expectedStdout: '5' },
    { stdin: '-1\n1', expectedStdout: '0', isHidden: true, hintVi: 'Số âm.' },
  ],
  ...over,
});
const draft = (content: Data = codeItem(), over: Data = {}) => ({ unitId: 'unit-2', level: 2, content, ...over });

const fetchItems = async (token: string | undefined, id: string) =>
  (await call('GET', `/api/bank/items?ids=${id}`, token)).data.items as Data[];
const publicIds = async (unit = 'unit-2') =>
  ((await call('GET', `/api/bank/items?unit=${unit}`)).data.items as Data[]).map((i) => i.id);

describe('Kho bài tập', () => {
  let a: Awaited<ReturnType<typeof teacherWithClass>>;
  let b: Awaited<ReturnType<typeof teacherWithClass>>;
  let admin: string;

  beforeEach(async () => {
    db = createSqliteD1(':memory:');
    a = await teacherWithClass('gv_a', 'LOPA01');
    b = await teacherWithClass('gv_b', 'LOPB01');
    admin = (await call('POST', '/api/auth/admin/login', undefined, { username: 'admin', password: 'admin12345' })).data
      .token;
  });

  const create = async (token: string, body: Data = draft()) => (await call('POST', '/api/teacher/bank', token, body)).data.item;
  const review = (id: string, body: Data, token = admin) => call('POST', `/api/admin/bank/${id}/review`, token, body);
  const assign = (t: { token: string; classId: string }, itemIds: string[], over: Data = {}) =>
    call('POST', `/api/teacher/classes/${t.classId}/assignments`, t.token, { title: 'Bài về nhà', itemIds, ...over });

  it('gửi, trả lại, sửa, duyệt, rồi giáo viên khác giao được', async () => {
    const item = await create(a.token, draft(codeItem(), { submit: true }));
    expect(item).toMatchObject({ status: 'pending', isPublished: false, authorName: 'GV gv_a' });
    expect(await publicIds()).toEqual([]);
    expect((await assign(b, [item.id])).status).toBe(400);

    expect((await review(item.id, { action: 'reject', note: '' })).status).toBe(400);
    const rejected = await review(item.id, { action: 'reject', note: 'Thiếu test số âm.' });
    expect(rejected.data.item).toMatchObject({ status: 'rejected', reviewNote: 'Thiếu test số âm.' });

    const fixed = await call('PUT', `/api/teacher/bank/${item.id}`, a.token, draft(codeItem({ title: 'Bản 2' }), { submit: true }));
    expect(fixed.data.item.status).toBe('pending');
    // Admin đang xem bản cũ thì không được duyệt nhầm bản mới
    const stale = await review(item.id, { action: 'approve', expectedUpdatedAt: '2020-01-01' });
    expect(stale.status).toBe(409);
    const ok = await review(item.id, {
      action: 'approve',
      expectedUpdatedAt: fixed.data.item.updatedAt,
      unitId: 'unit-3',
      level: 4,
    });
    expect(ok.data.item).toMatchObject({ status: 'approved', isPublished: true, unitId: 'unit-3', level: 4 });

    expect(await publicIds('unit-2')).toEqual([]);
    expect(await publicIds('unit-3')).toEqual([item.id]);
    expect((await assign(b, [item.id, 'b1-01', 'u3-n2-e1'])).data.assignment.itemIds).toEqual([item.id, 'b1-01', 'u3-n2-e1']);
    expect((await fetchItems(b.studentToken, item.id))[0].exercise.title).toBe('Bản 2');
  });

  it('sửa bài đã duyệt không đổi bài của lớp khác cho tới khi được duyệt lại', async () => {
    const item = await create(a.token, draft(codeItem(), { submit: true }));
    await review(item.id, { action: 'approve', expectedUpdatedAt: item.updatedAt });
    await assign(a, [item.id]);
    await assign(b, [item.id]);
    await call('PUT', `/api/teacher/bank/${item.id}`, a.token, draft(codeItem({ title: 'Đề đã sửa' })));

    const titleFor = async (token?: string) => (await fetchItems(token, item.id))[0].exercise.title;
    expect(await titleFor(a.studentToken)).toBe('Đề đã sửa');
    expect(await titleFor(a.token)).toBe('Đề đã sửa');
    expect(await titleFor(b.studentToken)).toBe('Tổng hai số');
    expect(await titleFor(b.token)).toBe('Tổng hai số');
    expect(await titleFor()).toBe('Tổng hai số');

    expect((await review(item.id, { action: 'unpublish', note: 'Đề bị trùng.' })).data.item.isPublished).toBe(false);
    expect(await publicIds()).toEqual([]);
    expect(await fetchItems(b.studentToken, item.id)).toEqual([]);
  });

  it('bài riêng chỉ lớp được giao mới thấy, và không ai sửa được bài của người khác', async () => {
    const item = await create(a.token);
    expect(item.status).toBe('private');
    expect(await fetchItems(a.studentToken, item.id)).toEqual([]);
    expect((await assign(a, [item.id])).status).toBe(201);
    expect(await fetchItems(a.studentToken, item.id)).toHaveLength(1);
    for (const token of [b.studentToken, b.token, undefined]) expect(await fetchItems(token, item.id)).toEqual([]);

    expect((await call('PUT', `/api/teacher/bank/${item.id}`, b.token, draft())).status).toBe(404);
    expect((await call('DELETE', `/api/teacher/bank/${item.id}`, b.token)).status).toBe(404);
    expect((await call('GET', '/api/teacher/bank', b.token)).data.items).toEqual([]);
    expect((await call('GET', '/api/teacher/bank')).status).toBe(401);
    expect((await call('POST', '/api/teacher/bank', a.studentToken, draft())).status).toBe(403);
    expect((await call('GET', '/api/admin/bank', a.token)).status).toBe(403);
    expect((await review(item.id, { action: 'unpublish', note: 'thử quyền' }, a.token)).status).toBe(403);
  });

  it('chặn nội dung sai cấu trúc và bỏ trường lạ', async () => {
    const tryContent = async (content: Data, over: Data = {}) =>
      (await call('POST', '/api/teacher/bank', a.token, draft(content, over))).status;
    const mcq = { type: 'multiple_choice', prompt: 'Câu hỏi?', explanationVi: 'Vì…', options: ['1', '2'], correctIndex: 1 };
    expect(await tryContent(mcq)).toBe(201);
    for (const bad of [
      { ...mcq, correctIndex: 2 },
      { ...mcq, options: ['1', '1'] },
      { ...mcq, prompt: ' ' },
      { ...mcq, type: 'token_build' },
      codeItem({ testCases: [] }),
      codeItem({ testCases: [{ stdin: '1', expectedStdout: '1', isHidden: true }] }),
      codeItem({ testCases: [{ stdin: '1', expectedStdout: '1' }, { callExpr: 'f(1)', expectedReturnRepr: '1' }] }),
      codeItem({ solutionCode: 'x'.repeat(9000) }),
    ]) {
      expect(await tryContent(bad), JSON.stringify(bad).slice(0, 80)).toBe(400);
    }
    expect(await tryContent(codeItem(), { unitId: 'unit-99' })).toBe(400);
    expect(await tryContent(codeItem(), { level: 6 })).toBe(400);

    const item = await create(a.token, draft(codeItem({ id: 'b1-01', ioFile: '../x', extra: 1 })));
    expect(item.exercise.id).toBe(item.id);
    expect(item.exercise).not.toHaveProperty('extra');
    expect(item.exercise).not.toHaveProperty('ioFile');
  });

  it('giao bài từ kho, học sinh nộp, giáo viên xem kết quả và code', async () => {
    const asg = (await assign(a, ['b1-01', 'b2-16'], { dueAt: '2027-01-01' })).data.assignment;
    expect(asg).toMatchObject({ unitIds: [], itemIds: ['b1-01', 'b2-16'] });
    expect((await assign(a, [])).status).toBe(400);
    expect((await assign(a, ['b99-01'])).status).toBe(400);

    const sync = (itemResults: Data[], extra: Data = {}) =>
      call('POST', '/api/student/sync', a.studentToken, { xp: 10, completedNodes: {}, mistakeStats: {}, itemResults, ...extra });
    const result = (over: Data) => ({ itemId: 'b2-16', passed: false, firstTry: false, attempts: 1, passedTests: 1, totalTests: 4, ...over });
    expect((await sync([result({ code: 'print(1)' }), result({ itemId: 'khong-hop-le' })])).status).toBe(200);
    await sync([result({ passed: true, attempts: 2, passedTests: 4, code: 'print(2)' })]);
    // Làm lại sai không xóa mất lần đã đạt
    const last = await sync([result({ attempts: 3, code: 'print(3)' })], { pullItemResults: true });
    expect(last.data.progress.itemResults).toEqual({
      'b2-16': expect.objectContaining({ passed: true, firstTry: false, attempts: 3, passedTests: 4 }),
    });
    // Bài nhiều test vẫn lưu đúng số test
    const many = await sync([result({ itemId: 'b1-01', passedTests: 60, totalTests: 70 })], { pullItemResults: true });
    expect(many.data.progress.itemResults['b1-01']).toMatchObject({ passedTests: 60, totalTests: 70 });
    // Bộ test được rút còn 3 thì không thể hiện "đạt 4/3"
    const shrunk = await sync([result({ attempts: 4, totalTests: 3, code: 'print(3)' })], { pullItemResults: true });
    expect(shrunk.data.progress.itemResults['b2-16']).toMatchObject({ passedTests: 3, totalTests: 3 });

    const res = await call('GET', `/api/teacher/assignments/${asg.id}/results`, a.token);
    expect(res.data.students).toHaveLength(1);
    expect(Object.keys(res.data.students[0].results).sort()).toEqual(['b1-01', 'b2-16']);
    const codeUrl = `/api/teacher/assignments/${asg.id}/code?student=${a.studentId}&item=b2-16`;
    // Bài đã đạt thì bản làm lại chưa đạt không ghi đè code
    expect((await call('GET', codeUrl, a.token)).data.code).toBe('print(2)');
    expect((await call('GET', codeUrl, admin)).status).toBe(200);
    expect((await call('GET', codeUrl, b.token)).status).toBe(404);
    expect((await call('GET', codeUrl, a.studentToken)).status).toBe(403);
    expect((await call('GET', `/api/teacher/assignments/${asg.id}/results`, b.token)).status).toBe(404);

    const login = await call('POST', '/api/student/login', undefined, { classCode: 'LOPA01', username: 'hs_moi', pin: '1234' });
    expect(login.data.progress.itemResults['b2-16'].passed).toBe(true);
  });

  it('học sinh mở lại được code đã nộp của mình, không xem được của bạn khác', async () => {
    const result = { itemId: 'b2-16', passed: false, firstTry: false, attempts: 1, passedTests: 1, totalTests: 4 };
    const sync = (token: string, itemResults: Data[]) =>
      call('POST', '/api/student/sync', token, { xp: 1, completedNodes: {}, mistakeStats: {}, itemResults });
    const mine = (token?: string, item = 'b2-16') => call('GET', `/api/student/item-code?item=${item}`, token);

    expect((await mine(a.studentToken)).status).toBe(404);
    await sync(a.studentToken, [{ ...result, code: 'print("của A")' }]);
    expect((await mine(a.studentToken)).data.code).toBe('print("của A")');
    // Lần đồng bộ sau không kèm code thì code cũ vẫn còn
    await sync(a.studentToken, [{ ...result, attempts: 2 }]);
    expect((await mine(a.studentToken)).data.code).toBe('print("của A")');
    // Đạt bằng bản khác thì giữ bản đạt mới nhất
    await sync(a.studentToken, [{ ...result, passed: true, passedTests: 4, code: 'print("đạt 1")' }]);
    await sync(a.studentToken, [{ ...result, passed: true, passedTests: 4, code: 'print("đạt 2")' }]);
    expect((await mine(a.studentToken)).data.code).toBe('print("đạt 2")');

    // Bài Đội tuyển cũng được lưu, mã lạ thì bỏ qua
    await sync(a.studentToken, [
      { ...result, itemId: 'dt-tp01-a', passed: true, passedTests: 4, code: 'print("đội tuyển")' },
      { ...result, itemId: 'dt-lạ', code: 'print("lạ")' },
    ]);
    expect((await mine(a.studentToken, 'dt-tp01-a')).data.code).toBe('print("đội tuyển")');
    expect((await mine(a.studentToken, 'dt-lạ')).status).toBe(404);

    expect((await mine(b.studentToken)).status).toBe(404);
    expect((await mine(a.studentToken, 'b2-17')).status).toBe(404);
    expect((await mine()).status).toBe(401);
    expect((await mine(a.token)).status).toBe(403);
  });

  it('xóa bài đang giao thì ẩn khỏi kho nhưng lớp vẫn làm tiếp được; xóa lớp, giáo viên thì dọn dữ liệu', async () => {
    const used = await create(a.token);
    const shared = await create(a.token, draft(codeItem(), { submit: true }));
    await review(shared.id, { action: 'approve', expectedUpdatedAt: shared.updatedAt });
    await assign(a, [used.id]);
    expect((await call('DELETE', `/api/teacher/bank/${used.id}`, a.token)).data.archived).toBe(true);
    expect((await call('GET', '/api/teacher/bank', a.token)).data.items.map((i: Data) => i.id)).toEqual([shared.id]);
    expect(await fetchItems(a.studentToken, used.id)).toHaveLength(1);
    expect((await assign(a, [used.id])).status).toBe(400);

    const count = async (table: string) =>
      Number((await db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>())!.n);
    const done = { itemId: 'b1-01', passed: true, firstTry: true, attempts: 1, passedTests: 1, totalTests: 1 };
    for (const t of [a, b]) await call('POST', '/api/student/sync', t.studentToken, { xp: 1, itemResults: [done] });
    expect(await count('item_results')).toBe(2);
    await call('DELETE', `/api/admin/classes/${b.classId}`, admin);
    expect(await count('item_results')).toBe(1);
    await call('DELETE', `/api/admin/teachers/${a.id}`, admin);
    expect(await count('item_results')).toBe(0);
    // Bài đã duyệt vẫn ở lại Kho chung, kèm tên người đóng góp
    expect(await publicIds()).toEqual([shared.id]);
    expect(await count('bank_items')).toBe(1);
  });
});

describe('Nâng cấp cơ sở dữ liệu cũ', () => {
  it('thêm cột và bảng mới, giữ nguyên bài giao và tiến độ đang có', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'pyhero-'));
    const file = path.join(dir, 'cu.sqlite');
    const old = new DatabaseSync(file);
    old.exec(`
      CREATE TABLE teachers (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, display_name TEXT NOT NULL,
        pass_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL);
      CREATE TABLE classrooms (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, teacher_id TEXT NOT NULL,
        allow_self_join INTEGER NOT NULL DEFAULT 1, unlocked_units_json TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL);
      CREATE TABLE assignments (id TEXT PRIMARY KEY, classroom_id TEXT NOT NULL, title TEXT NOT NULL, unit_ids_json TEXT NOT NULL,
        require_boss INTEGER NOT NULL DEFAULT 0, target_xp INTEGER NOT NULL DEFAULT 0, due_at TEXT, created_at TEXT NOT NULL);
      INSERT INTO teachers VALUES ('t_1', 'gv_cu', 'GV cũ', 'x', 'x', '2026-01-01');
      INSERT INTO classrooms VALUES ('cls_1', 'LOPCU1', 'Lớp cũ', 't_1', 1, '[]', '2026-01-01');
      INSERT INTO assignments VALUES ('asg_1', 'cls_1', 'Bài cũ', '["unit-4"]', 1, 0, NULL, '2026-01-01');
    `);
    old.close();

    db = createSqliteD1(file);
    const joined = await call('POST', '/api/student/join', undefined, {
      classCode: 'LOPCU1',
      displayName: 'Học sinh cũ',
      username: 'hs_cu',
      pin: '1234',
      avatar: 'bibi',
    });
    expect(joined.data.assignments).toEqual([
      expect.objectContaining({ id: 'asg_1', title: 'Bài cũ', unitIds: ['unit-4'], itemIds: [], requireBoss: true }),
    ]);
    expect((await call('GET', '/api/bank/items?unit=unit-1')).data.items).toEqual([]);
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // Windows chưa nhả tệp SQLite đang mở; thư mục tạm sẽ được hệ thống dọn
    }
  });
});
