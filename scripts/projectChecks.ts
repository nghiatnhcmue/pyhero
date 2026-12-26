/** Kiểm tra các dự án nhỏ: bước nào cũng có test đủ chặt, lời giải mẫu chạy đúng và viết gọn */
import path from 'node:path';
import { PROJECTS } from '../src/data/projects/index.ts';
import { PROJECT_LIST } from '../src/data/projects/list.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { PROJECT_CODE_LIMIT } from '../src/lib/engine/projectWork.ts';
import { findPythonProblems, runPythonBatch, UNWANTED_WORDING } from './curriculumChecks.ts';
import { ROOT } from './python.ts';
import { projectExercises } from './testCoverage.ts';

/** Lời giải mẫu là thứ học sinh sẽ học theo, nên phần góp ý không được chê được chỗ nào */
async function findStyleTips(): Promise<string[]> {
  const samples = PROJECTS.flatMap((p) => p.steps.map((s, i) => ({ name: `${p.id} bước ${i + 1}`, unit: p.unit, code: s.code })));
  const code = `
import importlib.util, json
spec = importlib.util.spec_from_file_location("tips", ${JSON.stringify(path.join(ROOT, 'public', 'pyhero-tips.py'))})
tips = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tips)
for sample in json.loads(input()):
    for tip in tips.pyhero_tips(sample["code"], sample["unit"]):
        print(sample["name"] + ": góp ý " + tip["id"] + " ở dòng " + str(tip["line"]))
`;
  const [result] = await runPythonBatch([{ code, stdin: JSON.stringify(samples), trusted: true }]);
  return result.ok ? result.stdout.split('\n').filter(Boolean) : [`không chạy được phần góp ý: ${result.errorRaw}`];
}

export async function findProjectProblems(): Promise<string[]> {
  const problems: string[] = [];
  const list = PROJECTS.map((p) => ({ id: p.id, unit: p.unit, title: p.title, steps: p.steps.length }));
  if (new Set(list.map((p) => p.id)).size !== list.length) problems.push('dự án: trùng mã');
  if (JSON.stringify(list) !== JSON.stringify(PROJECT_LIST)) problems.push(`dự án: list.ts phải là ${JSON.stringify(list)}`);
  if (UNWANTED_WORDING.test(JSON.stringify(PROJECTS))) problems.push('dự án: dùng từ không nên có');
  PROJECTS.forEach((p, k) => {
    if (!CURRICULUM_UNITS.some((u) => u.number === p.unit)) problems.push(`${p.id}: không có Unit ${p.unit}`);
    if (k > 0 && p.unit < PROJECTS[k - 1].unit) problems.push(`${p.id}: xếp sai thứ tự Unit`);
    if (p.steps.length < 4 || p.ideas.length < 3) problems.push(`${p.id}: cần ít nhất 4 bước và 3 ý tưởng làm thêm`);
    p.steps.forEach((s, i) => {
      const name = `${p.id} bước ${i + 1}`;
      const shown = s.tests.filter((t) => t.hint === undefined);
      if (shown.length < 2 || s.tests.length - shown.length < 2) problems.push(`${name}: cần ít nhất 2 ví dụ và 2 test ẩn`);
      if (s.tests.some((t) => (t.out === undefined) === (t.returns === undefined) || (t.call === undefined) !== (t.returns === undefined))) {
        problems.push(`${name}: test phải có kết quả in ra, hoặc lời gọi hàm kèm giá trị trả về`);
      }
      if (new Set(s.tests.map((t) => `${t.in}|${t.call}`)).size !== s.tests.length) problems.push(`${name}: hai test giống nhau`);
      if (s.hints.length === 0 || !s.why.endsWith('.') || !s.task.endsWith('.')) problems.push(`${name}: thiếu gợi ý hoặc lời giải thích`);
      if (s.code.length > PROJECT_CODE_LIMIT / 2) problems.push(`${name}: lời giải mẫu quá dài so với chỗ lưu bài làm`);
    });
  });
  const python = await findPythonProblems([], projectExercises());
  return [...problems, ...python.problems, ...(await findStyleTips())];
}
