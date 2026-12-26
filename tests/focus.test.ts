import { describe, expect, it } from 'vitest';
import { isBusyRoute } from '../src/lib/busyRoute.ts';
import {
  clockText,
  IDLE_MS,
  REST_MINUTES,
  secondsLeft,
  startFocus,
  startRest,
  tickFocus,
  type FocusState,
  type FocusTick,
} from '../src/lib/engine/focus.ts';

const T0 = Date.parse('2026-12-25T08:00:00Z');
const tick = (now: number, change: Partial<FocusTick> = {}): FocusTick => ({
  now,
  elapsedMs: 1000,
  lastInput: now,
  hidden: false,
  watching: false,
  ...change,
});

/** Đếm liền seconds giây, mỗi giây một nhịp */
function run(state: FocusState, seconds: number, change: (second: number) => Partial<FocusTick> = () => ({})) {
  let minutes = 0;
  for (let i = 1; i <= seconds; i++) {
    const next = tickFocus(state, tick(T0 + i * 1000, change(i)));
    state = next.state;
    minutes += next.minutes;
  }
  return { state, minutes };
}

describe('đồng hồ tập trung', () => {
  it('đủ giờ thì báo và ghi đúng số phút', () => {
    const almost = run(startFocus(15), 15 * 60 - 1);
    expect(almost.state.phase).toBe('focus');
    expect(almost.minutes).toBe(14);
    expect(secondsLeft(almost.state, T0)).toBe(1);
    expect(run(startFocus(15), 15 * 60)).toEqual({ state: { phase: 'done', minutes: 15 }, minutes: 15 });
  });

  it('tạm dừng hoặc rời trang thì không đếm', () => {
    const paused: FocusState = { phase: 'focus', minutes: 25, spentMs: 5000, running: false, idle: false };
    expect(run(paused, 300)).toEqual({ state: paused, minutes: 0 });
    const started = startFocus(25);
    expect(run(started, 300, () => ({ hidden: true }))).toEqual({ state: started, minutes: 0 });
  });

  it('lâu không thao tác thì chờ, học tiếp thì chạy lại, đang xem video thì vẫn đếm', () => {
    const away = run(startFocus(25), IDLE_MS / 1000 + 120, () => ({ lastInput: T0 }));
    expect(away.state).toMatchObject({ phase: 'focus', idle: true, spentMs: IDLE_MS });
    const back = tickFocus(away.state, tick(T0 + IDLE_MS + 200_000));
    expect(back.state).toMatchObject({ idle: false, spentMs: IDLE_MS + 1000 });
    const video = run(startFocus(25), IDLE_MS / 1000 + 120, () => ({ lastInput: T0, watching: true }));
    expect(video.state).toMatchObject({ idle: false, spentMs: IDLE_MS + 120_000 });
  });

  it('máy ngủ rồi mở lại thì quãng ngủ không tính là giờ học', () => {
    const { state, minutes } = tickFocus(startFocus(25), tick(T0, { elapsedMs: 3_600_000 }));
    expect(state).toMatchObject({ phase: 'focus', spentMs: 5000 });
    expect(minutes).toBe(0);
    // Đồng hồ máy bị chỉnh lùi cũng không làm mất giờ đã học
    expect(tickFocus(state, tick(T0, { elapsedMs: -9000 })).state).toMatchObject({ spentMs: 5000 });
  });

  it('giờ nghỉ tính theo đồng hồ thật, kể cả lúc trang bị ẩn', () => {
    const rest = startRest(25, T0);
    expect(secondsLeft(rest, T0)).toBe(REST_MINUTES * 60);
    const middle = tickFocus(rest, tick(T0 + 60_000, { hidden: true })).state;
    expect(middle).toEqual(rest);
    // Bản mới thì màn hình mới vẽ lại số giây
    expect(middle).not.toBe(rest);
    expect(secondsLeft(middle, T0 + 60_000)).toBe((REST_MINUTES - 1) * 60);
    expect(tickFocus(rest, tick(T0 + REST_MINUTES * 60_000)).state).toEqual({ phase: 'rested', minutes: 25 });
  });

  it('chưa bấm giờ hoặc đã xong thì không có gì để đếm', () => {
    for (const state of [{ phase: 'off' }, { phase: 'done', minutes: 15 }, { phase: 'rested', minutes: 15 }] as FocusState[]) {
      expect(tickFocus(state, tick(T0))).toEqual({ state, minutes: 0 });
      expect(secondsLeft(state, T0)).toBe(0);
    }
  });

  it('viết số phút, số giây', () => {
    expect([0, 9, 60, 605, 2700].map(clockText)).toEqual(['0:00', '0:09', '1:00', '10:05', '45:00']);
  });

  it('đang chơi hoặc đang thi thì thông báo phải chờ', () => {
    expect(['/games/race', '/practice/exam'].every(isBusyRoute)).toBe(true);
    expect(['/', '/games', '/practice', '/lesson/unit-1-node-1', '/practice/project'].some(isBusyRoute)).toBe(false);
  });
});
