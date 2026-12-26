/**
 * Những gì PyHero nhớ trên máy này: phiên đăng nhập, sáng/tối, âm thanh, cỡ chữ, mã lớp gần nhất. Tiến độ học nằm trên đám mây.
 * Mọi thẻ trình duyệt dùng chung chỗ lưu này, nên mỗi thẻ chỉ được ghi đúng phần của mình.
 */
const PREFS_KEY = 'pyhero_auth_v2';
const LAST_CLASS_KEY = 'pyhero_last_class';
const LEGACY_STORAGE_KEY = 'pyhero_state_v1';

/** Cỡ chữ gốc của trang, mọi cỡ chữ và khoảng cách lớn lên theo */
export const TEXT_SIZES = { normal: '100%', large: '112.5%', huge: '125%' };
export type TextSize = keyof typeof TEXT_SIZES;
const SIZE_IDS = Object.keys(TEXT_SIZES) as TextSize[];

export interface DeviceLook {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  /** Chỉ nhớ ở từng máy: màn hình to nhỏ khác nhau thì cỡ chữ vừa mắt cũng khác */
  textSize: TextSize;
}

export interface DevicePrefs extends DeviceLook {
  token: string | null;
}

const DEFAULT_PREFS: DevicePrefs = { token: null, theme: 'light', soundEnabled: true, textSize: 'normal' };

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Trình duyệt chặn lưu: vẫn học được, chỉ là lần sau phải đăng nhập lại
  }
}

export function loadDevicePrefs(): DevicePrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DevicePrefs>;
      return {
        token: typeof parsed.token === 'string' && parsed.token ? parsed.token : null,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        soundEnabled: parsed.soundEnabled !== false,
        textSize: SIZE_IDS.find((size) => size === parsed.textSize) ?? 'normal',
      };
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as {
        theme?: string;
        soundEnabled?: boolean;
        studentSession?: { token?: string } | null;
        teacherSession?: { token?: string } | null;
      };
      const migrated: DevicePrefs = {
        token: legacy.studentSession?.token || legacy.teacherSession?.token || null,
        theme: legacy.theme === 'dark' ? 'dark' : 'light',
        soundEnabled: legacy.soundEnabled !== false,
        textSize: 'normal',
      };
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }
  } catch {
    // Dữ liệu lưu bị hỏng hoặc trình duyệt chặn đọc thì coi như máy mới
  }
  return DEFAULT_PREFS;
}

/** Đổi sáng/tối, âm thanh, cỡ chữ. Giữ nguyên phiên đang lưu, vì có thể một thẻ khác vừa đăng nhập. */
export function saveLook({ theme, soundEnabled, textSize }: DeviceLook): void {
  write(PREFS_KEY, JSON.stringify({ token: loadDevicePrefs().token, theme, soundEnabled, textSize }));
}

/** Người đăng nhập sau cùng là người được nhớ */
export function saveSession(token: string): void {
  write(PREFS_KEY, JSON.stringify({ ...loadDevicePrefs(), token }));
}

/** Chỉ xóa đúng phiên vừa kết thúc ở thẻ này. Thẻ khác đã đăng nhập tài khoản khác thì phiên đó phải còn. */
export function dropSession(token: string | null): void {
  const prefs = loadDevicePrefs();
  if (token && prefs.token === token) write(PREFS_KEY, JSON.stringify({ ...prefs, token: null }));
}

/** Mã lớp của người đăng nhập gần nhất trên máy này */
export function lastClassCode(): string | null {
  try {
    return window.localStorage.getItem(LAST_CLASS_KEY);
  } catch {
    return null;
  }
}

export function saveLastClassCode(code: string): void {
  write(LAST_CLASS_KEY, code);
}
