import React, { useMemo } from 'react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import type { LearningProgress } from '../../lib/engine/learningState.ts';
import { compareWeeks, dayLookup, skillViews, weakestSkill } from '../../lib/engine/stats.ts';
import { KIND_LABEL } from '../../lib/kindLabels.ts';
import { customKindOf } from '../../lib/practice/sets.ts';
import type { Exercise } from '../../types/curriculum.ts';
import { PANEL } from '../games/GameFrame.tsx';
import { SkillBars, type SkillRow } from './SkillBars.tsx';
import { StudyCalendar } from './StudyCalendar.tsx';

const KIND_IDS = Object.keys(KIND_LABEL) as Array<Exercise['type']>;

const WeekTile: React.FC<{ label: string; value: number; before: number; note?: string }> = ({
  label,
  value,
  before,
  note,
}) => {
  const change = value - before;
  return (
    <div className={`p-4 ${PANEL}`}>
      <dt className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</dt>
      <dd className="mt-1">
        <span className="text-3xl font-black">{value}</span>
        {note && <span className="ml-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">{note}</span>}
        <span
          className={`mt-0.5 block text-xs font-bold ${
            change > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {change === 0 ? 'Bằng tuần trước' : `${change > 0 ? `▲ hơn ${change}` : `▼ ít hơn ${-change}`} so với tuần trước`}
        </span>
      </dd>
    </div>
  );
};

/** Các mục đã có số liệu, viết sẵn tên để hiện thành thanh hoặc in ra bảng */
export function skillRows(activity: LearningProgress['activity'], withLinks: boolean): { units: SkillRow[]; kinds: SkillRow[] } {
  const units = skillViews(activity, CURRICULUM_UNITS.map((unit) => unit.id)).map((view) => {
    const unit = CURRICULUM_UNITS.find((u) => u.id === view.key)!;
    return {
      ...view,
      label: `Unit ${unit.number}: ${unit.title}`,
      ...(withLinks ? { to: `/practice/custom?unit=${unit.id}` } : {}),
    };
  });
  const kinds = skillViews(activity, KIND_IDS.map((kind) => `kind:${kind}`))
    .map((view) => {
      const type = view.key.slice(5) as Exercise['type'];
      return {
        ...view,
        label: KIND_LABEL[type],
        ...(withLinks ? { to: `/practice/custom?kind=${customKindOf(type)}` } : {}),
      };
    })
    .sort((a, b) => b.pct - a.pct);
  return { units, kinds };
}

/** Tuần này, lịch học và mức làm đúng của một học sinh. Trang Tiến bộ và trang giáo viên dùng chung. */
export const ProgressOverview: React.FC<{
  progress: LearningProgress;
  today: string;
  /** Bấm vào một Unit hay một dạng câu thì sang luyện đúng mục đó, chỉ dành cho chính học sinh */
  withLinks: boolean;
}> = ({ progress, today, withLinks }) => {
  const { activity, completedNodes } = progress;
  const lookup = useMemo(() => dayLookup(activity, completedNodes), [activity, completedNodes]);
  const { now, before } = compareWeeks(lookup, today);
  const answered = now.right + now.wrong;
  const { units, kinds } = skillRows(activity, withLinks);
  const weakest = weakestSkill(units);
  const weakestRow = units.find((row) => row.key === weakest?.key);

  return (
    <>
      <section className="space-y-3">
        <h2 className="text-lg font-black">Tuần này</h2>
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <WeekTile label="Ngày có học" value={now.activeDays} before={before.activeDays} />
          <WeekTile label="Chặng học xong" value={now.nodes} before={before.nodes} />
          <WeekTile
            label="Câu trả lời đúng"
            value={now.right}
            before={before.right}
            note={answered > 0 ? `/ ${answered} câu` : undefined}
          />
          <WeekTile label="Bài code làm đạt" value={now.code} before={before.code} />
        </dl>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {now.focus > 0 && `Có bấm giờ tập trung: ${now.focus} phút. `}
          Tuần trước chỉ tính tới cùng thứ với hôm nay.
        </p>
      </section>

      <StudyCalendar lookup={lookup} today={today} />

      <section className={`p-5 sm:p-6 space-y-4 ${PANEL}`}>
        <div className="space-y-1">
          <h2 className="text-lg font-black">Đang vững tới đâu</h2>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {units.length === 0
              ? 'Chưa có số liệu. Trả lời vài câu ở bài học, Kho bài hay trò chơi là có ngay.'
              : 'Tỉ lệ làm đúng, câu làm gần đây được tính nặng hơn.'}
            {weakestRow && (
              <>
                {' '}
                Nên ôn trước: <strong className="font-black text-slate-900 dark:text-white">{weakestRow.label}</strong>.
              </>
            )}
          </p>
        </div>
        {units.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-1">
              <h3 className="px-2 text-sm font-black text-slate-600 dark:text-slate-300">Theo Unit</h3>
              <SkillBars rows={units} />
            </div>
            <div className="space-y-1">
              <h3 className="px-2 text-sm font-black text-slate-600 dark:text-slate-300">Theo dạng câu</h3>
              <SkillBars rows={kinds} />
            </div>
          </div>
        )}
      </section>
    </>
  );
};
