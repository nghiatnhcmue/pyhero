import React from 'react';
import {
  BoltGem3DIcon,
  Flame3DIcon,
  QuestTarget3DIcon,
  TrophyPodium3DIcon,
} from '../icons/PyHeroIcons.tsx';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import type { Exercise } from '../../types/curriculum.ts';
import { WrongQuestions } from './WrongQuestions.tsx';

export interface LessonSummaryData {
  title: string;
  badge: string;
  failed: boolean;
  earnedXp: number;
  /** Nhãn và giá trị của ô giữa, ví dụ "CHÍNH XÁC" và "90%" */
  scoreLabel: string;
  score: string;
  solution: { code: string; explanationVi: string } | null;
  /** Các câu hỏi nhanh trả lời sai ở lần đầu */
  wrong: Exercise[];
}

interface LessonSummaryProps extends LessonSummaryData {
  streak: number;
  /** Chặng nên học tiếp, chỉ có khi vừa xong một chặng */
  next: { title: string; onOpen: () => void } | null;
  /** Trang quay về */
  backTo: string;
  backLabel: string;
  onBack: () => void;
}

const Stat: React.FC<{ icon: React.ReactNode; label: string; value: string; colorClass: string }> = ({
  icon,
  label,
  value,
  colorClass,
}) => (
  <div className={`rounded-2xl border-2 p-2.5 sm:p-3 space-y-1 ${colorClass}`}>
    <div className="flex justify-center">{icon}</div>
    <div className="text-2xs font-black">{label}</div>
    <div className="text-xl font-black">{value}</div>
  </div>
);

export const LessonSummary: React.FC<LessonSummaryProps> = ({
  title,
  badge,
  failed,
  earnedXp,
  scoreLabel,
  score,
  solution,
  wrong,
  streak,
  next,
  backTo,
  backLabel,
  onBack,
}) => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-5 p-4 py-10 bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
    <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 sm:p-8 text-center space-y-5 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#090F1A] animate-pop">
      <BibiMascot mood={failed ? 'encouraging' : 'cheering'} size={124} className="justify-center" />
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3.5 py-1 text-xs font-black text-amber-800 dark:text-amber-300 mb-2">
          <TrophyPodium3DIcon size={18} place={1} />
          <span>{badge}</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h1>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <Stat
          icon={<BoltGem3DIcon size={22} />}
          label="XP NHẬN"
          value={`+${earnedXp}`}
          colorClass="bg-sky-50 border-sky-200 text-sky-700 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200"
        />
        <Stat
          icon={<QuestTarget3DIcon size={22} />}
          label={scoreLabel}
          value={score}
          colorClass="bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
        />
        <Stat
          icon={<Flame3DIcon size={22} active />}
          label="STREAK"
          value={String(streak)}
          colorClass="bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
        />
      </div>

      {solution && (
        <div className="text-left space-y-3">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{solution.explanationVi}</p>
          <details className="rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 p-3">
            <summary className="text-sm font-black text-purple-800 dark:text-purple-200 cursor-pointer">
              So sánh với lời giải tham khảo
            </summary>
            <MacCodeWindow filename="loi_giai.py" code={solution.code} className="mt-3" />
          </details>
        </div>
      )}

      <div className="space-y-3">
        {next && (
          <DuoButton variant="green" size="lg" fullWidth onClick={next.onOpen}>
            <span className="min-w-0">
              <span className="block text-xs">HỌC TIẾP</span>
              {next.title}
            </span>
          </DuoButton>
        )}
        {wrong.length > 0 && (
          <DuoButton
            variant="outline"
            fullWidth
            onClick={() => {
              document.getElementById('wrong')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Xem lại {wrong.length} câu vừa sai
          </DuoButton>
        )}
        <DuoButton variant={next ? 'outline' : 'green'} size={next ? 'md' : 'lg'} fullWidth onClick={onBack}>
          {backLabel}
        </DuoButton>
      </div>
    </div>

    {wrong.length > 0 && <WrongQuestions exercises={wrong} backTo={backTo} />}
  </div>
);
