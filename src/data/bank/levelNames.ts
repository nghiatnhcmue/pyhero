import type { ExerciseLevel } from '../../types/curriculum.ts';

export const LEVEL_NAMES: Record<ExerciseLevel, string> = {
  1: 'Mức 1 • Nhận biết',
  2: 'Mức 2 • Thông hiểu',
  3: 'Mức 3 • Vận dụng',
  4: 'Mức 4 • Nâng cao',
  5: 'Mức 5 • Thử thách',
};

/** Màu của nhãn độ khó */
export const LEVEL_BADGE: Record<ExerciseLevel, string> = {
  1: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  2: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  3: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  4: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  5: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
};
