import React from 'react';
import { ArrowRight, Check, TriangleAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { SkillLevel, SkillView } from '../../lib/engine/stats.ts';

const LEVEL_TEXT: Record<SkillLevel, string> = {
  new: 'Mới làm vài câu',
  weak: 'Cần luyện thêm',
  fair: 'Khá',
  strong: 'Vững',
};

export const levelText = (level: SkillLevel): string => LEVEL_TEXT[level];

const LevelTag: React.FC<{ level: SkillLevel }> = ({ level }) => (
  <span className="inline-flex items-center gap-1">
    {level === 'weak' && <TriangleAlert className="h-3.5 w-3.5 text-amber-700 dark:text-amber-400" />}
    {level === 'strong' && <Check className="h-3.5 w-3.5 stroke-[3] text-emerald-700 dark:text-emerald-400" />}
    {LEVEL_TEXT[level]}
  </span>
);

export interface SkillRow extends SkillView {
  label: string;
  /** Đường dẫn tới bài luyện của mục này */
  to?: string;
}

/** Mỗi dòng một mục: tên, thanh phần trăm câu đúng và lời nhận xét */
export const SkillBars: React.FC<{ rows: readonly SkillRow[] }> = ({ rows }) => {
  const navigate = useNavigate();
  return (
    <ul className="space-y-1">
      {rows.map((row) => {
        const body = (
          <>
            <span className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 text-sm font-bold">{row.label}</span>
              <span className="shrink-0 text-sm font-black tabular-nums">{row.pct}%</span>
            </span>
            <span className="my-1.5 block h-2 rounded-full bg-sky-100 dark:bg-[#12344d] overflow-hidden">
              <span className="block h-full rounded-full bg-sky-600 dark:bg-sky-400" style={{ width: `${row.pct}%` }} />
            </span>
            <span className="flex items-center justify-between gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <LevelTag level={row.level} />
              {row.count} câu
            </span>
          </>
        );
        return (
          <li key={row.key}>
            {row.to ? (
              <button
                type="button"
                title="Bấm để luyện thêm"
                onClick={() => navigate(row.to!)}
                className="group flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <span className="min-w-0 flex-1">{body}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-300" />
              </button>
            ) : (
              <div className="px-2 py-2">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
