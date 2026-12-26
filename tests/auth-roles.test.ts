import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { D1DatabaseLike, Env } from '../server/d1Types.ts';
import { setGoogleJwksFetcherForTests } from '../server/googleAuth.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { ON_WEB, apiCall, makeSignedGoogleJwt } from './support.ts';

describe('PyHero Roles (Admin, GV, HS) & Google OAuth', () => {
  afterEach(() => {
    setGoogleJwksFetcherForTests(null);
  });

  it('auto-seeds demo Admin, GV, and HS (DEMO10) accounts and enforces RBAC', async () => {
    const db = createSqliteD1(':memory:');

    // 1. Auto-seeded Student login (DEMO10 / hs / 1234)
    const hsLogin = await apiCall(db, '/api/student/login', {
      method: 'POST',
      body: { classCode: 'DEMO10', username: 'hs', pin: '1234' },
    });
    expect(hsLogin.status).toBe(200);
    expect((hsLogin.data.progress as { xp: number }).xp).toBe(245);
    expect((hsLogin.data.leaderboard as unknown[]).length).toBe(3);

    // 2. Auto-seeded Teacher login (gv / gv123456) + blocked from Admin
    const gvLogin = await apiCall(db, '/api/auth/teacher/login', {
      method: 'POST',
      body: { username: 'gv', password: 'gv123456' },
    });
    expect(gvLogin.status).toBe(200);
    expect((gvLogin.data.teacher as { isAdmin: boolean }).isAdmin).toBe(false);
    const gvToken = gvLogin.data.token as string;

    const gvAsAdminLogin = await apiCall(db, '/api/auth/admin/login', {
      method: 'POST',
      body: { username: 'gv', password: 'gv123456' },
    });
    expect(gvAsAdminLogin.status).toBe(403);

    const gvAdminApi = await apiCall(db, '/api/admin/overview', { token: gvToken });
    expect(gvAdminApi.status).toBe(403);

    // 3. Auto-seeded Admin login (admin / admin12345) & CRUD
    const adminLogin = await apiCall(db, '/api/auth/admin/login', {
      method: 'POST',
      body: { username: 'admin', password: 'admin12345' },
    });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.data.token as string;
    const adminId = (adminLogin.data.teacher as { id: string }).id;

    const overview = await apiCall(db, '/api/admin/overview', { token: adminToken });
    expect(overview.status).toBe(200);
    expect((overview.data.stats as { teacherCount: number; classCount: number; studentCount: number }).teacherCount).toBe(2);
    expect((overview.data.stats as { classCount: number }).classCount).toBe(1);
    expect((overview.data.stats as { studentCount: number }).studentCount).toBe(3);

    // Cannot self-demote or self-delete
    expect(
      (await apiCall(db, `/api/admin/teachers/${adminId}`, { method: 'PATCH', token: adminToken, body: { isAdmin: false } })).status,
    ).toBe(400);
    expect((await apiCall(db, `/api/admin/teachers/${adminId}`, { method: 'DELETE', token: adminToken })).status).toBe(400);

    // Create, promote, reset password, and delete a teacher
    const createdT = await apiCall(db, '/api/admin/teachers', {
      method: 'POST',
      token: adminToken,
      body: { username: 'co_hoa', displayName: 'Cô Hoa', password: 'password123', email: 'hoa@school.vn' },
    });
    expect(createdT.status).toBe(201);
    const hoaId = (createdT.data.teacher as { id: string }).id;

    const promoted = await apiCall(db, `/api/admin/teachers/${hoaId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { isAdmin: true, password: 'newpassword123' },
    });
    expect(promoted.status).toBe(200);
    expect((promoted.data.teacher as { isAdmin: boolean }).isAdmin).toBe(true);

    const hoaAdminLogin = await apiCall(db, '/api/auth/admin/login', {
      method: 'POST',
      body: { username: 'co_hoa', password: 'newpassword123' },
    });
    expect(hoaAdminLogin.status).toBe(200);

    expect((await apiCall(db, `/api/admin/teachers/${hoaId}`, { method: 'DELETE', token: adminToken })).status).toBe(200);

    // Reset demo data restores cleanly
    expect((await apiCall(db, '/api/admin/reset-demo', { method: 'POST', token: adminToken })).status).toBe(200);
  });

  it('verifies RS256 Google ID tokens via Web Crypto for Teacher, Admin email promotion, and Student enrollment', async () => {
    const db = createSqliteD1(':memory:');
    const clientId = 'test-google-client-id.apps.googleusercontent.com';
    const nowSec = Math.floor(Date.now() / 1000);

    const adminSigned = await makeSignedGoogleJwt({
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-admin-001',
      email: 'boss@pyhero.edu.vn',
      email_verified: true,
      name: 'Cô Boss Google',
      exp: nowSec + 300,
    });
    const studentSigned = await makeSignedGoogleJwt(
      {
        iss: 'accounts.google.com',
        aud: clientId,
        sub: 'sub-student-001',
        email: 'em.an@gmail.com',
        email_verified: true,
        name: 'Em An Google',
        exp: nowSec + 300,
      },
      'test-key-2',
    );
    setGoogleJwksFetcherForTests(async () => [adminSigned.jwk, studentSigned.jwk]);

    const env: Partial<Env> = {
      GOOGLE_CLIENT_ID: clientId,
      ADMIN_EMAILS: 'boss@pyhero.edu.vn',
    };

    // 1. Google Admin auto-promoted via ADMIN_EMAILS
    const adminGoogle = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: adminSigned.token, role: 'admin' },
      env,
    });
    expect(adminGoogle.status).toBe(200);
    expect(adminGoogle.data.role).toBe('admin');
    expect((adminGoogle.data.teacher as { isAdmin: boolean }).isAdmin).toBe(true);

    // 2. Wrong audience or tampered token fails with 401
    const wrongAud = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: studentSigned.token, role: 'student' },
      env: { GOOGLE_CLIENT_ID: 'different-client.apps.googleusercontent.com' },
    });
    expect(wrongAud.status).toBe(401);

    const tamperedToken = `${studentSigned.token.slice(0, -4)}AAAA`;
    const tampered = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: tamperedToken, role: 'student' },
      env,
    });
    expect(tampered.status).toBe(401);

    // 3. First-time Google student without classCode returns 428 needsClassCode
    const firstTry = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: studentSigned.token, role: 'student' },
      env,
    });
    expect(firstTry.status).toBe(428);
    expect(firstTry.data.needsClassCode).toBe(true);

    // 4. First-time Google student with classCode='DEMO10' enrolls cleanly
    const enrolled = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: {
        idToken: studentSigned.token,
        role: 'student',
        classCode: 'DEMO10',
        initialProgress: { xp: 40, streak: 2, hearts: 5 },
      },
      env,
    });
    expect(enrolled.status).toBe(200);
    expect((enrolled.data.student as { displayName: string; email: string }).email).toBe('em.an@gmail.com');
    expect((enrolled.data.progress as { xp: number }).xp).toBe(40);

    // 5. Returning Google student logs in without needing classCode again
    const returning = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: studentSigned.token, role: 'student' },
      env,
    });
    expect(returning.status).toBe(200);
    expect((returning.data.classroom as { code: string }).code).toBe('DEMO10');
  });

  it('verifies Firebase RS256 ID tokens, manages D1 app_settings, and lets Admin inspect any classroom', async () => {
    const db = createSqliteD1(':memory:');
    const nowSec = Math.floor(Date.now() / 1000);

    // 1. Default /api/auth/config has pre-configured Firebase + Google settings
    const defaultCfg = await apiCall(db, '/api/auth/config');
    expect(defaultCfg.status).toBe(200);
    expect(defaultCfg.data.firebaseProjectId).toBe('on-tap-nghiaedu-tin-hoc');
    expect(defaultCfg.data.googleClientId).toBeTruthy();
    expect(defaultCfg.data.demoAccountsEnabled).toBe(true);

    // 2. Firebase RS256 ID Token verification for teacher + Admin promotion
    const fbTeacher = await makeSignedGoogleJwt(
      {
        iss: 'https://securetoken.google.com/on-tap-nghiaedu-tin-hoc',
        aud: 'on-tap-nghiaedu-tin-hoc',
        sub: 'fb-uid-001',
        email: 'nghiatnhcmue@gmail.com',
        email_verified: true,
        name: 'Thầy Nghĩa Firebase',
        exp: nowSec + 300,
      },
      'fb-kid-1',
    );
    setGoogleJwksFetcherForTests(async () => [fbTeacher.jwk]);

    const fbLogin = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: fbTeacher.token, role: 'admin' },
    });
    expect(fbLogin.status).toBe(200);
    expect(fbLogin.data.role).toBe('admin');
    const adminToken = fbLogin.data.token as string;

    // 3. Admin superuser can list & inspect gv's DEMO10 classroom
    const allClasses = await apiCall(db, '/api/teacher/classes', { token: adminToken });
    expect(allClasses.status).toBe(200);
    expect((allClasses.data.classes as Array<{ code: string }>).some((c) => c.code === 'DEMO10')).toBe(true);

    const demoDash = await apiCall(db, '/api/teacher/classes/cls_demo_10a1/dashboard', { token: adminToken });
    expect(demoDash.status).toBe(200);
    expect((demoDash.data.students as unknown[]).length).toBe(3);

    // 4. Admin can update runtime settings in D1 (invite code)
    const getCfg = await apiCall(db, '/api/admin/settings', { token: adminToken });
    expect(getCfg.status).toBe(200);

    const putCfg = await apiCall(db, '/api/admin/settings', {
      method: 'PUT',
      token: adminToken,
      body: { teacherInviteCode: 'VIP2026' },
    });
    expect(putCfg.status).toBe(200);

    const updatedAuthCfg = await apiCall(db, '/api/auth/config');
    expect(updatedAuthCfg.status).toBe(200);
    expect(updatedAuthCfg.data.requireTeacherInvite).toBe(true);

    const blockedReg = await apiCall(db, '/api/auth/teacher/register', {
      method: 'POST',
      body: { username: 'new_gv', displayName: 'GV Mới', password: 'password123' },
    });
    expect(blockedReg.status).toBe(403);

    const okReg = await apiCall(db, '/api/auth/teacher/register', {
      method: 'POST',
      body: { username: 'new_gv', displayName: 'GV Mới', password: 'password123', inviteCode: 'VIP2026' },
    });
    // Đăng ký tự do (kể cả có mã mời) chỉ tạo yêu cầu CHỜ DUYỆT, không cấp phiên đăng nhập
    expect(okReg.status).toBe(202);
    expect(okReg.data.pendingApproval).toBe(true);
    expect(okReg.data.token).toBeUndefined();

    const pendingLogin = await apiCall(db, '/api/auth/teacher/login', {
      method: 'POST',
      body: { username: 'new_gv', password: 'password123' },
    });
    expect(pendingLogin.status).toBe(403);
    expect(pendingLogin.data.pendingApproval).toBe(true);

    const ov = await apiCall(db, '/api/admin/overview', { token: adminToken });
    const newGv = (ov.data.teachers as Array<{ id: string; username: string; status: string }>).find(
      (t) => t.username === 'new_gv',
    )!;
    expect(newGv.status).toBe('pending');
    expect((ov.data.stats as { pendingTeacherCount: number }).pendingTeacherCount).toBe(1);

    const approve = await apiCall(db, `/api/admin/teachers/${newGv.id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'active' },
    });
    expect(approve.status).toBe(200);
    const approvedLogin = await apiCall(db, '/api/auth/teacher/login', {
      method: 'POST',
      body: { username: 'new_gv', password: 'password123' },
    });
    expect(approvedLogin.status).toBe(200);
  });

  it('Google chỉ tạo yêu cầu GV chờ duyệt; Admin duyệt/khóa có hiệu lực ngay và không tự khóa được mình', async () => {
    const db = createSqliteD1(':memory:');
    const clientId = 'test-google-client-id.apps.googleusercontent.com';
    const nowSec = Math.floor(Date.now() / 1000);
    const gvSigned = await makeSignedGoogleJwt({
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-gv-new-001',
      email: 'co.moi@gmail.com',
      email_verified: true,
      name: 'Cô Mới',
      exp: nowSec + 300,
    });
    setGoogleJwksFetcherForTests(async () => [gvSigned.jwk]);
    const env: Partial<Env> = { GOOGLE_CLIENT_ID: clientId, ADMIN_EMAILS: 'boss@pyhero.edu.vn' };

    const adminLogin = await apiCall(db, '/api/auth/admin/login', {
      method: 'POST',
      body: { username: 'admin', password: 'admin12345' },
    });
    const adminToken = adminLogin.data.token as string;
    const adminId = (adminLogin.data.teacher as { id: string }).id;

    // 1. Bấm "Đăng nhập GV bằng Google" lần đầu: KHÔNG được tạo quyền GV, chỉ tạo yêu cầu chờ duyệt
    const first = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: gvSigned.token, role: 'teacher' },
      env,
    });
    expect(first.status).toBe(403);
    expect(first.data.pendingApproval).toBe(true);
    expect(first.data.token).toBeUndefined();

    // 2. Bấm lần nữa vẫn bị chặn, không tạo thêm tài khoản trùng
    const second = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: gvSigned.token, role: 'teacher' },
      env,
    });
    expect(second.status).toBe(403);
    expect(second.data.pendingApproval).toBe(true);

    const ov1 = await apiCall(db, '/api/admin/overview', { token: adminToken });
    const list1 = ov1.data.teachers as Array<{ id: string; email: string | null; status: string }>;
    const pending = list1.filter((t) => t.email === 'co.moi@gmail.com');
    expect(pending).toHaveLength(1);
    expect(pending[0].status).toBe('pending');

    // 3. Trà thành học sinh vẫn đăng nhập được bình thường (không cần duyệt)
    const asStudent = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: gvSigned.token, role: 'student', classCode: 'DEMO10' },
      env,
    });
    expect(asStudent.status).toBe(200);
    expect(asStudent.data.role).toBe('student');

    // 4. Admin duyệt → đăng nhập GV thành công
    expect(
      (await apiCall(db, `/api/admin/teachers/${pending[0].id}`, { method: 'PATCH', token: adminToken, body: { status: 'active' } })).status,
    ).toBe(200);
    const approved = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: gvSigned.token, role: 'teacher' },
      env,
    });
    expect(approved.status).toBe(200);
    expect(approved.data.role).toBe('teacher');
    const gvToken = approved.data.token as string;
    expect((await apiCall(db, '/api/teacher/classes', { token: gvToken })).status).toBe(200);
    // GV thường vẫn không vào được khu Admin
    expect((await apiCall(db, '/api/admin/overview', { token: gvToken })).status).toBe(403);

    // 5. Admin khóa → phiên đang mở mất hiệu lực NGAY, /auth/me coi như chưa đăng nhập GV
    expect(
      (await apiCall(db, `/api/admin/teachers/${pending[0].id}`, { method: 'PATCH', token: adminToken, body: { status: 'suspended' } })).status,
    ).toBe(200);
    expect((await apiCall(db, '/api/teacher/classes', { token: gvToken })).status).toBeGreaterThanOrEqual(401);
    const meAfter = await apiCall(db, '/api/auth/me', { token: gvToken });
    expect(meAfter.data.role).toBeNull();
    const suspendedLogin = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: gvSigned.token, role: 'teacher' },
      env,
    });
    expect(suspendedLogin.status).toBe(403);

    // 6. Không được tự khóa mình; luôn còn ít nhất 1 Admin hoạt động
    expect(
      (await apiCall(db, `/api/admin/teachers/${adminId}`, { method: 'PATCH', token: adminToken, body: { status: 'suspended' } })).status,
    ).toBe(400);
  });

  it('Admin theo email cấu hình được dùng ngay, không cần duyệt', async () => {
    const db = createSqliteD1(':memory:');
    const clientId = 'test-google-client-id.apps.googleusercontent.com';
    const nowSec = Math.floor(Date.now() / 1000);
    const bossSigned = await makeSignedGoogleJwt({
      iss: 'https://accounts.google.com',
      aud: clientId,
      sub: 'sub-boss-002',
      email: 'boss@pyhero.edu.vn',
      email_verified: true,
      name: 'Boss',
      exp: nowSec + 300,
    });
    setGoogleJwksFetcherForTests(async () => [bossSigned.jwk]);
    const env: Partial<Env> = { GOOGLE_CLIENT_ID: clientId, ADMIN_EMAILS: 'boss@pyhero.edu.vn' };
    const asTeacherTab = await apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: bossSigned.token, role: 'teacher' },
      env,
    });
    expect(asTeacherTab.status).toBe(200);
    expect(asTeacherTab.data.role).toBe('admin');
  });

  it('persists full clientState in D1 across /api/auth/me and supports TUHOC self-study + switch-class', async () => {
    const db = createSqliteD1(':memory:');

    // 1. Register directly in self-study TUHOC cloud classroom
    const joined = await apiCall(db, '/api/student/join', {
      method: 'POST',
      body: {
        classCode: 'TUHOC',
        displayName: 'Bạn Tự Học',
        username: 'tuhoc_01',
        pin: '2026',
        avatar: 'bibi',
      },
    });
    expect(joined.status).toBe(201);
    expect((joined.data.classroom as { code: string }).code).toBe('TUHOC');
    const stToken = joined.data.token as string;

    // 2. Sync full clientState + itemResults to cloud
    const clientState = {
      lastActiveDate: '2026-12-17',
      todayXp: 65,
      todayNodesDone: 2,
      todayPerfectNodes: 1,
      todayBossPassed: 0,
      nextHeartAt: null,
      unlockedUnitJumpIds: ['unit-3'],
      mistakes: {
        'u1-n1-e1': {
          exerciseId: 'u1-n1-e1',
          unitId: 'unit-1',
          nodeId: 'unit-1-node-1',
          conceptTag: 'u1-assignment',
          wrongCount: 2,
          consecutiveCorrect: 1,
          lastWrongAt: '2026-12-16T08:00:00.000Z',
          lastCorrectDate: '2026-12-17',
        },
      },
      theme: 'dark',
      soundEnabled: false,
    };
    const synced = await apiCall(db, '/api/student/sync', {
      method: 'POST',
      token: stToken,
      body: {
        xp: 125,
        streak: 3,
        hearts: 4,
        completedNodes: {
          'unit-1-node-1': { bestAccuracy: 95, xpEarned: 35, completedAt: '2026-12-17T08:00:00.000Z', attempts: 1 },
        },
        mistakeStats: { 'u1-n1-e1': 2 },
        clientState,
        itemResults: [{ itemId: 'b1-01', passed: true, firstTry: true, attempts: 1, passedTests: 1, totalTests: 1 }],
      },
    });
    expect(synced.status).toBe(200);

    // 3. Reload from another device via /api/auth/me
    const me = await apiCall(db, '/api/auth/me', { token: stToken });
    expect(me.status).toBe(200);
    expect(me.data.role).toBe('student');
    expect((me.data.progress as { xp: number; hearts: number; clientState: typeof clientState }).xp).toBe(125);
    expect((me.data.progress as { hearts: number }).hearts).toBe(4);
    expect((me.data.progress as { clientState: typeof clientState }).clientState).toMatchObject({
      todayXp: 65,
      unlockedUnitJumpIds: ['unit-3'],
      theme: 'dark',
      soundEnabled: false,
    });
    expect(
      (me.data.progress as { clientState: { mistakes: Record<string, { consecutiveCorrect: number }> } }).clientState.mistakes[
        'u1-n1-e1'
      ].consecutiveCorrect,
    ).toBe(1);

    // 4. Switch from TUHOC to DEMO10 while preserving progress and item_results
    const switched = await apiCall(db, '/api/student/switch-class', {
      method: 'POST',
      token: stToken,
      body: { classCode: 'DEMO10' },
    });
    expect(switched.status).toBe(200);
    expect((switched.data.classroom as { code: string }).code).toBe('DEMO10');
    const meAfterSwitch = await apiCall(db, '/api/auth/me', { token: stToken });
    expect((meAfterSwitch.data.classroom as { code: string }).code).toBe('DEMO10');
    expect((meAfterSwitch.data.progress as { itemResults: Record<string, { passed: boolean }> }).itemResults['b1-01'].passed).toBe(
      true,
    );
  });
});

