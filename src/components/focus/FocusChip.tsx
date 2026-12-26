import React, { useState } from 'react';
import { Pause, Timer } from 'lucide-react';
import { clockText, secondsLeft } from '../../lib/engine/focus.ts';
import { useFocusTimer } from '../../lib/focusTimer.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { FocusPanel } from './FocusPanel.tsx';

export const FocusDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <Dialog label="Đồng hồ tập trung" placement="sheet" className="max-w-sm p-5 sm:p-6 space-y-4" onClose={onClose}>
    <DialogHeader title="Đồng hồ tập trung" onClose={onClose} />
    <FocusPanel onStart={onClose} />
  </Dialog>
);

/** Đồng hồ trên thanh đầu trang. Chưa bấm giờ thì không hiện, trừ nơi có chỗ cho nút mở (withStart). */
export const FocusChip: React.FC<{ withStart?: boolean }> = ({ withStart = false }) => {
  const timer = useFocusTimer();
  const [open, setOpen] = useState(false);
  const counting = timer.phase === 'focus' || timer.phase === 'rest';
  if (!counting && !(withStart && timer.phase === 'off')) return null;
  const left = clockText(secondsLeft(timer, Date.now()));
  const paused = timer.phase === 'focus' && (!timer.running || timer.idle);
  return (
    <>
      {counting ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${timer.phase === 'rest' ? 'Đang nghỉ' : paused ? 'Đồng hồ tập trung đang dừng' : 'Đang tập trung'}, còn ${left}`}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border-2 px-2 sm:px-2.5 py-1 text-xs font-black tabular-nums cursor-pointer ${
            timer.phase === 'rest'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
              : paused
                ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'
                : 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200'
          }`}
        >
          {paused ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Timer className="hidden sm:block h-3.5 w-3.5" />}
          {left}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Đồng hồ tập trung"
          title="Đồng hồ tập trung"
          className="hidden md:block p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[1px] cursor-pointer"
        >
          <Timer className="h-4 w-4" />
        </button>
      )}
      {open && <FocusDialog onClose={() => setOpen(false)} />}
    </>
  );
};
