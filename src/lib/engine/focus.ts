/** Đồng hồ tập trung: chỉ đếm lúc đang thật sự ngồi học, đủ giờ thì nhắc nghỉ */

export const FOCUS_CHOICES = [15, 25, 45] as const;
export const REST_MINUTES = 5;
const MINUTE = 60_000;
/** Lâu chừng này không gõ, bấm hay cuộn gì thì coi như đã rời bàn */
export const IDLE_MS = 8 * MINUTE;
/** Hai lần đếm cách nhau xa hơn mức này là máy vừa ngủ, phần chênh không phải giờ học */
const MAX_STEP_MS = 5_000;

export type FocusState =
  | { phase: 'off' }
  /** running: false là tự bấm tạm dừng. idle: máy tự dừng vì lâu không thấy thao tác. */
  | { phase: 'focus'; minutes: number; spentMs: number; running: boolean; idle: boolean }
  /** Vừa học đủ giờ, chờ chọn nghỉ hay học tiếp */
  | { phase: 'done'; minutes: number }
  | { phase: 'rest'; minutes: number; until: number }
  | { phase: 'rested'; minutes: number };

export const startFocus = (minutes: number): FocusState => ({ phase: 'focus', minutes, spentMs: 0, running: true, idle: false });

export const startRest = (minutes: number, now: number): FocusState => ({ phase: 'rest', minutes, until: now + REST_MINUTES * MINUTE });

export interface FocusTick {
  now: number;
  /** Thời gian từ lần đếm trước */
  elapsedMs: number;
  /** Lần thao tác gần nhất */
  lastInput: number;
  /** Trang đang bị ẩn */
  hidden: boolean;
  /** Đang mở video: ngồi xem thì không cần thao tác gì */
  watching: boolean;
}

/** Đếm thêm một nhịp. minutes là số phút học vừa tròn, để ghi vào lịch. */
export function tickFocus(state: FocusState, tick: FocusTick): { state: FocusState; minutes: number } {
  if (state.phase === 'rest') {
    // Trả về bản mới để số giây trên màn hình được vẽ lại
    return { state: tick.now >= state.until ? { phase: 'rested', minutes: state.minutes } : { ...state }, minutes: 0 };
  }
  if (state.phase !== 'focus' || !state.running || tick.hidden) return { state, minutes: 0 };
  if (!tick.watching && tick.now - tick.lastInput > IDLE_MS) return { state: state.idle ? state : { ...state, idle: true }, minutes: 0 };
  const spentMs = state.spentMs + Math.min(MAX_STEP_MS, Math.max(0, tick.elapsedMs));
  return {
    state: spentMs >= state.minutes * MINUTE ? { phase: 'done', minutes: state.minutes } : { ...state, idle: false, spentMs },
    minutes: Math.floor(spentMs / MINUTE) - Math.floor(state.spentMs / MINUTE),
  };
}

/** Số giây còn lại của lượt học hoặc lượt nghỉ */
export function secondsLeft(state: FocusState, now: number): number {
  if (state.phase === 'focus') return Math.ceil((state.minutes * MINUTE - state.spentMs) / 1000);
  if (state.phase === 'rest') return Math.max(0, Math.ceil((state.until - now) / 1000));
  return 0;
}

export const clockText = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
