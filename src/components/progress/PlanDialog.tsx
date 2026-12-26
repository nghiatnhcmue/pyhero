import React, { useState } from 'react';
import { CURRICULUM_PARTS, CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { GOAL_XP_CHOICES } from '../../lib/engine/activity.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { addDays } from '../../lib/engine/stats.ts';
import { nodesLeft, paceFor, savePlan } from '../../lib/engine/today.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const GOAL_NAMES: Record<number, string> = { 20: 'Nhẹ nhàng', 50: 'Vừa sức', 100: 'Chăm chỉ', 150: 'Hết mình' };
const QUICK_DATES = [
  { label: '2 tuần', days: 14 },
  { label: '1 tháng', days: 30 },
  { label: '3 tháng', days: 90 },
];
const FIELD =
  'mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold';

/** Đặt mục tiêu XP mỗi ngày và đích muốn học tới */
export const PlanDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { state, changeActivity } = useAppStore();
  const today = toDateStr(new Date());
  const { plan } = state.activity;
  const [goalXp, setGoalXp] = useState(plan.goalXp);
  const [untilUnit, setUntilUnit] = useState(plan.untilUnit);
  const [by, setBy] = useState(plan.by > today ? plan.by : addDays(today, 30));

  const left = nodesLeft(untilUnit, state).length;
  const pace = paceFor(left, by, today);
  const badDate = untilUnit > 0 && !(by >= today);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (badDate) return;
    changeActivity((activity, date) => ({
      activity: savePlan(activity, { goalXp, untilUnit, by }, state, {
        today: date,
        iso: new Date().toISOString(),
      }),
      xp: 0,
    }));
    onClose();
  };

  return (
    <Dialog label="Kế hoạch học" placement="sheet" className="max-w-lg p-5 sm:p-6" onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        <DialogHeader title="Kế hoạch học" onClose={onClose} />

        <fieldset className="space-y-2">
          <legend className="text-sm font-black">Mỗi ngày muốn được bao nhiêu XP?</legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {GOAL_XP_CHOICES.map((xp) => (
              <button
                key={xp}
                type="button"
                aria-pressed={goalXp === xp}
                onClick={() => setGoalXp(xp)}
                className={`rounded-xl border-2 px-3 py-2 text-left cursor-pointer ${
                  goalXp === xp
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/60'
                    : 'border-slate-200 dark:border-slate-700 hover:border-sky-400'
                }`}
              >
                <span className="block text-sm font-black">{xp} XP</span>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{GOAL_NAMES[xp]}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block text-sm font-black">
          Muốn học xong tới đâu?
          <select value={untilUnit} onChange={(e) => setUntilUnit(Number(e.target.value))} className={FIELD}>
            <option value={0}>Chưa đặt đích, học tới đâu hay tới đó</option>
            {CURRICULUM_PARTS.map((part, i) => {
              const end = CURRICULUM_PARTS[i + 1]?.firstUnit ?? CURRICULUM_UNITS.length + 1;
              return (
                <optgroup key={part.firstUnit} label={`Phần ${i + 1}: ${part.title}`}>
                  {CURRICULUM_UNITS.slice(part.firstUnit - 1, end - 1).map((unit) => (
                    <option key={unit.id} value={unit.number}>
                      Hết Unit {unit.number}: {unit.title}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>

        {untilUnit > 0 && (
          <div className="space-y-2">
            <label className="block text-sm font-black">
              Xong trước ngày
              <input type="date" required min={today} value={by} onChange={(e) => setBy(e.target.value)} className={FIELD} />
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_DATES.map(({ label, days }) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setBy(addDays(today, days))}
                  className="rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-extrabold cursor-pointer hover:border-sky-400"
                >
                  {label} nữa
                </button>
              ))}
            </div>
            <p role="status" className="rounded-xl bg-sky-50 dark:bg-sky-950/50 px-3.5 py-2.5 text-sm font-semibold">
              {badDate
                ? 'Hãy chọn một ngày từ hôm nay trở đi.'
                : left === 0
                  ? 'Bạn đã học xong hết phần này rồi. Chọn đích xa hơn nhé.'
                  : `Còn ${left} chặng trong ${pace.daysLeft} ngày, khoảng ${
                      pace.perDay > 1 ? `${pace.perDay} chặng mỗi ngày` : `${pace.perWeek} chặng mỗi tuần`
                    }.`}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2.5">
          <DuoButton type="button" variant="outline" onClick={onClose}>
            Hủy
          </DuoButton>
          <DuoButton type="submit" variant="green" disabled={badDate}>
            Lưu kế hoạch
          </DuoButton>
        </div>
      </form>
    </Dialog>
  );
};
