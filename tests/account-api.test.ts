import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { setGoogleJwksFetcherForTests } from '../server/googleAuth.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { apiCall, approvedTeacher, createClass, googleLearner, joinClass } from './support.ts';

let db: D1DatabaseLike;
beforeEach(() => {
  db = createSqliteD1(':memory:');
});

const account = (token: string, body: unknown) => apiCall(db, '/api/auth/account', { method: 'PATCH', token, body });
const studentLogin = (classCode: string, username: string, pin: string) =>
  apiCall(db, '/api/student/login', { method: 'POST', body: { classCode, username, pin } });
const whoAmI = async (token: string) => (await apiCall(db, '/api/auth/me', { token })).data.role;

describe('tự đổi thông tin tài khoản', () => {
  it('học sinh đổi mã PIN: phải đúng PIN cũ, máy khác phải đăng nhập lại', async () => {
    const st = await joinClass(db, 'TUHOC', 'an');
    const otherDevice = (await studentLogin('TUHOC', 'an', '2468')).data.token as string;

    expect((await account(st.token, { currentSecret: '0000', newSecret: '1357' })).data.error).toBe('Mã PIN hiện tại chưa đúng.');
    expect((await account(st.token, { currentSecret: '2468', newSecret: '12' })).status).toBe(400);
    expect((await account(st.token, { currentSecret: '2468', newSecret: '1357' })).status).toBe(200);

    expect(await whoAmI(st.token)).toBe('student');
    expect(await whoAmI(otherDevice)).toBeNull();
    expect((await studentLogin('TUHOC', 'an', '2468')).status).toBe(401);
    expect((await studentLogin('TUHOC', 'an', '1357')).status).toBe(200);
  });

  it('dò PIN cũ nhiều lần thì bị chặn, kể cả khi sau đó nhập đúng', async () => {
    const st = await joinClass(db, 'TUHOC', 'binh');
    for (let i = 0; i < 10; i++) expect((await account(st.token, { currentSecret: '0000', newSecret: '1357' })).status).toBe(400);
    expect((await account(st.token, { currentSecret: '2468', newSecret: '1357' })).status).toBe(429);
  });

  it('tự học thì đổi được tên, học sinh trong lớp thì không', async () => {
    const teacher = await approvedTeacher(db, 'gv_ten', 'GV Tên');
    await createClass(db, teacher.token, 'LOPTEN');
    const free = await joinClass(db, 'TUHOC', 'chi');
    const inClass = await joinClass(db, 'LOPTEN', 'dung');

    expect((await account(free.token, { displayName: '  Lê Chi ' })).data.student).toMatchObject({ displayName: 'Lê Chi' });
    expect((await apiCall(db, '/api/auth/me', { token: free.token })).data.student.displayName).toBe('Lê Chi');
    expect((await account(free.token, { displayName: 'C' })).status).toBe(400);
    expect((await account(free.token, {})).status).toBe(400);

    const refused = await account(inClass.token, { displayName: 'Tên khác' });
    expect(refused).toMatchObject({ status: 403, data: { error: expect.stringContaining('thầy/cô') } });
    expect((await account(inClass.token, { currentSecret: '2468', newSecret: '1357' })).status).toBe(200);
  });

  it('giáo viên đổi tên và mật khẩu; tài khoản mẫu và người chưa đăng nhập thì không', async () => {
    const teacher = await approvedTeacher(db, 'gv_mk', 'GV Mật Khẩu');
    expect((await account(teacher.token, { displayName: 'Cô Mai' })).data.teacher).toMatchObject({ displayName: 'Cô Mai', username: 'gv_mk' });
    expect((await account(teacher.token, { currentSecret: 'password123', newSecret: 'ngan' })).status).toBe(400);
    expect((await account(teacher.token, { currentSecret: 'password123', newSecret: 'mat-khau-moi' })).status).toBe(200);
    const login = (password: string) =>
      apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username: 'gv_mk', password } });
    expect((await login('password123')).status).toBe(401);
    expect((await login('mat-khau-moi')).status).toBe(200);

    const demo = (await studentLogin('DEMO10', 'hs', '1234')).data.token as string;
    expect((await account(demo, { currentSecret: '1234', newSecret: '9999' })).status).toBe(403);
    expect((await apiCall(db, '/api/auth/account', { method: 'PATCH', body: { displayName: 'Ai đó' } })).status).toBe(401);
  });
});

