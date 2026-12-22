import type { D1DatabaseLike, Env } from './d1Types.ts';
import { str } from './lib.ts';

export const DEFAULT_GOOGLE_CLIENT_ID =
  '473907563472-gnp79cse5u1ovo9vtdkcnr175ep6thg0.apps.googleusercontent.com';
export const DEFAULT_FIREBASE_API_KEY = 'AIzaSyBOn_vHOZXDhRPpeOhjuZOiECpCRfhXPA0';
export const DEFAULT_FIREBASE_PROJECT_ID = 'on-tap-nghiaedu-tin-hoc';
export const DEFAULT_FIREBASE_AUTH_DOMAIN = 'on-tap-nghiaedu-tin-hoc.firebaseapp.com';
export const DEFAULT_ADMIN_EMAILS = 'nghiatnhcmue@gmail.com';

export interface RuntimeSettings {
  googleClientId: string;
  firebaseApiKey: string;
  firebaseProjectId: string;
  firebaseAuthDomain: string;
  adminEmails: string;
  teacherInviteCode: string;
  demoAccountsEnabled: boolean;
}

const SETTING_KEYS = {
  googleClientId: 'google_client_id',
  firebaseApiKey: 'firebase_api_key',
  firebaseProjectId: 'firebase_project_id',
  firebaseAuthDomain: 'firebase_auth_domain',
  adminEmails: 'admin_emails',
  teacherInviteCode: 'teacher_invite_code',
  demoAccountsEnabled: 'demo_accounts_enabled',
} as const;

/**
 * Đọc cấu hình runtime theo thứ tự ưu tiên:
 * 1. Bảng `app_settings` trong D1 (nếu đã từng được Admin lưu)
 * 2. Biến môi trường Cloudflare Workers / `.dev.vars` (`env.*`)
 * 3. Giá trị công khai mặc định của hệ thống
 */
export async function getRuntimeSettings(db: D1DatabaseLike, env: Env): Promise<RuntimeSettings> {
  const rows = await db
    .prepare('SELECT key, value FROM app_settings')
    .all<{ key: string; value: string }>()
    .catch(() => ({ results: [] as Array<{ key: string; value: string }> }));

  const map = new Map<string, string>();
  for (const row of rows.results) {
    map.set(row.key, String(row.value ?? ''));
  }

  const pick = (key: string, envVal: string | undefined, fallback: string, maxLen = 240): string => {
    if (map.has(key)) return str(map.get(key), maxLen);
    if (envVal !== undefined) return str(envVal, maxLen);
    return fallback;
  };

  // DISABLE_DEMO_ACCOUNTS=1 là công tắc tắt hẳn: trang Admin gửi cả biểu mẫu mỗi lần lưu, nên nếu giá trị đã lưu
  // được ưu tiên hơn thì chỉ cần từng bấm Lưu một lần là biến này mất tác dụng
  const demoAccountsEnabled = env.DISABLE_DEMO_ACCOUNTS !== '1' && map.get(SETTING_KEYS.demoAccountsEnabled) !== '0';

  const firebaseProjectId = pick(
    SETTING_KEYS.firebaseProjectId,
    env.FIREBASE_PROJECT_ID,
    DEFAULT_FIREBASE_PROJECT_ID,
    120,
  );
  const defaultDomain = firebaseProjectId ? `${firebaseProjectId}.firebaseapp.com` : DEFAULT_FIREBASE_AUTH_DOMAIN;

  return {
    googleClientId: pick(SETTING_KEYS.googleClientId, env.GOOGLE_CLIENT_ID, DEFAULT_GOOGLE_CLIENT_ID, 240),
    firebaseApiKey: pick(SETTING_KEYS.firebaseApiKey, env.FIREBASE_API_KEY, DEFAULT_FIREBASE_API_KEY, 120),
    firebaseProjectId,
    firebaseAuthDomain: pick(SETTING_KEYS.firebaseAuthDomain, env.FIREBASE_AUTH_DOMAIN, defaultDomain, 160),
    adminEmails: pick(SETTING_KEYS.adminEmails, env.ADMIN_EMAILS, DEFAULT_ADMIN_EMAILS, 500),
    teacherInviteCode: pick(SETTING_KEYS.teacherInviteCode, env.TEACHER_INVITE_CODE, '', 100),
    demoAccountsEnabled,
  };
}

export async function updateRuntimeSettings(
  db: D1DatabaseLike,
  patch: Partial<RuntimeSettings>,
): Promise<void> {
  const now = new Date().toISOString();
  const entries: Array<[string, string]> = [];

  if (patch.googleClientId !== undefined) {
    entries.push([SETTING_KEYS.googleClientId, str(patch.googleClientId, 240)]);
  }
  if (patch.firebaseApiKey !== undefined) {
    entries.push([SETTING_KEYS.firebaseApiKey, str(patch.firebaseApiKey, 120)]);
  }
  if (patch.firebaseProjectId !== undefined) {
    entries.push([SETTING_KEYS.firebaseProjectId, str(patch.firebaseProjectId, 120)]);
  }
  if (patch.firebaseAuthDomain !== undefined) {
    entries.push([SETTING_KEYS.firebaseAuthDomain, str(patch.firebaseAuthDomain, 160)]);
  }
  if (patch.adminEmails !== undefined) {
    entries.push([SETTING_KEYS.adminEmails, str(patch.adminEmails, 500)]);
  }
  if (patch.teacherInviteCode !== undefined) {
    entries.push([SETTING_KEYS.teacherInviteCode, str(patch.teacherInviteCode, 100)]);
  }
  if (patch.demoAccountsEnabled !== undefined) {
    entries.push([SETTING_KEYS.demoAccountsEnabled, patch.demoAccountsEnabled ? '1' : '0']);
  }

  if (entries.length === 0) return;

  await db.batch(
    entries.map(([key, value]) =>
      db
        .prepare(
          `INSERT INTO app_settings (key, value, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        )
        .bind(key, value, now),
    ),
  );
}
