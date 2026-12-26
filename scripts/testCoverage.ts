import { ALL_SYSTEM_BANK_ITEMS } from '../src/data/bank/index.ts';
import { loadAllContestItems } from '../src/data/contest/index.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { PROJECTS } from '../src/data/projects/index.ts';
import { stepExercise } from '../src/lib/practice/projects.ts';
import type { CodeBossExercise, Exercise } from '../src/types/curriculum.ts';
import { callPython } from './python.ts';

const isCode = (ex: Exercise): ex is CodeBossExercise => ex.type === 'code_boss';

/** Bài của mục Đội tuyển và bài liên kết VNOI */
export async function loadLinkedItems(): Promise<CodeBossExercise[]> {
  return [...(await loadAllContestItems()).values()];
}

export const projectExercises = (): CodeBossExercise[] => PROJECTS.flatMap((p) => p.steps.map((_, i) => stepExercise(p, i)));

/** Mọi bài viết code có trong ứng dụng */
export async function loadCodeItems(): Promise<CodeBossExercise[]> {
  const lessons = CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises));
  return [
    ...lessons.filter(isCode),
    ...ALL_SYSTEM_BANK_ITEMS.filter(isCode),
    ...projectExercises(),
    ...(await loadLinkedItems()),
  ];
}

/** Bài có bộ test chưa bao hết điều kiện của đề, kèm test cần thêm. Danh sách rỗng nghĩa là mọi bài đều đạt. */
export const findTestGaps = (items: CodeBossExercise[]): Promise<string[]> =>
  callPython('test_quality/check.py', items);
