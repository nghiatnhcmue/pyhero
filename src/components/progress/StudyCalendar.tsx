import React, { useMemo, useState } from 'react';
import { formatDueDate } from '../../lib/dates.ts';
import { calendarWeeks, dayLevel, isActiveDay, rightPct, sumDays, type DayStats } from '../../lib/engine/stats.ts';
import { PANEL } from '../games/GameFrame.tsx';

const WEEKS = 26;
/** Điện thoại chỉ đủ chỗ cho chừng này tuần gần nhất */
const PHONE_WEEKS = 16;
const TABLE_WEEKS = 12;

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEKDAY_NAMES = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];

/** Một màu, càng học nhiều càng đậm; nền tối thì đảo lại, càng nhiều càng sáng */
const LEVEL_COLOR = [
  'bg-slate-100 dark:bg-slate-800/70',
  'bg-[#7cc47f] dark:bg-[#1f6f36]',
  'bg-[#43a04b] dark:bg-[#2f9449]',
  'bg-[#1f7a30] dark:bg-[#4fbb62]',
  'bg-[#0b4f1d] dark:bg-[#93e39a]',
];

/** "85 XP • 12 câu đúng, 3 câu sai • 1 bài code" */
export function describeDay(day: DayStats): string {
  if (!isActiveDay(day)) return 'Không học';
  return [
    `${day.xp} XP`,
    day.nodes > 0 ? `${day.nodes} chặng` : '',
    day.right + day.wrong > 0 ? `${day.right} câu đúng, ${day.wrong} câu sai` : '',
    day.code > 0 ? `${day.code} bài code` : '',
    day.focus > 0 ? `${day.focus} phút bấm giờ` : '',
  ]
    .filter(Boolean)
    .join(' • ');
}

const dayLabel = (day: DayStats, weekday: number): string => `${WEEKDAY_NAMES[weekday]} ${formatDueDate(day.date).slice(0, 5)}`;

const CELL_BASE = 'aspect-square w-full rounded-[4px]';

export const StudyCalendar: React.FC<{ lookup: (date: string) => DayStats; today: string }> = ({ lookup, today }) => {
  const weeks = useMemo(() => calendarWeeks(lookup, today, WEEKS), [lookup, today]);
  const thisWeekday = weeks[WEEKS - 1].filter(Boolean).length - 1;
  const [picked, setPicked] = useState({ week: WEEKS - 1, day: thisWeekday });
  const shown = weeks[picked.week]?.[picked.day];
  const activeDays = sumDays(weeks.flat()).activeDays;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = picked.week * 7 + picked.day + step;
    if (next < 0 || next > (WEEKS - 1) * 7 + thisWeekday) return;
    setPicked({ week: Math.floor(next / 7), day: next % 7 });
  };

  return (
    <section className={`p-5 sm:p-6 space-y-4 ${PANEL}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-black">Lịch học</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {activeDays} ngày có học trong nửa năm gần đây
        </p>
      </div>

      <div className="max-w-2xl space-y-3">
        <div
          role="group"
          tabIndex={0}
          aria-label="Lịch học theo ngày, bấm phím mũi tên để xem từng ngày"
          onKeyDown={onKeyDown}
          className="grid grid-flow-col gap-[3px] rounded-lg grid-cols-[1.6rem_repeat(16,minmax(0,1fr))] sm:grid-cols-[1.6rem_repeat(26,minmax(0,1fr))]"
          style={{ gridTemplateRows: 'auto repeat(7, auto)' }}
        >
          <span />
          {WEEKDAYS.map((name, d) => (
            <span
              key={name}
              className="self-center text-2xs leading-none font-bold text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            >
              {d % 2 === 0 ? name : ''}
            </span>
          ))}
          {weeks.map((week, w) => {
            const month = week[0]!.date.slice(5, 7);
            const newMonth = w === 0 || weeks[w - 1][0]!.date.slice(5, 7) !== month;
            const hidden = w < WEEKS - PHONE_WEEKS ? 'hidden sm:block' : '';
            return (
              <React.Fragment key={week[0]!.date}>
                <span
                  className={`h-3.5 overflow-visible whitespace-nowrap text-2xs leading-none font-bold text-slate-500 dark:text-slate-400 ${hidden}`}
                  aria-hidden="true"
                >
                  {newMonth && w < WEEKS - 1 ? `Th${Number(month)}` : ''}
                </span>
                {week.map((day, d) =>
                  day ? (
                    <span
                      key={d}
                      title={`${dayLabel(day, d)}: ${describeDay(day)}`}
                      onPointerEnter={() => setPicked({ week: w, day: d })}
                      onClick={() => setPicked({ week: w, day: d })}
                      className={`${CELL_BASE} ${LEVEL_COLOR[dayLevel(day)]} ${hidden} ${
                        picked.week === w && picked.day === d
                          ? 'outline-2 outline-offset-1 outline-slate-700 dark:outline-slate-200'
                          : ''
                      }`}
                    />
                  ) : (
                    <span key={d} className={`${CELL_BASE} ${hidden}`} />
                  ),
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p aria-live="polite" className="min-h-10 flex-1 basis-56 text-sm font-semibold text-slate-600 dark:text-slate-300">
            {shown && (
              <>
                <strong className="font-black text-slate-900 dark:text-white">{dayLabel(shown, picked.day)}</strong>
                <br />
                {describeDay(shown)}
              </>
            )}
          </p>
          <span className="flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300" aria-hidden="true">
            Ít
            {LEVEL_COLOR.map((color) => (
              <span key={color} className={`h-3 w-3 rounded-[3px] ${color}`} />
            ))}
            Nhiều
          </span>
        </div>
      </div>

      <details>
        <summary className="cursor-pointer py-1 text-xs font-black text-slate-600 dark:text-slate-300">
          Xem dạng bảng, {TABLE_WEEKS} tuần gần nhất
        </summary>
        <div className="mt-2 overflow-x-auto">
          <WeekTable weeks={weeks.slice(-TABLE_WEEKS)} />
        </div>
      </details>
    </section>
  );
};

/** Tổng của từng tuần, tuần mới nhất ở trên. Dùng ở lịch học và ở bản in. */
export const WeekTable: React.FC<{ weeks: Array<Array<DayStats | null>> }> = ({ weeks }) => (
  <table className="w-full min-w-[30rem] text-left text-xs tabular-nums">
    <thead className="font-black text-slate-600 dark:text-slate-300">
      <tr className="[&>th]:py-1.5 [&>th]:pr-3">
        <th scope="col">Tuần từ</th>
        <th scope="col">Ngày học</th>
        <th scope="col">Chặng</th>
        <th scope="col">Câu đúng</th>
        <th scope="col">Câu sai</th>
        <th scope="col">Tỉ lệ đúng</th>
        <th scope="col">Bài code</th>
        <th scope="col">XP</th>
      </tr>
    </thead>
    <tbody className="font-semibold">
      {[...weeks].reverse().map((week) => {
        const total = sumDays(week);
        const pct = rightPct(total);
        return (
          <tr key={week[0]!.date} className="border-t border-slate-200 dark:border-slate-700 [&>td]:py-1.5 [&>td]:pr-3">
            <td>{formatDueDate(week[0]!.date).slice(0, 5)}</td>
            <td>{total.activeDays}</td>
            <td>{total.nodes}</td>
            <td>{total.right}</td>
            <td>{total.wrong}</td>
            <td>{pct === null ? '–' : `${pct}%`}</td>
            <td>{total.code}</td>
            <td>{total.xp}</td>
          </tr>
        );
      })}
    </tbody>
  </table>
);
