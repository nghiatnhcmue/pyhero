import { loadSystemBankForUnit } from '../../data/bank/loader.ts';
import { CURRICULUM_UNITS, exerciseLevel } from '../../data/curriculum/index.ts';
import type { Exercise, ExerciseLevel, FixBugExercise } from '../../types/curriculum.ts';
import { programsToWatch, type LabeledProgram } from '../engine/programs.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';

export interface PoolItem {
  exercise: Exercise;
  unitId: string;
  level: ExerciseLevel;
}

/** Câu hỏi bốn lựa chọn dùng chung cho các trò chơi */
export interface GameQuestion {
  id: string;
  unitId: string;
  level: ExerciseLevel;
  prompt: string;
  /** Câu điền khuyết giữ nguyên dấu {{0}} ở chỗ trống */
  code?: string;
  /** Dòng bị lỗi, chỉ có ở câu bắt lỗi */
  bugLine?: number;
  options: string[];
  correctIndex: number;
  /** Phương án là code hoặc kết quả in ra */
  mono: boolean;
  why: string;
  /** Câu gốc trong bài học hoặc Kho bài */
  exercise: Exercise;
}

export function toGameQuestion({ exercise, unitId, level }: PoolItem): GameQuestion | null {
  const base = { id: exercise.id, unitId, level, prompt: exercise.prompt, why: exercise.explanationVi, exercise };
  switch (exercise.type) {
    case 'multiple_choice':
      return { ...base, code: exercise.code, options: exercise.options, correctIndex: exercise.correctIndex, mono: false };
    case 'predict_output':
      return { ...base, code: exercise.code, options: exercise.options, correctIndex: exercise.correctIndex, mono: true };
    case 'fill_blank_choice':
      if (exercise.blanksCount !== 1) return null;
      return {
        ...base,
        code: exercise.codeTemplate,
        options: exercise.options,
        correctIndex: exercise.options.indexOf(exercise.correctAnswer[0]),
        mono: true,
      };
    case 'fix_bug':
      return {
        ...base,
        code: exercise.buggyLines.join('\n'),
        bugLine: exercise.buggyLineNumber,
        options: exercise.fixOptions,
        correctIndex: exercise.correctFixIndex,
        mono: true,
      };
    default:
      return null;
  }
}

/** Các đoạn code nên xem chạy từng dòng sau khi trả lời. picked là phương án đã chọn, null nếu chưa chọn. */
export function questionPrograms({ exercise, options, correctIndex }: GameQuestion, picked: number | null): LabeledProgram[] {
  const choice = picked === null ? undefined : options[picked];
  const right = picked === null || picked === correctIndex;
  if (exercise.type === 'fill_blank_choice') {
    return programsToWatch(exercise, { type: exercise.type, selected: choice === undefined ? [] : [choice] }, right);
  }
  if (exercise.type === 'fix_bug') {
    // Phương án trong ván chơi đã bị trộn, còn câu gốc giữ thứ tự ban đầu
    const index = choice === undefined ? null : exercise.fixOptions.indexOf(choice);
    return programsToWatch(exercise, { type: exercise.type, selectedFixIndex: index }, right);
  }
  return programsToWatch(exercise, { type: 'predict_output', selectedIndex: null }, right);
}

/** Câu đọc nhanh được: đề ngắn, code ngắn, phương án ngắn */
export function isQuickRead(q: GameQuestion): boolean {
  const code = q.code ?? '';
  return (
    q.bugLine === undefined &&
    q.prompt.length <= 120 &&
    code.split('\n').length <= 6 &&
    code.length <= 190 &&
    q.options.every((o) => o.length <= 44 && o.split('\n').length <= 3)
  );
}

export function shuffleOptions(q: GameQuestion, rng: Rng = Math.random): GameQuestion {
  const order = shuffled(q.options.map((_, i) => i), rng);
  return { ...q, options: order.map((i) => q.options[i]), correctIndex: order.indexOf(q.correctIndex) };
}

/** Các Unit đã học ít nhất một chặng. Chưa học gì thì lấy Unit 1. */
export function learnedUnitIds(completedNodes: Record<string, unknown>): string[] {
  const learned = CURRICULUM_UNITS.filter((u) => u.nodes.some((n) => completedNodes[n.id])).map((u) => u.id);
  return learned.length > 0 ? learned : [CURRICULUM_UNITS[0].id];
}

/** Các câu trong bài học của một Unit, có sẵn trong app nên không phải tải */
export function lessonItems(unitId: string): PoolItem[] {
  const unit = CURRICULUM_UNITS.find((u) => u.id === unitId);
  return (unit?.nodes ?? []).flatMap((node) =>
    node.exercises.map((exercise) => ({ exercise, unitId, level: exerciseLevel(exercise, node.kind) })),
  );
}

/** Chỉ các bài trong Kho: làm ở đâu cũng được tính là đã làm bài đó */
export async function loadBankPool(unitIds: readonly string[]): Promise<PoolItem[]> {
  const lists = await Promise.all(unitIds.map((unitId) => loadSystemBankForUnit(unitId)));
  return lists.flat().map(({ exercise, unitId, level }) => ({ exercise, unitId, level }));
}

/** Mọi câu của các Unit đã chọn. Kho bài của Unit nào chưa tải được thì tạm dùng câu trong bài học. */
export async function loadPool(unitIds: readonly string[]): Promise<PoolItem[]> {
  const lists = await Promise.all(
    unitIds.map(async (unitId) => [...lessonItems(unitId), ...(await loadBankPool([unitId]).catch(() => []))]),
  );
  return lists.flat();
}

/** Các câu vừa gặp trong lần mở trang này, để ván sau ưu tiên câu chưa gặp */
const recentIds = new Set<string>();
const MAX_RECENT = 240;

export function rememberSeen(ids: Iterable<string>): void {
  for (const id of ids) {
    recentIds.delete(id);
    recentIds.add(id);
  }
  for (const id of recentIds) {
    if (recentIds.size <= MAX_RECENT) break;
    recentIds.delete(id);
  }
}

/** Trộn ngẫu nhiên, câu vừa gặp xếp sau cùng */
export function freshFirst<T extends { id: string }>(items: readonly T[], rng: Rng = Math.random): T[] {
  const mixed = shuffled(items, rng);
  return [...mixed.filter((q) => !recentIds.has(q.id)), ...mixed.filter((q) => recentIds.has(q.id))];
}

export function gameQuestions(pool: readonly PoolItem[]): GameQuestion[] {
  return pool.map(toGameQuestion).filter((q): q is GameQuestion => q !== null);
}

export function bugExercises(pool: readonly PoolItem[]): Array<FixBugExercise & { unitId: string }> {
  return pool.flatMap(({ exercise, unitId }) =>
    exercise.type === 'fix_bug' && exercise.buggyLines.length >= 2 ? [{ ...exercise, unitId }] : [],
  );
}
