import type { D1DatabaseLike, Env } from './d1Types.ts';

export const MAX_BODY_BYTES = 64 * 1024;
/** Số test nhiều nhất của một bài, để số liệu lạ gửi lên không làm hỏng bảng điểm */
export const MAX_TESTS_PER_ITEM = 200;
const PBKDF2_ITERATIONS = 100_000;
const TEACHER_TTL_MS = 7 * 24 * 3600 * 1000;
const STUDENT_TTL_MS = 180 * 24 * 3600 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_MAX_ATTEMPTS = 10;

const BASE_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export class HttpError extends Error {
  status: number;
  extra: Record<string, unknown>;
  constructor(status: number, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...BASE_HEADERS, ...extraHeaders },
  });
}

export function fail(status: number, error: string, extra: Record<string, unknown> = {}): Response {
  return json({ success: false, error, ...extra }, status);
}

export async function readJson<T = Record<string, unknown>>(request: Request, limit = MAX_BODY_BYTES): Promise<T> {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > limit) throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.');
  const text = await request.text();
  if (text.length > limit) throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.');
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new HttpError(400, 'Định dạng JSON không hợp lệ.');
  }
}

export function str(value: unknown, max = 200): string {
  return String(value ?? '').trim().slice(0, max);
}

export function checkOrigin(request: Request): void {
  if (request.method === 'GET' || request.method === 'HEAD') return;
  const origin = request.headers.get('origin');
  if (!origin) return;
  const host = new URL(request.url).host;
  try {
    if (new URL(origin).host !== host) {
      throw new HttpError(403, 'Không cho phép gửi yêu cầu từ tên miền khác.');
    }
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(403, 'Không cho phép gửi yêu cầu từ nguồn không hợp lệ.');
  }
}

const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer | Uint8Array): string =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export function randomHex(bytes = 16): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

export async function sha256(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}

export async function hashSecret(secret: string, salt = randomHex(16)): Promise<{ hash: string; salt: string }> {
  const key = await crypto.subtle.importKey('raw', enc.encode(String(secret)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: PBKDF2_ITERATIONS },
    key,
    256,
  );
  return { hash: toHex(bits), salt };
}

