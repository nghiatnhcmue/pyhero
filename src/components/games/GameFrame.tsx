import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, X } from 'lucide-react';
import { usePageTitle } from '../../lib/usePageTitle.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { FocusChip } from '../focus/FocusChip.tsx';
import { Sound3DIcon } from '../icons/PyHeroIcons.tsx';
import { LookButton } from '../layout/LookButton.tsx';

const TOOL_BUTTON =
  'p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer';

interface GameFrameProps {
  title: string;
  /** Trang quay về khi bấm dấu nhân */
  backTo?: string;
  /** Điểm, thời gian... ở bên phải tiêu đề */
  stats?: React.ReactNode;
  width?: 'narrow' | 'wide';
  children: React.ReactNode;
}

/** Khung toàn màn hình của trò chơi và các bài luyện */
export const GameFrame: React.FC<GameFrameProps> = ({ title, backTo = '/games', stats, width = 'narrow', children }) => {
  const navigate = useNavigate();
  const { state, toggleSound } = useAppStore();
  const maxWidth = width === 'wide' ? 'max-w-6xl' : 'max-w-3xl';

  usePageTitle(title);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#101927]/95 backdrop-blur border-b-2 border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2.5">
        <div className={`${maxWidth} mx-auto flex items-center gap-2 sm:gap-3`}>
          <button
            type="button"
            onClick={() => navigate(backTo)}
            aria-label="Thoát"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-sm sm:text-base font-black">{title}</h1>
          <FocusChip />
          <div className="flex items-center gap-1.5 sm:gap-2">{stats}</div>
          <LookButton className="hidden sm:block" />
          <button
            type="button"
            onClick={toggleSound}
            aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className={TOOL_BUTTON}
          >
            <Sound3DIcon size={18} muted={!state.soundEnabled} />
          </button>
        </div>
      </header>
      <main className={`flex-1 w-full ${maxWidth} mx-auto px-4 py-5 sm:py-6 safe-bottom`}>{children}</main>
    </div>
  );
};

const CHIP_TONES = {
  sky: 'bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-300',
  amber: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300',
  rose: 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300',
  emerald:
    'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300',
};

export const StatChip: React.FC<{
  tone?: keyof typeof CHIP_TONES;
  label: string;
  className?: string;
  children: React.ReactNode;
}> = ({ tone = 'sky', label, className = '', children }) => (
  <span
    title={label}
    aria-label={label}
    className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-2.5 py-1 text-xs sm:text-sm font-black tabular-nums whitespace-nowrap ${CHIP_TONES[tone]} ${className}`}
  >
    {children}
  </span>
);

export const Stars: React.FC<{ count: number; size?: number; className?: string }> = ({ count, size = 18, className = '' }) => (
  <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${count} trên 3 sao`}>
    {[1, 2, 3].map((i) => (
      <Star
        key={i}
        width={size}
        height={size}
        className={
          i <= count ? 'fill-amber-400 text-amber-600' : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
        }
      />
    ))}
  </span>
);

/** Thanh máu, thanh thời gian */
export const MeterBar: React.FC<{ value: number; label: string; color: string; className?: string; smooth?: boolean }> = ({
  value,
  label,
  color,
  className = 'h-4',
  smooth = true,
}) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(value * 100)}
    className={`rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5 shadow-inner ${className}`}
  >
    <div
      className={`h-full rounded-full ${color} ${smooth ? 'transition-[width] duration-300' : ''}`}
      style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
    />
  </div>
);

export const PANEL =
  'rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]';
