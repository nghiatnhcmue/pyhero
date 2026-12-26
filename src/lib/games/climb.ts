/** Leo đỉnh: 15 câu khó dần, trả lời sai thì trượt về trại gần nhất và hết lượt. */
import type { ExerciseLevel } from '../../types/curriculum.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';
import { freshFirst, shuffleOptions, type GameQuestion } from './questions.ts';

export const SUMMIT = 15;
/** Đã qua trại thì có trả lời sai cũng không rớt thấp hơn */
export const CAMPS = [5, 10] as const;

export const climbLevel = (floor: number): ExerciseLevel => Math.min(5, Math.ceil(floor / 3)) as ExerciseLevel;

export const campBelow = (floor: number): number => [...CAMPS].reverse().find((c) => c <= floor) ?? 0;

/**
 * Chọn đủ 15 câu, mỗi mức 3 câu. Unit đang chọn thiếu câu ở mức nào thì lấy câu mức gần nhất.
 * Trả thêm mỗi mức một câu dự phòng cho quyền Đổi câu.
 */
export function pickClimb(
  questions: readonly GameQuestion[],
  rng: Rng = Math.random,
): { route: GameQuestion[]; spares: Map<ExerciseLevel, GameQuestion> } {
  const pool = freshFirst(questions, rng);
  const used = new Set<string>();
  const take = (level: number): GameQuestion | undefined => {
    const best = pool
      .filter((q) => !used.has(q.id))
      .reduce<GameQuestion | undefined>(
        (a, b) => (a && Math.abs(a.level - level) <= Math.abs(b.level - level) ? a : b),
        undefined,
      );
    if (best) used.add(best.id);
    return best && shuffleOptions(best, rng);
  };
  const route = Array.from({ length: SUMMIT }, (_, i) => take(climbLevel(i + 1)))
    .filter((q) => q !== undefined)
    // Khi phải lấy câu mức gần nhất thì thứ tự khó dần có thể lệch
    .sort((a, b) => a.level - b.level);
  const spares = new Map<ExerciseLevel, GameQuestion>();
  for (const level of [1, 2, 3, 4, 5] as const) {
    const spare = take(level);
    if (spare) spares.set(level, spare);
  }
  return { route, spares };
}

/** Hai phương án sai bị che đi */
export function fiftyFifty(q: Pick<GameQuestion, 'options' | 'correctIndex'>, rng: Rng = Math.random): number[] {
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex);
  return shuffled(wrong, rng).slice(0, Math.min(2, wrong.length - 1));
}

/** Bibi đoán giúp: tầng thấp gần như chắc chắn đúng, lên cao thì hay nhầm. Trả về phương án và độ tin (%). */
export function askBibi(
  q: Pick<GameQuestion, 'options' | 'correctIndex'>,
  floor: number,
  hidden: readonly number[] = [],
  rng: Rng = Math.random,
): { index: number; sure: number } {
  const chance = Math.max(0.55, 0.97 - floor * 0.03);
  const open = q.options.map((_, i) => i).filter((i) => !hidden.includes(i));
  const wrong = open.filter((i) => i !== q.correctIndex);
  const right = rng() < chance || wrong.length === 0;
  const index = right ? q.correctIndex : wrong[Math.floor(rng() * wrong.length)];
  // Độ tin hiện ra không được để lộ là Bibi đoán đúng hay sai
  return { index, sure: Math.round(chance * 100 - 6 + rng() * 9) };
}

export const climbXp = (floor: number): number => (floor === SUMMIT ? 25 : floor);
