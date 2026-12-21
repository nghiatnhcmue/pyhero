import { afterEach, describe, expect, it } from 'vitest';
import { handleApi } from '../server/api.ts';
import type { D1DatabaseLike, Env } from '../server/d1Types.ts';
import { setGoogleJwksFetcherForTests, type GoogleJwk } from '../server/googleAuth.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';

async function apiCall(
  db: D1DatabaseLike,
  path: string,
  opts: { method?: string; token?: string; body?: unknown; env?: Partial<Env> } = {},
) {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  const req = new Request(`http://localhost:5174${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const res = await handleApi(req, { DB: db, ...opts.env });
  const data = (await res.json()) as Record<string, unknown>;
  return { status: res.status, data };
}

function toBase64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function makeSignedGoogleJwt(payload: Record<string, unknown>, kid = 'test-key-1') {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
  const pubJwk = (await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as GoogleJwk;
  pubJwk.kid = kid;
  pubJwk.alg = 'RS256';
  pubJwk.use = 'sig';

  const headerB64 = toBase64Url(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid })));
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    keyPair.privateKey,
    new TextEncoder().encode(`${headerB64}.${payloadB64}`),
  );
  return {
    token: `${headerB64}.${payloadB64}.${toBase64Url(sig)}`,
    jwk: pubJwk,
  };
}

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

    // 4. Admin can update runtime settings in D1 (invite code + demo visibility)
    const getCfg = await apiCall(db, '/api/admin/settings', { token: adminToken });
    expect(getCfg.status).toBe(200);

    const putCfg = await apiCall(db, '/api/admin/settings', {
      method: 'PUT',
      token: adminToken,
      body: { teacherInviteCode: 'VIP2026', demoAccountsEnabled: false },
    });
    expect(putCfg.status).toBe(200);

    const updatedAuthCfg = await apiCall(db, '/api/auth/config');
    expect(updatedAuthCfg.status).toBe(200);
    expect(updatedAuthCfg.data.demoAccountsEnabled).toBe(false);
    expect(updatedAuthCfg.data.requireTeacherInvite).toBe(true);

    // Khi tắt tài khoản mẫu thì mật khẩu mẫu admin/gv/hs phải bị chặn đăng nhập
    expect(
      (await apiCall(db, '/api/auth/admin/login', { method: 'POST', body: { username: 'admin', password: 'admin12345' } })).status,
    ).toBe(403);
    expect(
      (await apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username: 'gv', password: 'gv123456' } })).status,
    ).toBe(403);
    expect(
      (await apiCall(db, '/api/student/login', { method: 'POST', body: { classCode: 'DEMO10', username: 'hs', pin: '1234' } })).status,
    ).toBe(403);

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
