import { spawn } from 'node:child_process';
import { text } from 'node:stream/consumers';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_SYSTEM_BANK_ITEMS } from '../src/data/bank/index.ts';
import { loadAllContestItems } from '../src/data/contest/index.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import type { CodeBossExercise, Exercise } from '../src/types/curriculum.ts';

const CHECKER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'test_quality', 'check.py');

const isCode = (ex: Exercise): ex is CodeBossExercise => ex.type === 'code_boss';

/** Bài của mục Đội tuyển và bài liên kết VNOI */
export async function loadLinkedItems(): Promise<CodeBossExercise[]> {
  return [...(await loadAllContestItems()).values()];
}

/** Mọi bài viết code có trong ứng dụng */
export async function loadCodeItems(): Promise<CodeBossExercise[]> {
  const lessons = CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises));
  return [...lessons.filter(isCode), ...ALL_SYSTEM_BANK_ITEMS.filter(isCode), ...(await loadLinkedItems())];
}

/** Bài có bộ test chưa bao hết điều kiện của đề, kèm test cần thêm. Danh sách rỗng nghĩa là mọi bài đều đạt. */
export async function findTestGaps(items: CodeBossExercise[]): Promise<string[]> {
  const python = spawn('python', [CHECKER], { env: { ...process.env, PYTHONUTF8: '1' } });
  const failed = new Promise<never>((_, reject) => python.on('error', reject));
  // Python dừng giữa chừng thì ống dẫn đóng sớm, lý do nằm ở stderr
  python.stdin.on('error', () => {});
  python.stdin.end(JSON.stringify(items));
  const [found, errors] = await Promise.race([Promise.all([text(python.stdout), text(python.stderr)]), failed]);
  if (!found) throw new Error(`Không chạy được bước dò test:\n${errors}`);
  return JSON.parse(found) as string[];
}
