/** Số liệu của trang Tiến bộ, tính thẳng từ lịch học và các chặng đã xong */
import { dayOf, type ActivityState, type DayRecord } from './activity.ts';
import { daysBetween, toDateStr } from './progress.ts';

type NodeTimes = Readonly<Record<string, { completedAt: string; firstAt?: string; xpEarned: number }>>;

export interface DayStats extends DayRecord {
  date: string;
  /** Số chặng học xong lần đầu trong ngày */
  nodes: number;
}

export type Totals = Omit<DayStats, 'date'> & { activeDays: number };

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return toDateStr(new Date(y, m - 1, d + days));
}

/** Thứ trong tuần: 0 là thứ Hai, 6 là Chủ nhật */
export function weekdayOf(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return (new Date(y, m - 1, d).getDay() + 6) % 7;
}

export const mondayOf = (date: string): string => addDays(date, -weekdayOf(date));

/** Số chặng và số XP của chặng theo ngày học xong lần đầu */
function nodesByDay(completedNodes: NodeTimes): Map<string, { nodes: number; xp: number }> {
  const byDay = new Map<string, { nodes: number; xp: number }>();
  for (const record of Object.values(completedNodes)) {
    const time = Date.parse(record.firstAt ?? record.completedAt);
    if (!Number.isFinite(time)) continue;
    const date = toDateStr(new Date(time));
    const old = byDay.get(date) ?? { nodes: 0, xp: 0 };
    byDay.set(date, { nodes: old.nodes + 1, xp: old.xp + record.xpEarned });
  }
  return byDay;
}

/** Tra việc đã làm của từng ngày. Ngày học trước khi có lịch thì suy ra từ các chặng xong hôm đó. */
export function dayLookup(activity: ActivityState, completedNodes: NodeTimes): (date: string) => DayStats {
  const nodeDays = nodesByDay(completedNodes);
  return (date) => {
    const fromNodes = nodeDays.get(date);
    const day = dayOf(activity, date);
    return { ...day, date, nodes: fromNodes?.nodes ?? 0, xp: activity.days[date] ? day.xp : (fromNodes?.xp ?? 0) };
  };
}

export const isActiveDay = (day: DayStats): boolean =>
  day.xp + day.right + day.wrong + day.code + day.focus + day.nodes > 0;

/** Mức đậm của ô lịch, 0 là không học */
export function dayLevel(day: DayStats): 0 | 1 | 2 | 3 | 4 {
  if (!isActiveDay(day)) return 0;
  if (day.xp >= 100) return 4;
  if (day.xp >= 50) return 3;
  return day.xp >= 20 ? 2 : 1;
}

/** Các tuần gần nhất, mỗi tuần từ thứ Hai tới Chủ nhật, tuần này nằm cuối. Ngày chưa tới là null. */
export function calendarWeeks(
  lookup: (date: string) => DayStats,
  today: string,
  weeks: number,
): Array<Array<DayStats | null>> {
  const first = addDays(mondayOf(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(first, 7 * w + d);
      return date > today ? null : lookup(date);
    }),
  );
}

export function sumDays(days: ReadonlyArray<DayStats | null>): Totals {
  const total: Totals = { xp: 0, right: 0, wrong: 0, code: 0, focus: 0, nodes: 0, activeDays: 0 };
  for (const day of days) {
    if (!day) continue;
    for (const key of ['xp', 'right', 'wrong', 'code', 'focus', 'nodes'] as const) total[key] += day[key];
    if (isActiveDay(day)) total.activeDays += 1;
  }
  return total;
}

/** Tuần này so với tuần trước tính tới cùng thứ, để giữa tuần không thấy mình kém đi */
export function compareWeeks(lookup: (date: string) => DayStats, today: string): { now: Totals; before: Totals } {
  const monday = mondayOf(today);
  const upTo = Array.from({ length: weekdayOf(today) + 1 }, (_, d) => d);
  return {
    now: sumDays(upTo.map((d) => lookup(addDays(monday, d)))),
    before: sumDays(upTo.map((d) => lookup(addDays(monday, d - 7)))),
  };
}

/** Phần trăm câu đúng, null nếu chưa làm câu nào */
export const rightPct = ({ right, wrong }: Pick<Totals, 'right' | 'wrong'>): number | null =>
  right + wrong > 0 ? Math.round((100 * right) / (right + wrong)) : null;

/** Chuỗi ngày học liền dài nhất */
export function longestRun(dates: Iterable<string>): number {
  let best = 0;
  let run = 0;
  let previous = '';
  for (const date of [...new Set(dates)].sort()) {
    run = previous && daysBetween(previous, date) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return best;
}

/** Mọi ngày có học, kể cả những ngày trước khi có lịch */
export function activeDates(activity: ActivityState, completedNodes: NodeTimes): string[] {
  const lookup = dayLookup(activity, completedNodes);
  const dates = new Set([...Object.keys(activity.days), ...nodesByDay(completedNodes).keys()]);
  return [...dates].filter((date) => isActiveDay(lookup(date))).sort();
}

/* ---------- Mức làm đúng ---------- */

export type SkillLevel = 'new' | 'weak' | 'fair' | 'strong';

export interface SkillView {
  key: string;
  pct: number;
  count: number;
  level: SkillLevel;
}

/** Làm ít câu quá thì con số chưa nói lên điều gì */
const ENOUGH_ANSWERS = 5;
const WEAK_BELOW = 60;
const STRONG_FROM = 85;

export function skillLevel(pct: number, count: number): SkillLevel {
  if (count < ENOUGH_ANSWERS) return 'new';
  if (pct < WEAK_BELOW) return 'weak';
  return pct >= STRONG_FROM ? 'strong' : 'fair';
}

/** Mức làm đúng của các khóa theo thứ tự đã cho, bỏ khóa chưa có câu nào */
export function skillViews(activity: ActivityState, keys: readonly string[]): SkillView[] {
  return keys.flatMap((key) => {
    const skill = activity.skills[key];
    if (!skill) return [];
    const pct = Math.round(skill.score / 10);
    return [{ key, pct, count: skill.count, level: skillLevel(pct, skill.count) }];
  });
}

/** Mục yếu nhất trong danh sách, chỉ tính mục đã làm đủ nhiều và còn dưới mức vững */
export function weakestSkill(views: readonly SkillView[]): SkillView | null {
  const open = views.filter((v) => v.level === 'weak' || v.level === 'fair');
  return open.length > 0 ? open.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
}
