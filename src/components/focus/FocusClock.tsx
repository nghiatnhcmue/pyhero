import React, { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { isBusyRoute } from '../../lib/busyRoute.ts';
import { addToDay } from '../../lib/engine/activity.ts';
import { tickFocus } from '../../lib/engine/focus.ts';
import { focusTimer, useFocusPhase } from '../../lib/focusTimer.ts';
import { playVictorySound } from '../../lib/sound.ts';
import { useSaveOnLeave } from '../../lib/useSaveOnLeave.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { FocusPanel } from './FocusPanel.tsx';

/** Học được chừng này phút thì ghi vào lịch một lần, để không phải gửi lên máy chủ mỗi phút */
const SAVE_EVERY = 5;
const INPUT_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove', 'scroll'];

/** Phần chạy ngầm của đồng hồ: đếm giờ, ghi số phút vào lịch học và báo khi đủ giờ */
export const FocusClock: React.FC = () => {
  const { state, accountId, changeActivity } = useAppStore();
  const studentId = state.studentSession?.student.id;
  const phase = useFocusPhase();
  const unsaved = useRef(0);
  const latest = useRef({ studentId, sound: state.soundEnabled });
  latest.current = { studentId, sound: state.soundEnabled };

  const save = useCallback(() => {
    const focus = unsaved.current;
    unsaved.current = 0;
    if (focus === 0 || !latest.current.studentId) return;
    changeActivity((activity, today) => ({ activity: addToDay(activity, today, { focus }), xp: 0 }));
  }, [changeActivity]);
  useSaveOnLeave(save);

  const ticking = phase === 'focus' || phase === 'rest';
  useEffect(() => {
    if (!ticking) return;
    let last = performance.now();
    let lastInput = Date.now();
    const onInput = () => {
      lastInput = Date.now();
    };
    for (const type of INPUT_EVENTS) window.addEventListener(type, onInput, { capture: true, passive: true });
    const timer = window.setInterval(() => {
      const at = performance.now();
      const before = focusTimer.get();
      const { state: next, minutes } = tickFocus(before, {
        now: Date.now(),
        elapsedMs: at - last,
        lastInput,
        hidden: document.visibilityState === 'hidden',
        watching: document.querySelector('iframe') !== null,
      });
      last = at;
      unsaved.current += minutes;
      if (next !== before) focusTimer.set(next);
      if (next.phase === 'done' || next.phase === 'rested') playVictorySound(latest.current.sound);
      if (unsaved.current >= SAVE_EVERY || (next.phase === 'focus' && !next.running)) save();
    }, 1000);
    return () => {
      window.clearInterval(timer);
      for (const type of INPUT_EVENTS) window.removeEventListener(type, onInput, { capture: true });
      save();
    };
  }, [ticking, save]);

  // Đổi người dùng thì không đếm tiếp giờ của người trước
  useEffect(() => () => focusTimer.set({ phase: 'off' }), [accountId]);

  return phase === 'done' || phase === 'rested' ? <FocusNotice /> : null;
};

/** Báo đủ giờ mà không chen ngang việc đang làm: con trỏ vẫn ở chỗ cũ */
const FocusNotice: React.FC = () => {
  const { pathname } = useLocation();
  if (isBusyRoute(pathname)) return null;
  return (
    <div className="fixed inset-x-0 top-3 z-[60] flex justify-center px-3 pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto w-full max-w-md rounded-2xl border-2 border-indigo-300 dark:border-indigo-700 bg-white dark:bg-[#131F2E] text-slate-900 dark:text-slate-100 p-4 shadow-xl animate-pop"
      >
        <FocusPanel />
      </div>
    </div>
  );
};