describe('Bảo vệ tài khoản và dữ liệu dùng chung', () => {
  let db: D1DatabaseLike;
  let admin: { id: string; token: string };
  const loginAdmin = async (password = 'admin12345') =>
    apiCall(db, '/api/auth/admin/login', { method: 'POST', body: { username: 'admin', password } });
  const createTeacher = async (username: string) => {
    const res = await apiCall(db, '/api/admin/teachers', {
      method: 'POST',
      token: admin.token,
      body: { username, displayName: `GV ${username}`, password: 'mat-khau-cu-1' },
    });
    expect(res.status).toBe(201);
    return res.data.teacher as { id: string; status: string };
  };
  const loginTeacher = async (username: string, password: string) =>
    apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username, password } });
  /** null khi phiên không còn hiệu lực */
  const roleOf = async (token: string, env?: Partial<Env>) => (await apiCall(db, '/api/auth/me', { token, env })).data.role;

  beforeEach(async () => {
    db = createSqliteD1(':memory:');
    const login = await loginAdmin();
    admin = { id: (login.data.teacher as { id: string }).id, token: login.data.token as string };
  });

  it('xóa giáo viên đứng tên lớp tự học không làm mất học sinh tự học', async () => {
    const student = await apiCall(db, '/api/student/join', {
      method: 'POST',
      body: { classCode: 'TUHOC', displayName: 'Bạn Tự Học', username: 'tuhoc_02', pin: '2026' },
    });
    const teacher = await createTeacher('gv_cu');
    expect(teacher.status).toBe('active');
    await db.prepare("UPDATE classrooms SET teacher_id = ? WHERE code = 'TUHOC'").bind(teacher.id).run();

    expect((await apiCall(db, `/api/admin/teachers/${teacher.id}`, { method: 'DELETE', token: admin.token })).status).toBe(200);
    expect(await roleOf(student.data.token as string)).toBe('student');
    const cls = await db.prepare("SELECT id, teacher_id FROM classrooms WHERE code = 'TUHOC'").first<{ id: string; teacher_id: string }>();
    expect(cls?.teacher_id).toBe(admin.id);
    expect((await apiCall(db, `/api/admin/classes/${cls!.id}`, { method: 'DELETE', token: admin.token })).status).toBe(400);
  });

  it('đổi mật khẩu thì mọi phiên cũ hết hiệu lực, trừ phiên của Admin đang tự đổi', async () => {
    const teacher = await createTeacher('gv_lo_mk');
    const old = (await loginTeacher('gv_lo_mk', 'mat-khau-cu-1')).data.token as string;
    expect(await roleOf(old)).toBe('teacher');
    const setPassword = (id: string, password: string) =>
      apiCall(db, `/api/admin/teachers/${id}`, { method: 'PATCH', token: admin.token, body: { password } });
    expect((await setPassword(teacher.id, 'mat-khau-moi-2')).status).toBe(200);
    expect(await roleOf(old)).toBeNull();
    expect((await loginTeacher('gv_lo_mk', 'mat-khau-moi-2')).status).toBe(200);

    const otherDevice = (await loginAdmin()).data.token as string;
    expect((await setPassword(admin.id, 'mat-khau-admin-3')).status).toBe(200);
    expect(await roleOf(otherDevice)).toBeNull();
    expect(await roleOf(admin.token)).toBe('admin');
  });

  it('nhập sai mã mời nhiều lần thì bị khóa, kể cả khi sau đó nhập đúng', async () => {
    const env: Partial<Env> = { TEACHER_INVITE_CODE: 'MA-MOI-DUNG' };
    const register = (inviteCode: string) =>
      apiCall(db, '/api/auth/teacher/register', {
        method: 'POST',
        env,
        body: { username: 'gv_do_ma', displayName: 'Người dò mã', password: 'password123', inviteCode },
      });
    for (let i = 0; i < 10; i++) expect((await register(`SAI-${i}`)).status).toBe(403);
    expect((await register('MA-MOI-DUNG')).status).toBe(429);
  });

  it('trang thật mới tinh không tạo tài khoản mẫu nào', async () => {
    const web = createSqliteD1(':memory:');
    const config = await apiCall(web, '/api/auth/config', { env: ON_WEB });
    expect(config.data.demoAccountsEnabled).toBe(false);
    const rows = await web.prepare('SELECT (SELECT COUNT(*) FROM teachers) + (SELECT COUNT(*) FROM students) AS n').first<{ n: number }>();
    expect(rows?.n).toBe(0);
  });

  it('trang thật còn sót dữ liệu mẫu thì không ai vào được bằng tài khoản mẫu hay lớp mẫu', async () => {
    const google = await makeSignedGoogleJwt(
      {
        iss: 'https://securetoken.google.com/on-tap-nghiaedu-tin-hoc',
        aud: 'on-tap-nghiaedu-tin-hoc',
        sub: 'nguoi-la',
        email: 'admin@pyhero.edu.vn',
        email_verified: true,
        name: 'Người lạ',
        exp: Math.floor(Date.now() / 1000) + 300,
      },
      'fb-kid-mau',
    );
    setGoogleJwksFetcherForTests(async () => [google.jwk]);
    const post = (path: string, body: unknown) => apiCall(db, path, { method: 'POST', env: ON_WEB, body });

    expect(await roleOf(admin.token)).toBe('admin');
    expect(await roleOf(admin.token, ON_WEB)).toBeNull();
    expect((await post('/api/auth/admin/login', { username: 'admin', password: 'admin12345' })).status).toBe(403);
    expect((await post('/api/auth/teacher/login', { username: 'gv', password: 'gv123456' })).status).toBe(403);
    expect((await post('/api/student/login', { classCode: 'DEMO10', username: 'hs', pin: '1234' })).status).toBe(401);
    // Email của tài khoản mẫu không thuộc về ai, nên có tài khoản Google trùng email cũng không được vào
    expect((await post('/api/auth/google', { idToken: google.token, role: 'admin' })).status).toBe(403);
    const join = { displayName: 'Người lạ', username: 'nguoi_la', pin: '2468' };
    expect((await post('/api/student/join', { ...join, classCode: 'DEMO10' })).status).toBe(404);
    expect((await db.prepare('SELECT COUNT(*) AS n FROM sessions').first<{ n: number }>())?.n).toBe(0);
  });

  it('Admin của trang thật không bật lại và không tạo lại được tài khoản mẫu', async () => {
    const real = await apiCall(db, '/api/admin/teachers', {
      method: 'POST',
      token: admin.token,
      body: { username: 'admin_that', displayName: 'Admin thật', password: 'mat-khau-that-1', isAdmin: true },
    });
    expect(real.status).toBe(201);
    const login = await apiCall(db, '/api/auth/admin/login', { method: 'POST', env: ON_WEB, body: { username: 'admin_that', password: 'mat-khau-that-1' } });
    const token = login.data.token as string;
    const saved = await apiCall(db, '/api/admin/settings', { method: 'PUT', env: ON_WEB, token, body: { demoAccountsEnabled: true } });
    expect(saved.data.settings.demoAccountsEnabled).toBe(false);
    expect((await apiCall(db, '/api/admin/reset-demo', { method: 'POST', env: ON_WEB, token })).status).toBe(404);
    expect((await apiCall(db, '/api/admin/teachers/t_demo_admin', { method: 'DELETE', env: ON_WEB, token })).status).toBe(200);
  });

  it('khôi phục dữ liệu mẫu xóa hết bài giao, đề thi và kết quả của lớp mẫu, không đụng lớp khác', async () => {
    const teacher = (await loginTeacher('gv', 'gv123456')).data.token as string;
    const other = await apiCall(db, '/api/teacher/classes', { method: 'POST', token: teacher, body: { name: 'Lớp thật', customCode: 'THAT01' } });
    const otherId = (other.data.classroom as { id: string }).id;
    for (const id of ['cls_demo_10a1', otherId]) {
      await apiCall(db, `/api/teacher/classes/${id}/assignments`, { method: 'POST', token: teacher, body: { title: 'Bài thêm', unitIds: ['unit-1'] } });
      await apiCall(db, '/api/teacher/contest-assignments', { method: 'POST', token: teacher, body: { setRef: 'tl01', classroomIds: [id] } });
    }
    const student = (await apiCall(db, '/api/student/login', { method: 'POST', body: { classCode: 'DEMO10', username: 'hs2', pin: '1234' } })).data
      .token as string;
    const itemResults = [{ itemId: 'b1-01', passed: true, firstTry: true, attempts: 1, passedTests: 1, totalTests: 1 }];
    await apiCall(db, '/api/student/sync', { method: 'POST', token: student, body: { xp: 5, itemResults } });

    expect((await apiCall(db, '/api/admin/reset-demo', { method: 'POST', token: admin.token })).status).toBe(200);
    const count = async (sql: string, ...args: string[]) => Number((await db.prepare(sql).bind(...args).first<{ n: number }>())?.n);
    expect(await count("SELECT COUNT(*) AS n FROM assignments WHERE title = 'Bài thêm' AND classroom_id = ?", 'cls_demo_10a1')).toBe(0);
    expect(await count('SELECT COUNT(*) AS n FROM contest_assignments WHERE classroom_id = ?', 'cls_demo_10a1')).toBe(0);
    expect(await count('SELECT COUNT(*) AS n FROM item_results')).toBe(0);
    expect(await count('SELECT COUNT(*) AS n FROM assignments WHERE classroom_id = ?', otherId)).toBe(1);
    expect(await count('SELECT COUNT(*) AS n FROM contest_assignments WHERE classroom_id = ?', otherId)).toBe(1);
  });
});
