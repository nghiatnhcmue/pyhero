import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { AssignmentInfo } from '../../lib/apiClient.ts';
import { formatDueDate, isPastDue } from '../../lib/dates.ts';
import {
  assignmentProgress,
  describeAssignment,
  nextUnitId,
  orderAssignments,
  unitLabel,
} from '../../lib/engine/assignments.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

function useDoneChecks() {
  const { state } = useAppStore();
  return {
    isNodeDone: (id: string) => Boolean(state.completedNodes[id]),
    isItemDone: (id: string) => Boolean(state.itemResults[id]?.passed),
  };
}

/** Bài thầy cô giao, bài chưa xong và gần hạn đứng trước */
export function useOrderedAssignments(): AssignmentInfo[] {
  const { state } = useAppStore();
  const { isNodeDone, isItemDone } = useDoneChecks();
  return orderAssignments(state.studentSession?.assignments ?? [], isNodeDone, isItemDone);
}

export const AssignmentCard: React.FC<{ assignment: AssignmentInfo }> = ({ assignment: asg }) => {
  const navigate = useNavigate();
  const { isNodeDone, isItemDone } = useDoneChecks();
  const progress = assignmentProgress(asg, isNodeDone, isItemDone);
  const nextUnit = nextUnitId(asg, isNodeDone);
  const itemsLeft = progress.totalItems - progress.doneItems;
  const late = !progress.finished && Boolean(asg.dueAt) && isPastDue(asg.dueAt!, toDateStr(new Date()));

  return (
    <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-4 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-black text-base text-slate-900 dark:text-white break-words">{asg.title}</h3>
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400">{describeAssignment(asg)}</p>
        </div>
        {progress.finished ? (
          <span className="shrink-0 rounded-xl bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 text-xs font-black text-emerald-700 dark:text-emerald-300">
            Đã xong
          </span>
        ) : (
          <span className="shrink-0 rounded-xl bg-sky-100 dark:bg-sky-950 px-2.5 py-1 text-xs font-black text-sky-700 dark:text-sky-300">
            {progress.pct}%
          </span>
        )}
      </div>

      <div
        role="progressbar"
        aria-label={`Tiến độ bài giao ${asg.title}`}
        aria-valuenow={progress.pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
      >
        <div className="h-full bg-[#58CC02] rounded-full" style={{ width: `${progress.pct}%` }} />
      </div>

      <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
        {[
          progress.totalNodes > 0 ? `Chặng ${progress.doneNodes}/${progress.totalNodes}` : '',
          progress.totalItems > 0 ? `Bài Kho ${progress.doneItems}/${progress.totalItems}` : '',
          progress.totalNodes > 0 ? (asg.requireBoss ? 'Phải vượt Ải Boss' : 'Ải Boss không bắt buộc') : '',
          asg.dueAt ? `Hạn ${formatDueDate(asg.dueAt)}` : '',
        ]
          .filter(Boolean)
          .join(' • ')}
        {late && <span className="text-rose-600 dark:text-rose-400"> • Quá hạn</span>}
      </p>

      <div className="flex flex-wrap gap-2.5">
        {asg.unitIds.length > 0 && (
          <DuoButton
            size="sm"
            variant={nextUnit ? 'blue' : 'outline'}
            onClick={() => navigate(`/#${nextUnit ?? asg.unitIds[0]}`)}
          >
            {nextUnit ? 'Học' : 'Xem lại'} {unitLabel(nextUnit ?? asg.unitIds[0])}
          </DuoButton>
        )}
        {asg.itemIds.length > 0 && (
          <DuoButton
            size="sm"
            variant={itemsLeft > 0 ? 'green' : 'outline'}
            onClick={() => navigate(`/assignment/${asg.id}`)}
          >
            {itemsLeft > 0 ? 'Làm bài Kho' : 'Làm lại bài Kho'}
          </DuoButton>
        )}
      </div>
    </div>
  );
};
