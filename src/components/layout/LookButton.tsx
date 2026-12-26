import React, { useState } from 'react';
import { TEXT_SIZES, type TextSize } from '../../lib/deviceStorage.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Moon3DIcon, Sound3DIcon, Sun3DIcon } from '../icons/PyHeroIcons.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';

const SIZE_NAMES: Record<TextSize, string> = { normal: 'Vừa', large: 'To', huge: 'Rất to' };

const Choices: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-2">
    <p className="text-sm font-black">{label}</p>
    <div role="radiogroup" aria-label={label} className="flex gap-2.5">
      {children}
    </div>
  </div>
);

const Choice: React.FC<{ on: boolean; onPick: () => void; label: string; children: React.ReactNode }> = ({
  on,
  onPick,
  label,
  children,
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={on}
    onClick={onPick}
    className={`flex min-w-0 flex-1 flex-col items-center justify-between gap-1.5 rounded-2xl border-2 px-2 py-3 text-xs font-black cursor-pointer ${
      on
        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50'
        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] text-slate-600 dark:text-slate-300'
    }`}
  >
    <span className="flex h-8 items-center">{children}</span>
    {label}
  </button>
);

/** Cỡ chữ, sáng tối, âm thanh */
export const LookDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, setTheme, toggleSound, setTextSize } = useAppStore();
  const { theme, soundEnabled, textSize } = state;
  return (
    <Dialog label="Cỡ chữ và giao diện" placement="sheet" onClose={onClose} className="max-w-sm p-5 sm:p-6 space-y-5">
      <DialogHeader title="Cỡ chữ và giao diện" onClose={onClose} />
      <Choices label="Cỡ chữ">
        {(Object.keys(TEXT_SIZES) as TextSize[]).map((size) => (
          <Choice key={size} on={textSize === size} onPick={() => setTextSize(size)} label={SIZE_NAMES[size]}>
            <span aria-hidden="true" className="font-black" style={{ fontSize: `calc(${TEXT_SIZES[size]} * 1.7)` }}>
              Aa
            </span>
          </Choice>
        ))}
      </Choices>
      <Choices label="Nền">
        <Choice on={theme === 'light'} onPick={() => setTheme('light')} label="Sáng">
          <Sun3DIcon size={26} />
        </Choice>
        <Choice on={theme === 'dark'} onPick={() => setTheme('dark')} label="Tối">
          <Moon3DIcon size={26} />
        </Choice>
      </Choices>
      <Choices label="Âm thanh">
        <Choice on={soundEnabled} onPick={() => !soundEnabled && toggleSound()} label="Bật">
          <Sound3DIcon size={26} />
        </Choice>
        <Choice on={!soundEnabled} onPick={() => soundEnabled && toggleSound()} label="Tắt">
          <Sound3DIcon size={26} muted />
        </Choice>
      </Choices>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Cỡ chữ chỉ đổi trên máy này. Nền và âm thanh đi theo tài khoản của bạn.
      </p>
    </Dialog>
  );
};

/** Nút "Aa" ở thanh đầu trang */
export const LookButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Cỡ chữ, sáng tối, âm thanh"
        title="Cỡ chữ, sáng tối, âm thanh"
        className={`rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-[6px] sm:p-2 text-xs leading-4 font-black text-slate-700 dark:text-slate-200 shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:bg-slate-50 dark:hover:bg-slate-800 active:translate-y-[1px] cursor-pointer ${className}`}
      >
        Aa
      </button>
      {open && <LookDialog onClose={() => setOpen(false)} />}
    </>
  );
};
