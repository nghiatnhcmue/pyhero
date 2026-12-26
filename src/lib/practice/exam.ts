import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';
import { shuffleOptions, toGameQuestion, type GameQuestion, type PoolItem } from '../games/questions.ts';

export interface ExamForm {
  /** Kỷ lục ghi theo mã này: 'quick', 'full', tổng ôn thì là 'part-1' */
  id: string;
  title: string;
  minutes: number;
  questions: number;
  pointsPerQuestion: number;
  tasks: number;
  pointsPerTask: number;
}

/** Đề nào cũng tính trên thang điểm 10 */
export const EXAM_FORMS: ExamForm[] = [
  { id: 'quick', title: 'Đề 15 phút', minutes: 15, questions: 10, pointsPerQuestion: 1, tasks: 0, pointsPerTask: 0 },
  { id: 'full', title: 'Đề 45 phút', minutes: 45, questions: 20, pointsPerQuestion: 0.3, tasks: 2, pointsPerTask: 2 },
];

export interface ExamTask {
  exercise: CodeBossExercise;
  unitId: string;
  level: ExerciseLevel;
}

export interface ExamPaper {
  form: ExamForm;
  questions: GameQuestion[];
  tasks: ExamTask[];
}

/** Mức của từng câu trong một nhóm 10 câu */
const QUESTION_LEVELS: ExerciseLevel[] = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4];
/** Hai bài viết code: một bài vừa, một bài cần suy nghĩ. Mức 4, 5 cần nhiều thời gian hơn đề 45 phút cho phép. */
const TASK_LEVELS: ExerciseLevel[] = [2, 3];

/** Một chỗ trong đề. Có unitId thì chỗ đó phải là câu của Unit ấy. */
interface Slot {
  level: ExerciseLevel;
  unitId?: string;
}

/** Mỗi chỗ trong đề lấy một câu đúng mức; hết câu mức đó thì lấy mức gần nhất */
function fillSlots<T extends { level: ExerciseLevel; unitId: string }>(items: readonly T[], slots: readonly Slot[]): T[] {
  const left = [...items];
  const picked: T[] = [];
  for (const { level, unitId } of slots) {
    const ofUnit = left.filter((i) => i.unitId === unitId);
    const choices = ofUnit.length > 0 ? ofUnit : left;
    if (choices.length === 0) break;
    const best = choices.reduce((a, b) => (Math.abs(b.level - level) < Math.abs(a.level - level) ? b : a));
    picked.push(...left.splice(left.indexOf(best), 1));
  }
  return picked.sort((a, b) => a.level - b.level);
}

/** everyUnit: các Unit mà đề phải hỏi đủ (tổng ôn). Bỏ trống thì câu nào của các Unit đã chọn cũng được. */
export function buildExam(
  pool: readonly PoolItem[],
  form: ExamForm,
  rng: Rng = Math.random,
  everyUnit: readonly string[] = [],
): ExamPaper {
  const mixed = shuffled(pool, rng);
  const questions = mixed.map(toGameQuestion).filter((q): q is GameQuestion => q !== null && q.options.length === 4);
  const tasks = mixed.flatMap(({ exercise, unitId, level }) =>
    exercise.type === 'code_boss' && level <= 3 ? [{ exercise, unitId, level }] : [],
  );
  // Hết một vòng các Unit thì trộn lại, để một Unit không gặp mãi một mức
  const turns: string[] = [];
  while (everyUnit.length > 0 && turns.length < form.questions) turns.push(...shuffled(everyUnit, rng));
  const slots = Array.from({ length: form.questions }, (_, i) => ({
    level: QUESTION_LEVELS[i % QUESTION_LEVELS.length],
    unitId: turns[i],
  }));
  const taskUnits = shuffled(everyUnit, rng);
  return {
    form,
    questions: fillSlots(questions, slots).map((q) => shuffleOptions(q, rng)),
    tasks: fillSlots(tasks, TASK_LEVELS.slice(0, form.tasks).map((level, i) => ({ level, unitId: taskUnits[i] }))),
  };
}

export interface TaskGrade {
  passed: number;
  total: number;
}

export interface ExamScore {
  correct: number;
  questionPoints: number;
  taskPoints: number[];
  /** Tổng điểm, làm tròn tới 0,1 */
  total: number;
}

const round = (n: number, digits: number): number => Number(n.toFixed(digits));

export function scoreExam(
  paper: ExamPaper,
  answers: ReadonlyArray<number | null>,
  grades: ReadonlyArray<TaskGrade | null>,
): ExamScore {
  const { form } = paper;
  const correct = paper.questions.filter((q, i) => answers[i] === q.correctIndex).length;
  const questionPoints = round(correct * form.pointsPerQuestion, 2);
  const taskPoints = paper.tasks.map((_, i) => {
    const grade = grades[i];
    return grade && grade.total > 0 ? round((form.pointsPerTask * grade.passed) / grade.total, 2) : 0;
  });
  return {
    correct,
    questionPoints,
    taskPoints,
    total: round(questionPoints + taskPoints.reduce((a, b) => a + b, 0), 1),
  };
}

export const formatPoints = (points: number): string => String(points).replace('.', ',');
