import type { Project } from '../../data/projects/types.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { fold } from '../text.ts';

export const stepId = (project: Project, step: number): string => `pj-${project.id}-${step + 1}`;

/** Từ mã của một bước tìm lại dự án và số thứ tự bước, null nếu là mã của bài khác */
export function parseStepId(id: string): { projectId: string; step: number } | null {
  const m = id.match(/^pj-(.+)-(\d+)$/);
  return m && { projectId: m[1], step: Number(m[2]) - 1 };
}

/** "Cờ ca rô 3 × 3" thành "co_ca_ro_3_3.py" */
export const projectFile = (title: string): string =>
  `${fold(title)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')}.py`;

/** Một bước của dự án cũng là một bài viết code, nên chấm bằng đúng bộ chấm đang có */
export function stepExercise(project: Project, step: number): CodeBossExercise {
  const { title, task, hints, why, code, tests } = project.steps[step];
  const id = stepId(project, step);
  return {
    id,
    type: 'code_boss',
    conceptTag: project.title,
    title: `Bước ${step + 1}: ${title}`,
    prompt: task,
    explanationVi: why,
    requirements: [],
    hints,
    // Code ở bước trước bị rối quá thì lấy lại được một bản chạy đúng để làm tiếp
    starterCode: step === 0 ? '' : project.steps[step - 1].code,
    solutionCode: code,
    testCases: tests.map((t, i) => ({
      id: `${id}-t${i + 1}`,
      label: t.hint ? `Trường hợp ẩn ${i + 1}` : `Ví dụ ${i + 1}`,
      stdin: t.in,
      callExpr: t.call,
      expectedStdout: t.out,
      expectedReturnRepr: t.returns,
      isHidden: t.hint !== undefined,
      hintVi: t.hint,
    })),
  };
}