describe('học sinh đăng nhập lại bằng Google', () => {
  afterEach(() => setGoogleJwksFetcherForTests(null));

  const syncXp = (token: string, xp: number) => apiCall(db, '/api/student/sync', { method: 'POST', token, body: { xp } });
  const countStudents = async (email: string) =>
    Number((await db.prepare('SELECT COUNT(*) AS n FROM students WHERE email = ?').bind(email).first<{ n: number }>())!.n);

  it('người khác khai trùng email mà chưa xác minh thì không vào được tài khoản', async () => {
    const owner = await googleLearner(db, 'minh@example.com', 'Minh');
    expect((await owner('TUHOC')).status).toBe(200);

    const intruder = await googleLearner(db, 'minh@example.com', 'Kẻ mạo danh', { sub: 'google-khac', email_verified: false });
    const res = await intruder('TUHOC');
    expect(res.status).toBe(401);
    expect(res.data.token).toBeUndefined();
  });

  it('tự học rồi nhập mã lớp: chuyển đúng tài khoản cũ vào lớp, giữ tiến độ', async () => {
    const teacher = await approvedTeacher(db, 'gv_gg', 'GV Google');
    const cls = await createClass(db, teacher.token, 'LOPGG1');
    const login = await googleLearner(db, 'em.binh@gmail.com', 'Bình');

    const first = await login('TUHOC');
    expect(first.data.classroom.code).toBe('TUHOC');
    await syncXp(first.data.token, 120);
    expect((await login('TUHOC')).data.student.id).toBe(first.data.student.id);

    const moved = await login('LOPGG1');
    expect(moved.data).toMatchObject({ student: { id: first.data.student.id }, classroom: { id: cls.id }, progress: { xp: 120 } });

    // Mục Tự học là lựa chọn mặc định ở màn đăng nhập: vẫn phải vào đúng tài khoản đang ở trong lớp
    const again = await login('TUHOC');
    expect(again.data).toMatchObject({ student: { id: first.data.student.id }, classroom: { code: 'LOPGG1' }, progress: { xp: 120 } });
    expect(await countStudents('em.binh@gmail.com')).toBe(1);
  });

  it('lớp khóa tự vào thì không chuyển tài khoản tự học sang', async () => {
    const teacher = await approvedTeacher(db, 'gv_khoa', 'GV Khóa');
    const cls = await createClass(db, teacher.token, 'LOPKHOA');
    await apiCall(db, `/api/teacher/classes/${cls.id}`, { method: 'PATCH', token: teacher.token, body: { allowSelfJoin: false } });
    const login = await googleLearner(db, 'em.chi@gmail.com', 'Chi');
    await login('TUHOC');
    expect((await login('LOPKHOA')).status).toBe(403);
    expect((await login('TUHOC')).data.classroom.code).toBe('TUHOC');
    expect(await countStudents('em.chi@gmail.com')).toBe(1);
  });

  it('học ở hai lớp thì mỗi mã lớp vào đúng tài khoản của lớp đó', async () => {
    const teacher = await approvedTeacher(db, 'gv_hai', 'GV Hai');
    await createClass(db, teacher.token, 'LOPAAA');
    await createClass(db, teacher.token, 'LOPBBB');
    const login = await googleLearner(db, 'em.dan@gmail.com', 'Đan');
    const a = await login('LOPAAA');
    const b = await login('LOPBBB');
    expect(b.data.student.id).not.toBe(a.data.student.id);
    expect((await login('LOPAAA')).data.student.id).toBe(a.data.student.id);
    // Không nói rõ lớp nào thì vào tài khoản học gần đây nhất
    await syncXp(b.data.token, 10);
    await new Promise((r) => setTimeout(r, 5));
    await syncXp(a.data.token, 10);
    expect((await login('TUHOC')).data.student.id).toBe(a.data.student.id);
  });
});
