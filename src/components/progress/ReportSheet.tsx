import React from 'react';
import { createPortal } from 'react-dom';
import { TOTAL_NODES_COUNT } from '../../data/curriculum/index.ts';
import { BOSS_NODE_IDS } from '../../data/curriculum/unitIds.ts';
import { PROJECT_LIST } from '../../data/projects/list.ts';
import { formatDueDate } from '../../lib/dates.ts';
import { TIER_NAMES, badgeCounts, badgeViews } from '../../lib/engine/badges.ts';
import { getHeroRank } from '../../lib/engine/grader.ts';
import type { LearningProgress } from '../../lib/engine/learningState.ts';
import { isMastered } from '../../lib/engine/progress.ts';
import { calendarWeeks, dayLookup } from '../../lib/engine/stats.ts';
import { formatPoints } from '../../lib/practice/exam.ts';
import { COURSE_PARTS, partResult } from '../../lib/practice/parts.ts';
import { classLabel } from '../../lib/text.ts';
import { weakConcepts } from '../../lib/weakConcepts.ts';
import { skillRows } from './ProgressOverview.tsx';
import { levelText } from './SkillBars.tsx';
import { WeekTable } from './StudyCalendar.tsx';

const REPORT_WEEKS = 6;
const HEADING = 'mt-5 mb-1.5 border-b border-black pb-1 text-sm font-black';

interface ReportSheetProps {
  progress: LearningProgress;
  student: { displayName: string; username: string };
  className: string;
  streak: number;
  today: string;
}

/** Tờ báo cáo một trang giấy. Trên màn hình thì ẩn, chỉ hiện khi in (xem .print-sheet trong index.css). */
export const ReportSheet: React.FC<ReportSheetProps> = ({ progress, student, className, streak, today }) => {
  const counts = badgeCounts(progress);
  const badges = badgeViews(progress).filter((b) => b.tier > 0);
  const { units } = skillRows(progress.activity, false);
  const weeks = calendarWeeks(dayLookup(progress.activity, progress.completedNodes), today, REPORT_WEEKS);
  const open = Object.values(progress.mistakes).filter((m) => !isMastered(m));
  const weak = weakConcepts(open, 5);
  const projects = PROJECT_LIST.filter((p) => (progress.activity.projects[p.id]?.best ?? 0) >= p.steps);
  const reviews = COURSE_PARTS.flatMap((part) => {
    const result = partResult(progress.activity, part);
    return result ? [`${part.title} ${formatPoints(result.points)} điểm (${formatDueDate(result.date)})`] : [];
  });
  const facts = [
    ['Tổng điểm kinh nghiệm', `${progress.xp} XP (${getHeroRank(progress.xp).title})`],
    ['Chặng đã học xong', `${counts.nodes}/${TOTAL_NODES_COUNT}`],
    ['Ải Boss đã vượt', `${counts.boss}/${BOSS_NODE_IDS.size}`],
    ['Bài viết code làm đạt', String(counts.code)],
    ['Đang học liền', `${streak} ngày`],
    ['Câu sai còn phải ôn', String(open.length)],
  ];

  return createPortal(
    <article className="print-sheet bg-white text-xs text-black">
      <header className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-xl font-black">Báo cáo học tập Python</h1>
          <p className="mt-1 text-sm">
            Học sinh: <strong>{student.displayName}</strong> ({student.username})
          </p>
          <p className="text-sm">{classLabel(className)}</p>
        </div>
        <p className="text-right text-sm">
          PyHero
          <br />
          Tính tới ngày {formatDueDate(today)}
        </p>
      </header>

      <dl className="mt-4 grid grid-cols-3 gap-x-6 gap-y-2">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="text-sm font-black">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className={HEADING}>{REPORT_WEEKS} tuần gần nhất</h2>
      <WeekTable weeks={weeks} />

      <h2 className={HEADING}>Mức làm đúng theo Unit</h2>
      {units.length === 0 ? (
        <p>Chưa có số liệu.</p>
      ) : (
        <table className="w-full text-left tabular-nums">
          <thead>
            <tr className="[&>th]:py-1 [&>th]:pr-3">
              <th scope="col">Unit</th>
              <th scope="col">Số câu đã trả lời</th>
              <th scope="col">Tỉ lệ đúng gần đây</th>
              <th scope="col">Nhận xét</th>
            </tr>
          </thead>
          <tbody>
            {units.map((row) => (
              <tr key={row.key} className="border-t border-slate-300 [&>td]:py-1 [&>td]:pr-3">
                <td>{row.label}</td>
                <td>{row.count}</td>
                <td>{row.pct}%</td>
                <td>{levelText(row.level)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {weak.length > 0 && (
        <p className="mt-3">
          <strong>Hay sai nhất:</strong> {weak.join(', ')}.
        </p>
      )}
      {reviews.length > 0 && (
        <p className="mt-2">
          <strong>Đề tổng ôn, điểm cao nhất:</strong> {reviews.join(', ')}.
        </p>
      )}
      {projects.length > 0 && (
        <p className="mt-2">
          <strong>Dự án đã làm xong:</strong> {projects.map((p) => p.title).join(', ')}.
        </p>
      )}
      {badges.length > 0 && (
        <p className="mt-2">
          <strong>Huy hiệu:</strong> {badges.map((b) => `${b.info.title} (${TIER_NAMES[b.tier - 1]})`).join(', ')}.
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-10 break-inside-avoid">
        {['Nhận xét của thầy cô', 'Ý kiến của gia đình'].map((title) => (
          <div key={title}>
            <p className="font-black">{title}</p>
            {[1, 2, 3].map((line) => (
              <div key={line} className="h-7 border-b border-dotted border-slate-500" />
            ))}
          </div>
        ))}
      </div>
    </article>,
    document.body,
  );
};