export function safeEqual(a: string, b: string): boolean {
  const x = String(a);
  const y = String(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export async function verifySecret(secret: string, hash: string, salt: string): Promise<boolean> {
  if (!hash || !salt) return false;
  const derived = await hashSecret(secret, salt);
  return safeEqual(derived.hash, hash);
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateClassCode(length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS teachers (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    email TEXT,
    google_sub TEXT,
    is_admin INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',
    pass_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    role TEXT NOT NULL,
    subject_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_subject ON sessions(subject_id)`,
  `CREATE TABLE IF NOT EXISTS classrooms (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    teacher_id TEXT NOT NULL,
    allow_self_join INTEGER NOT NULL DEFAULT 1,
    unlocked_units_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_classrooms_teacher ON classrooms(teacher_id)`,
  `CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    classroom_id TEXT NOT NULL,
    username TEXT NOT NULL,
    display_name TEXT NOT NULL,
    email TEXT,
    google_sub TEXT,
    avatar TEXT NOT NULL,
    pin_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(classroom_id, username)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_students_class ON students(classroom_id)`,
  `CREATE TABLE IF NOT EXISTS student_progress (
    student_id TEXT PRIMARY KEY,
    xp INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    hearts INTEGER NOT NULL DEFAULT 5,
    completed_nodes_json TEXT NOT NULL DEFAULT '{}',
    mistake_stats_json TEXT NOT NULL DEFAULT '{}',
    client_state_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY,
    classroom_id TEXT NOT NULL,
    title TEXT NOT NULL,
    unit_ids_json TEXT NOT NULL,
    require_boss INTEGER NOT NULL DEFAULT 0,
    target_xp INTEGER NOT NULL DEFAULT 0,
    due_at TEXT,
    created_at TEXT NOT NULL,
    item_ids_json TEXT NOT NULL DEFAULT '[]'
  )`,
  `CREATE INDEX IF NOT EXISTS idx_assignments_class ON assignments(classroom_id)`,
  `CREATE TABLE IF NOT EXISTS boss_submissions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    classroom_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    code TEXT NOT NULL,
    passed_tests INTEGER NOT NULL,
    total_tests INTEGER NOT NULL,
    passed INTEGER NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_boss_class_student ON boss_submissions(classroom_id, student_id)`,
  `CREATE TABLE IF NOT EXISTS bank_items (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    level INTEGER NOT NULL,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'private',
    content_json TEXT NOT NULL,
    published_json TEXT,
    review_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_bank_items_author ON bank_items(author_id)`,
  `CREATE INDEX IF NOT EXISTS idx_bank_items_status ON bank_items(status)`,
  `CREATE TABLE IF NOT EXISTS item_results (
    student_id TEXT NOT NULL,
    classroom_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    passed INTEGER NOT NULL,
    first_try_passed INTEGER NOT NULL,
    attempts INTEGER NOT NULL,
    passed_tests INTEGER NOT NULL,
    total_tests INTEGER NOT NULL,
    code TEXT,
    updated_at TEXT NOT NULL,
    passed_at TEXT,
    PRIMARY KEY (student_id, item_id)
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    window_start INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL,
    topic TEXT NOT NULL,
    item_id TEXT,
    code TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    seen INTEGER NOT NULL DEFAULT 1,
    messages_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_questions_student ON questions(student_id, status)`,
];

const MIGRATION_ALTERS = [
  'ALTER TABLE teachers ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0',
  'ALTER TABLE teachers ADD COLUMN email TEXT',
  'ALTER TABLE teachers ADD COLUMN google_sub TEXT',
  "ALTER TABLE teachers ADD COLUMN status TEXT NOT NULL DEFAULT 'active'",
  'ALTER TABLE students ADD COLUMN email TEXT',
  'ALTER TABLE students ADD COLUMN google_sub TEXT',
  "ALTER TABLE assignments ADD COLUMN item_ids_json TEXT NOT NULL DEFAULT '[]'",
  "ALTER TABLE student_progress ADD COLUMN client_state_json TEXT NOT NULL DEFAULT '{}'",
  'ALTER TABLE item_results ADD COLUMN passed_at TEXT',
];

const POST_MIGRATION_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_teachers_google ON teachers(google_sub)',
  'CREATE INDEX IF NOT EXISTS idx_students_google ON students(google_sub)',
];

const schemaReady = new WeakMap<D1DatabaseLike, Promise<void>>();

export function ensureSchema(db: D1DatabaseLike): Promise<void> {
  if (!schemaReady.has(db)) {
    const p = (async () => {
      await db.batch(SCHEMA_SQL.map((sql) => db.prepare(sql)));
      // Cột đã có thì lệnh báo lỗi và được bỏ qua. Gửi cùng lúc để Worker mới khởi động không phải chờ từng lệnh.
      await Promise.all(MIGRATION_ALTERS.map((sql) => db.prepare(sql).run().catch(() => undefined)));
      await db.batch(POST_MIGRATION_INDEXES.map((sql) => db.prepare(sql)));
    })().catch((err) => {
      schemaReady.delete(db);
      throw err;
    });
    schemaReady.set(db, p);
  }
  return schemaReady.get(db)!;
}

export function requireDb(env: Env): D1DatabaseLike {
  if (!env.DB) {
    throw new HttpError(503, 'Chưa cấu hình cơ sở dữ liệu Cloudflare D1 (binding DB).');
  }
  return env.DB;
}

export async function createSession(db: D1DatabaseLike, role: 'teacher' | 'student', subjectId: string): Promise<string> {
  const token = randomHex(32);
  const ttl = role === 'teacher' ? TEACHER_TTL_MS : STUDENT_TTL_MS;
  await db
    .prepare('INSERT INTO sessions (token_hash, role, subject_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(await sha256(token), role, subjectId, Date.now() + ttl, new Date().toISOString())
    .run();
  return token;
}

export function extractBearer(request: Request): string | null {
  const h = request.headers.get('authorization') || '';
  const m = h.match(/^Bearer\s+([a-f0-9]{64})$/i);
  return m ? m[1] : null;
}

export interface SessionInfo {
  tokenHash: string;
  role: 'teacher' | 'student';
  subjectId: string;
  expiresAt: number;
}

export async function getSession(db: D1DatabaseLike, request: Request): Promise<SessionInfo | null> {
  const token = extractBearer(request);
  if (!token) return null;
  const tokenHash = await sha256(token);
  const row = await db
    .prepare('SELECT token_hash, role, subject_id, expires_at FROM sessions WHERE token_hash = ?')
    .bind(tokenHash)
    .first<{ token_hash: string; role: string; subject_id: string; expires_at: number }>();
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }
  return {
    tokenHash: row.token_hash,
    role: row.role as 'teacher' | 'student',
    subjectId: row.subject_id,
    expiresAt: Number(row.expires_at),
  };
}

/** Trạng thái tài khoản giáo viên: chỉ 'active' (đã được Admin duyệt) mới được dùng quyền GV */
export type TeacherStatus = 'pending' | 'active' | 'suspended';

export const TEACHER_PENDING_MESSAGE =
  'Tài khoản giáo viên của bạn đang chờ Admin duyệt. Khi được duyệt bạn sẽ đăng nhập được ngay.';
export const TEACHER_SUSPENDED_MESSAGE = 'Tài khoản giáo viên này đã bị Admin tạm khóa.';

/** Ném lỗi 403 nếu tài khoản giáo viên chưa được duyệt hoặc đã bị khóa */
export function assertTeacherActive(status: string | null | undefined): void {
  if (status === undefined || status === null || status === 'active') return;
  if (status === 'pending') throw new HttpError(403, TEACHER_PENDING_MESSAGE, { pendingApproval: true });
  throw new HttpError(403, TEACHER_SUSPENDED_MESSAGE, { suspended: true });
}

export async function requireRole(db: D1DatabaseLike, request: Request, role: 'teacher' | 'student'): Promise<SessionInfo> {
  const session = await getSession(db, request);
  if (!session) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập.');
  if (session.role !== role) throw new HttpError(403, 'Bạn không có quyền truy cập chức năng này.');
  if (role === 'teacher') {
    // Kiểm tra mỗi lần gọi để việc khóa/thu hồi có hiệu lực ngay, kể cả với phiên đang mở
    const row = await db
      .prepare('SELECT status FROM teachers WHERE id = ?')
      .bind(session.subjectId)
      .first<{ status: string | null }>();
    if (!row) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập.');
    assertTeacherActive(row.status);
  }
  return session;
}

export interface ClassroomRow {
  id: string;
  code: string;
  name: string;
  teacher_id: string;
  allow_self_join: number;
  unlocked_units_json: string;
  created_at: string;
}

/** Lớp mà giáo viên này được quản lý: lớp của mình, riêng Admin thì mọi lớp */
export async function requireTeacherClassroom(db: D1DatabaseLike, teacherId: string, classroomId: string): Promise<ClassroomRow> {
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

export interface AdminRecord {
  id: string;
  username: string;
  display_name: string;
  email: string | null;
  is_admin: number;
}

export async function requireAdmin(
  db: D1DatabaseLike,
  request: Request,
): Promise<{ session: SessionInfo; admin: AdminRecord }> {
  const session = await requireRole(db, request, 'teacher');
  const row = await db
    .prepare('SELECT id, username, display_name, email, is_admin FROM teachers WHERE id = ?')
    .bind(session.subjectId)
    .first<AdminRecord>();
  if (!row || Number(row.is_admin) !== 1) {
    throw new HttpError(403, 'Tài khoản này không có quyền Quản trị viên (Admin).');
  }
  return { session, admin: row };
}

/** Giờ làm bài do máy học sinh ghi, để làm lúc mất mạng vẫn đúng giờ. Giờ sai hoặc ở tương lai thì dùng giờ máy chủ. */
export function pastTime(value: unknown, now: string): string {
  const t = typeof value === 'string' ? Date.parse(value) : NaN;
  return t <= Date.parse(now) ? new Date(t).toISOString() : now;
}

export function clientIp(request: Request): string {
  return request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

export async function checkRateLimit(db: D1DatabaseLike, key: string, max = DEFAULT_MAX_ATTEMPTS): Promise<void> {
  const row = await db.prepare('SELECT count, window_start FROM login_attempts WHERE key = ?').bind(key).first<{
    count: number;
    window_start: number;
  }>();
  if (!row) return;
  if (Date.now() - Number(row.window_start) > RATE_WINDOW_MS) {
    await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run();
    return;
  }
  if (Number(row.count) >= max) {
    throw new HttpError(429, 'Bạn đã thử sai quá nhiều lần. Vui lòng đợi 15 phút rồi thử lại.');
  }
}

export async function recordFailure(db: D1DatabaseLike, key: string): Promise<void> {
  const now = Date.now();
  const row = await db.prepare('SELECT count, window_start FROM login_attempts WHERE key = ?').bind(key).first<{
    count: number;
    window_start: number;
  }>();
  if (!row || now - Number(row.window_start) > RATE_WINDOW_MS) {
    await db
      .prepare(
        'INSERT INTO login_attempts (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start',
      )
      .bind(key, now)
      .run();
  } else {
    await db.prepare('UPDATE login_attempts SET count = count + 1 WHERE key = ?').bind(key).run();
  }
}

export async function clearFailures(db: D1DatabaseLike, key: string): Promise<void> {
  await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run();
}

export async function pruneExpiredSessions(db: D1DatabaseLike): Promise<void> {
  await db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()).run();
}
