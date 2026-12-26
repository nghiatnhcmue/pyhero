import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { finishDailyChallenge, dailyChallengeStreak, DAILY_CHALLENGE_XP } from '../../lib/engine/activity.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { learnedUnitIds, loadBankPool } from '../../lib/games/questions.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { DAILY_SIZE, dailyChallenge, dailyUnits } from '../../lib/practice/sets.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Daily3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame } from '../../components/games/GameFrame.tsx';
import { GameStart } from '../../components/games/GameStart.tsx';
import { LoadFailed } from '../../components/games/LoadFailed.tsx';
import { LessonPage, type LessonSet } from '../LessonPage.tsx';

const INFO = practiceInfo('daily');
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** Bảy ngày gần nhất, hôm nay ở cuối */
const LastWeek: React.FC<{ daily: Record<string, number>; now: Date }> = ({ daily, now }) => (
  <ol className="grid grid-cols-7 gap-1.5" aria-label="Bảy ngày gần nhất">
    {Array.from({ length: 7 }, (_, i) => {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i);
      const score = daily[toDateStr(day)];
      const done = score !== undefined;
      return (
        <li key={i} className="flex min-w-0 flex-col items-center gap-1.5">
          <span
            className={`h-10 w-full max-w-10 rounded-2xl border-2 flex items-center justify-center text-xs font-black tabular-nums ${
              done
                ? 'border-orange-500 bg-orange-500 text-white'
                : i === 6
                  ? 'border-dashed border-orange-400 text-orange-700 dark:text-orange-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
            }`}
            title={done ? `${score}/${DAILY_SIZE} câu đúng ngay` : undefined}
          >
            {done ? <Check className="h-5 w-5" strokeWidth={3} aria-label={`Đã làm, đúng ngay ${score} câu`} /> : day.getDate()}
          </span>
          <span className="text-2xs font-bold text-slate-500 dark:text-slate-400">
            {i === 6 ? 'Nay' : WEEKDAYS[day.getDay()]}
          </span>
        </li>
      );
    })}
  </ol>
);

export const DailyPage: React.FC = () => {
  const { state, changeActivity } = useAppStore();
  const [set, setSet] = useState<LessonSet | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle');
  const now = new Date();
  const today = toDateStr(now);
  const score = state.activity.daily[today];
  const streak = dailyChallengeStreak(state.activity, today);

  const start = async () => {
    setStatus('loading');
    try {
      const pool = await loadBankPool(dailyUnits(learnedUnitIds(state.completedNodes), today));
      setSet({
        title: `Thử thách ngày ${now.getDate()}/${now.getMonth() + 1}`,
        items: dailyChallenge(pool, state.itemResults, today),
        backTo: '/practice',
        isAssignment: false,
        onFinishAll: (firstTry) => changeActivity((activity) => finishDailyChallenge(activity, today, firstTry)),
      });
    } catch {
      setStatus('failed');
    }
  };

  if (set) return <LessonPage mode="set" set={set} />;

  return (
    <GameFrame title={INFO.title} backTo="/practice">
      <GameStart
        {...INFO}
        icon={<Daily3DIcon size={48} />}
        loading={status === 'loading'}
        showXpNote={false}
        startLabel={score === undefined ? `LÀM NGAY, NHẬN ${DAILY_CHALLENGE_XP} XP` : 'LÀM THÊM MỘT LƯỢT'}
        onStart={() => void start()}
      >
        <LastWeek daily={state.activity.daily} now={now} />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          {score !== undefined && `Hôm nay đã xong, đúng ngay ${score}/${DAILY_SIZE} câu. Mai có bộ câu mới. `}
          {streak > 1 && `Bạn đã làm ${streak} ngày liền.`}
          {score === undefined && streak === 0 && 'Làm mỗi ngày một ít thì nhớ lâu hơn dồn vào cuối tuần.'}
        </p>
        {status === 'failed' && <LoadFailed />}
      </GameStart>
    </GameFrame>
  );
};
