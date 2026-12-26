import React from 'react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import type { UnitScope } from '../../lib/games/hooks.ts';
import { BONUS_XP_PER_DAY, bonusXpLeft } from '../../lib/engine/activity.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { PANEL } from './GameFrame.tsx';

export const ScopeSelect: React.FC<{
  scope: UnitScope;
  learnedCount: number;
  onChange: (scope: UnitScope) => void;
  label?: string;
}> = ({ scope, learnedCount, onChange, label = 'Câu hỏi lấy từ' }) => (
  <label className="block text-left text-xs font-extrabold text-slate-600 dark:text-slate-300">
    {label}
    <select
      value={scope}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
    >
      <option value="learned">{learnedCount > 1 ? `${learnedCount} Unit đã học` : 'Unit đang học'}</option>
      <option value="all">Tất cả {CURRICULUM_UNITS.length} Unit</option>
      {CURRICULUM_UNITS.map((u) => (
        <option key={u.id} value={u.id}>
          Unit {u.number}: {u.title}
        </option>
      ))}
    </select>
  </label>
);

interface GameStartProps {
  title: string;
  tagline: string;
  rules: string[];
  tile: string;
  icon: React.ReactNode;
  /** Ví dụ "Kỷ lục: 240 điểm" */
  best?: string;
  loading?: boolean;
  startLabel?: string;
  onStart: () => void;
  /** Trò không cho XP thì không nhắc hạn mức */
  showXpNote?: boolean;
  children?: React.ReactNode;
}

export const GameStart: React.FC<GameStartProps> = ({
  title,
  tagline,
  rules,
  tile,
  icon,
  best,
  loading = false,
  startLabel = 'BẮT ĐẦU',
  onStart,
  showXpNote = true,
  children,
}) => {
  const { state } = useAppStore();
  const xpLeft = bonusXpLeft(state.activity, toDateStr(new Date()));
  return (
    <div className="flex items-center justify-center py-2 sm:py-8">
      <div className={`max-w-lg w-full p-6 sm:p-8 space-y-5 ${PANEL}`}>
        <div className="flex items-center gap-4">
          <div
            className={`h-18 w-18 shrink-0 rounded-3xl bg-gradient-to-br ${tile} flex items-center justify-center shadow-[0_4px_0_rgba(15,23,42,0.25)]`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h2 className="text-2xl font-black">{title}</h2>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{tagline}</p>
          </div>
        </div>
        <ul className="space-y-2">
          {rules.map((rule) => (
            <li key={rule} className="flex gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              {rule}
            </li>
          ))}
        </ul>
        {children}
        {best && <p className="text-sm font-black text-amber-700 dark:text-amber-300">{best}</p>}
        <DuoButton variant="green" size="lg" fullWidth disabled={loading} onClick={onStart}>
          {loading ? 'Đang lấy câu hỏi…' : startLabel}
        </DuoButton>
        {showXpNote && (
          <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            {xpLeft > 0
              ? `Hôm nay còn nhận được ${xpLeft}/${BONUS_XP_PER_DAY} XP từ trò chơi và luyện tập.`
              : `Hôm nay đã nhận đủ ${BONUS_XP_PER_DAY} XP từ trò chơi và luyện tập.`}
          </p>
        )}
      </div>
    </div>
  );
};
