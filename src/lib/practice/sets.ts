import type { Exercise, ExerciseLevel } from '../../types/curriculum.ts';
import { seededRng, shuffled, type Rng } from '../engine/shuffle.ts';
import type { PoolItem } from '../games/questions.ts';

/** Phần kết quả làm bài cần để chọn câu, lấy từ itemResults của học sinh */
export type DoneItems = Readonly<Record<string, { passed: boolean; firstTry: boolean } | undefined>>;

/** Lần lượt lấy một phần tử của từng nhóm, để nhóm nào cũng có mặt */
function roundRobin<T>(groups: readonly T[][], count: number): T[] {
  const picked: T[] = [];
  for (let round = 0; picked.length < count; round++) {
    const layer = groups.flatMap((group) => (round < group.length ? [group[round]] : []));
    if (layer.length === 0) break;
    picked.push(...layer.slice(0, count - picked.length));
  }
  return picked;
}

function groupBy<T>(items: readonly T[], keyOf: (item: T) => string): T[][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()];
}

/* ---------- Thử thách mỗi ngày ---------- */

export const DAILY_SIZE = 7;
const DAILY_UNITS = 5;
const DAILY_KINDS: Array<Exercise['type']> = [
  'predict_output',
  'fill_blank_choice',
  'fix_bug',
  'multiple_choice',
  'token_build',
  'parsons_order',
];

/** Các Unit góp câu cho hôm nay: hai Unit học gần nhất và vài Unit trước đó để ôn lại */
export function dailyUnits(learned: readonly string[], date: string): string[] {
  const latest = learned.slice(-2);
  const older = shuffled(learned.slice(0, -2), seededRng(`units:${date}`));
  return [...latest, ...older.slice(0, DAILY_UNITS - latest.length)];
}

/** Bảy câu nhanh của ngày: đủ nhiều kiểu, câu chưa làm được chọn trước, câu dễ xếp trước */
export function dailyChallenge(pool: readonly PoolItem[], done: DoneItems, date: string): PoolItem[] {
  const mixed = shuffled(pool, seededRng(`daily:${date}`));
  const isDone = (item: PoolItem) => Boolean(done[item.exercise.id]?.passed);
  const ordered = [...mixed.filter((i) => !isDone(i)), ...mixed.filter(isDone)];
  const groups = DAILY_KINDS.map((kind) => ordered.filter((i) => i.exercise.type === kind));
  return roundRobin(groups, DAILY_SIZE).sort((a, b) => a.level - b.level);
}

/* ---------- Luyện tự chọn ---------- */

export const CUSTOM_KINDS = [
  { id: 'predict', label: 'Đoán kết quả', types: ['predict_output'] },
  { id: 'blank', label: 'Điền chỗ trống', types: ['fill_blank_choice'] },
  { id: 'concept', label: 'Trắc nghiệm', types: ['multiple_choice'] },
  { id: 'bug', label: 'Bắt lỗi', types: ['fix_bug'] },
  { id: 'order', label: 'Sắp xếp, ghép lệnh', types: ['parsons_order', 'token_build'] },
  { id: 'code', label: 'Viết code', types: ['code_boss'] },
] as const satisfies ReadonlyArray<{ id: string; label: string; types: ReadonlyArray<Exercise['type']> }>;

export type CustomKind = (typeof CUSTOM_KINDS)[number]['id'];

/** Mục "Kiểu câu" trong Luyện tự chọn chứa dạng câu này */
export const customKindOf = (type: Exercise['type']): CustomKind =>
  CUSTOM_KINDS.find((k) => (k.types as ReadonlyArray<Exercise['type']>).includes(type))!.id;

export const CUSTOM_COUNTS = [5, 10, 15, 20] as const;

export const CUSTOM_FILTERS = [
  { id: 'all', label: 'Mọi câu' },
  { id: 'new', label: 'Câu chưa làm đúng' },
  { id: 'missed', label: 'Câu từng làm sai' },
] as const;

export type CustomFilter = (typeof CUSTOM_FILTERS)[number]['id'];

export interface CustomOptions {
  kinds: readonly CustomKind[];
  levels: readonly ExerciseLevel[];
  filter: CustomFilter;
}

export function matchingItems(pool: readonly PoolItem[], options: CustomOptions, done: DoneItems): PoolItem[] {
  const types = new Set<Exercise['type']>(
    CUSTOM_KINDS.filter((k) => options.kinds.includes(k.id)).flatMap((k) => [...k.types]),
  );
  return pool.filter(({ exercise, level }) => {
    if (!types.has(exercise.type) || !options.levels.includes(level)) return false;
    const result = done[exercise.id];
    if (options.filter === 'new') return !result?.passed;
    if (options.filter === 'missed') return result !== undefined && !result.firstTry;
    return true;
  });
}

/** Chọn câu cho lượt luyện, chia đều cho các Unit rồi xếp từ dễ tới khó */
export function customSet(matching: readonly PoolItem[], count: number, rng: Rng = Math.random): PoolItem[] {
  const byUnit = groupBy(shuffled(matching, rng), (i) => i.unitId);
  return roundRobin(shuffled(byUnit, rng), count).sort((a, b) => a.level - b.level);
}
