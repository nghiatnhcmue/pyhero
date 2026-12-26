import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import { toDateStr } from '../../lib/engine/progress.ts';
import { planView, todayTasks, type TodayTask } from '../../lib/engine/today.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { DAILY_SIZE } from '../../lib/practice/sets.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { PANEL } from '../games/GameFrame.tsx';
import { Cards3DIcon, Custom3DIcon, Daily3DIcon, Project3DIcon } from '../icons/GameIcons.tsx';
import { NavClassroom3DIcon, NodeBoltReview3DIcon, NodeStar3DIcon } from '../icons/PyHeroIcons.tsx';
import { PlanDialog } from './PlanDialog.tsx';
import { PlanLine } from './PlanLine.tsx';

const LOOK: Record<TodayTask['id'], { Icon: React.FC<{ size?: number }>; tile: string }> = {
  answer: { Icon: NavClassroom3DIcon, tile: 'from-sky-400 to-blue-600' },
  review: { Icon: NodeBoltReview3DIcon, tile: 'from-amber-400 to-orange-500' },
  lesson: { Icon: NodeStar3DIcon, tile: 'from-[#65E00A] to-[#46A302]' },
  cards: { Icon: Cards3DIcon, tile: practiceInfo('cards').tile },
  daily: { Icon: Daily3DIcon, tile: practiceInfo('daily').tile },
  project: { Icon: Project3DIcon, tile: practiceInfo('project').tile },
  weak: { Icon: Custom3DIcon, tile: practiceInfo('custom').tile },
};

/** Vài việc nên làm trong hôm nay, xong việc nào đánh dấu việc đó */
export const TodayCard: React.FC = () => {
  const navigate = useNavigate();
  const { state, allUnlockedUnitIds } = useAppStore();
  const [planning, setPlanning] = useState(false);
  const today = toDateStr(new Date());
  const tasks = todayTasks(
    { ...state, unlockedUnitIds: allUnlockedUnitIds, dailySize: DAILY_SIZE, newAnswers: state.studentSession?.newAnswers },
    today,
  );
  const done = tasks.filter((t) => t.done).length;
  const { plan } = state.activity;
  const view = planView(plan, state, today);

  return (
    <section className={`@container p-4 sm:p-5 space-y-3 ${PANEL}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">
          Hôm nay học gì
          <span className="ml-2 text-sm font-bold text-slate-500 dark:text-slate-400">
            {done === tasks.length ? 'xong hết rồi!' : `xong ${done}/${tasks.length}`}
          </span>
        </h2>
        <button
          type="button"
          onClick={() => setPlanning(true)}
          className="shrink-0 py-2 -my-2 text-xs font-extrabold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
        >
          {view ? 'Đổi kế hoạch' : 'Đặt kế hoạch'}
        </button>
      </div>
      {view && <PlanLine plan={plan} view={view} />}
      <ul className="grid grid-cols-1 @xl:grid-cols-2 gap-2.5">
        {tasks.map((task) => {
          const { Icon, tile } = LOOK[task.id];
          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => navigate(task.to)}
                className="flex h-full w-full items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-2.5 text-left cursor-pointer hover:border-sky-400"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tile} ${task.done ? 'opacity-50' : ''}`}
                >
                  <Icon size={28} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-black">{task.title}</span>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{task.note}</span>
                </span>
                {task.done ? (
                  <Check aria-label="Đã xong" className="h-5 w-5 shrink-0 stroke-[3.4] text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {planning && <PlanDialog onClose={() => setPlanning(false)} />}
    </section>
  );
};
