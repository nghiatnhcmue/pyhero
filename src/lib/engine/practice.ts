import { CURRICULUM_UNITS, getExerciseById } from '../../data/curriculum/index.ts';
import { itemPlace } from '../../data/curriculum/unitIds.ts';
import type { Exercise } from '../../types/curriculum.ts';
import { isMastered, isReviewDue, type ReviewState } from './progress.ts';
import { shuffled, type Rng } from './shuffle.ts';

export const HEART_PRACTICE_SIZE = 5;
export const MISTAKE_DRILL_SIZE = 6;
const JUMP_EARLIER_QUESTIONS = 2;

export interface PracticeMistake extends ReviewState {
  exerciseId: string;
  wrongCount: number;
}

function resolveMistakes(list: PracticeMistake[]): Exercise[] {
  return list
    .map((m) => getExerciseById(m.exerciseId)?.exercise)
    .filter((ex): ex is Exercise => Boolean(ex && ex.type !== 'code_boss'));
}

/** Lỗi sai chưa khắc phục: câu đến hạn ôn trước, câu sai nhiều trước */
export function orderUnresolvedMistakes(
  mistakes: Record<string, PracticeMistake>,
  today: string,
): { due: PracticeMistake[]; notDue: PracticeMistake[] } {
  const open = Object.values(mistakes)
    .filter((m) => !isMastered(m))
    .sort((a, b) => b.wrongCount - a.wrongCount);
  return {
    due: open.filter((m) => isReviewDue(m, today)),
    notDue: open.filter((m) => !isReviewDue(m, today)),
  };
}

/** Câu luyện thuộc các chặng đã học. Người mới chưa học gì thì lấy chặng đầu tiên. */
function learnedExercises(completedNodes: Record<string, unknown>): Exercise[] {
  const pool: Exercise[] = [];
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      if (completedNodes[node.id]) pool.push(...node.exercises.filter((e) => e.type !== 'code_boss'));
    }
  }
  return pool.length > 0 ? pool : [...CURRICULUM_UNITS[0].nodes[0].exercises];
}

export function pickHeartPractice(
  mistakes: Record<string, PracticeMistake>,
  completedNodes: Record<string, unknown>,
  today: string,
  rng: Rng = Math.random,
): Exercise[] {
  const picked = resolveMistakes(orderUnresolvedMistakes(mistakes, today).due).slice(0, 3);
  const seen = new Set(picked.map((e) => e.id));
  const take = (pool: Exercise[]) => {
    for (const ex of shuffled(pool, rng)) {
      if (picked.length >= HEART_PRACTICE_SIZE) return;
      if (seen.has(ex.id)) continue;
      seen.add(ex.id);
      picked.push(ex);
    }
  };
  take(learnedExercises(completedNodes));
  // Mới học một chặng thì chưa đủ câu: bù thêm từ hai chặng đầu của Unit 1
  take(CURRICULUM_UNITS[0].nodes.slice(0, 2).flatMap((n) => n.exercises));
  return picked;
}

/** Mã các câu cho một lượt ôn lỗi sai: câu đến hạn trước, chưa có câu nào đến hạn thì ôn sớm */
export function pickMistakeDrill(
  mistakes: Record<string, PracticeMistake>,
  today: string,
  { unitId, only }: { unitId?: string | null; only?: string | null } = {},
): string[] {
  if (only) return mistakes[only] ? [only] : [];
  const { due, notDue } = orderUnresolvedMistakes(mistakes, today);
  const inUnit = (m: PracticeMistake) => !unitId || itemPlace(m.exerciseId)?.unitId === unitId;
  const picked = due.some(inUnit) ? due : notDue;
  return picked.filter(inUnit).slice(0, MISTAKE_DRILL_SIZE).map((m) => m.exerciseId);
}

/**
 * Bài kiểm tra học vượt: mỗi chặng của Unit ngay trước lấy một câu ngẫu nhiên,
 * cộng thêm vài câu từ các Unit trước nữa mà học sinh chưa học.
 */
export function pickJumpQuiz(
  unitId: string,
  completedNodes: Record<string, unknown> = {},
  rng: Rng = Math.random,
): Exercise[] {
  const unitIndex = CURRICULUM_UNITS.findIndex((u) => u.id === unitId);
  if (unitIndex <= 0) return [];
  const nonBoss = (list: Exercise[]): Exercise[] => list.filter((e) => e.type !== 'code_boss');

  const picked = CURRICULUM_UNITS[unitIndex - 1].nodes
    .map((node) => shuffled(nonBoss(node.exercises), rng)[0])
    .filter((ex): ex is Exercise => Boolean(ex));

  const earlier = CURRICULUM_UNITS.slice(0, unitIndex - 1)
    .flatMap((u) => u.nodes)
    .filter((n) => !completedNodes[n.id])
    .flatMap((n) => nonBoss(n.exercises));
  return [...picked, ...shuffled(earlier, rng).slice(0, JUMP_EARLIER_QUESTIONS)];
}
