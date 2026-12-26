import { expect } from 'vitest';
import { handleApi } from '../server/api.ts';
import type { D1DatabaseLike, Env } from '../server/d1Types.ts';
import { setGoogleJwksFetcherForTests, type GoogleJwk } from '../server/googleAuth.ts';

/** Phản hồi API trong test đọc tự do, không khai báo kiểu từng trường */
export type Data = Record<string, any>;

/** Test dùng tài khoản mẫu như máy chủ chạy thử. Muốn giống trang thật thì gọi với env: ON_WEB. */
export const TEST_ENV: Partial<Env> = { DEMO_ACCOUNTS: '1' };
export const ON_WEB: Partial<Env> = { DEMO_ACCOUNTS: undefined };

export async function apiCall(
  db: D1DatabaseLike,
  path: string,
  opts: { method?: string; token?: string; body?: unknown; env?: Partial<Env> } = {},
): Promise<{ status: number; data: Data }> {
  const headers = new Headers();
  if (opts.body !== undefined) headers.set('Content-Type', 'application/json');
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`);
  const req = new Request(`http://localhost${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const res = await handleApi(req, { DB: db, ...TEST_ENV, ...opts.env });
  return { status: res.status, data: (await res.json()) as Data };
}

export async function adminToken(db: D1DatabaseLike): Promise<string> {
  const login = await apiCall(db, '/api/auth/admin/login', { method: 'POST', body: { username: 'admin', password: 'admin12345' } });
  return login.data.token;
}

/** GV tự đăng ký phải được Admin duyệt mới đăng nhập được: mô phỏng đúng quy trình thật */
export async function approvedTeacher(db: D1DatabaseLike, username: string, displayName: string) {
  const reg = await apiCall(db, '/api/auth/teacher/register', {
    method: 'POST',
    body: { username, displayName, password: 'password123' },
  });
  expect(reg.status).toBe(202);
  expect(reg.data.token).toBeUndefined();
  const before = await apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username, password: 'password123' } });
  expect(before.status).toBe(403);
  const id = reg.data.teacher.id as string;
  const approve = await apiCall(db, `/api/admin/teachers/${id}`, {
    method: 'PATCH',
    token: await adminToken(db),
    body: { status: 'active' },
  });
  expect(approve.status).toBe(200);
  const login = await apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username, password: 'password123' } });
  expect(login.status).toBe(200);
  return { id, token: login.data.token as string };
}

export async function createClass(db: D1DatabaseLike, token: string, code: string) {
  const res = await apiCall(db, '/api/teacher/classes', { method: 'POST', token, body: { name: `Lớp ${code}`, customCode: code } });
  expect(res.status).toBe(201);
  return res.data.classroom as { id: string; code: string };
}

export async function joinClass(db: D1DatabaseLike, classCode: string, username: string, displayName = `HS ${username}`) {
  const res = await apiCall(db, '/api/student/join', { method: 'POST', body: { classCode, displayName, username, pin: '2468' } });
  expect(res.status).toBe(201);
  return { id: res.data.student.id as string, token: res.data.token as string };
}

function toBase64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function makeSignedGoogleJwt(payload: Record<string, unknown>, kid = 'test-key-1') {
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

const GOOGLE_CLIENT_ID = 'pyhero-test.apps.googleusercontent.com';

/** Một học sinh dùng tài khoản Google: trả về hàm đăng nhập với mã lớp tùy chọn. Nhớ gọi setGoogleJwksFetcherForTests(null) sau test. */
export async function googleLearner(db: D1DatabaseLike, email: string, name: string, claims: Record<string, unknown> = {}) {
  const signed = await makeSignedGoogleJwt({
    iss: 'https://accounts.google.com',
    aud: GOOGLE_CLIENT_ID,
    sub: `google-${email}`,
    email,
    email_verified: true,
    name,
    exp: Math.floor(Date.now() / 1000) + 300,
    ...claims,
  });
  setGoogleJwksFetcherForTests(async () => [signed.jwk]);
  return (classCode?: string) =>
    apiCall(db, '/api/auth/google', {
      method: 'POST',
      body: { idToken: signed.token, role: 'student', classCode },
      env: { GOOGLE_CLIENT_ID },
    });
}
