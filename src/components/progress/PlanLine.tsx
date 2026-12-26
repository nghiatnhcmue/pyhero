import React from 'react';
import { formatDueDate } from '../../lib/dates.ts';
import type { StudyPlan } from '../../lib/engine/activity.ts';
import type { PlanView } from '../../lib/engine/today.ts';

/** Kế hoạch đang tới đâu, viết thành một hai câu */
export const PlanLine: React.FC<{ plan: StudyPlan; view: PlanView; className?: string }> = ({
  plan,
  view,
  className = '',
}) => {
  const target = `Unit ${plan.untilUnit}`;
  const pace = view.perDay > 1 ? `${view.perDay} chặng mỗi ngày` : `${view.perWeek} chặng mỗi tuần`;
  return (
    <p className={`text-sm font-semibold text-slate-600 dark:text-slate-300 ${className}`}>
      {view.status === 'done' && `Bạn đã học xong tới hết ${target}, đúng như kế hoạch. Đặt đích mới nhé!`}
      {view.status === 'overdue' &&
        `Đã qua ngày ${formatDueDate(plan.by)} mà còn ${view.left} chặng tới hết ${target}. Hãy dời ngày rồi học tiếp.`}
      {(view.status === 'on_track' || view.status === 'behind') && (
        <>
          Còn <strong className="font-black text-slate-900 dark:text-white">{view.left} chặng</strong> tới hết {target},{' '}
          {view.daysLeft === 1 ? 'hôm nay là ngày cuối' : `còn ${view.daysLeft} ngày`}. Cần khoảng {pace}.{' '}
          {view.status === 'behind' ? `Đang chậm ${view.behind} chặng so với kế hoạch.` : 'Đang đúng tiến độ.'}
        </>
      )}
    </p>
  );
};
