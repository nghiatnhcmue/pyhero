import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Bộ chạy Python mà trình duyệt cũng dùng */
export const RUNTIME = path.join(ROOT, 'public', 'pyhero-runtime.py');

export function hasPython(): boolean {
  return spawnSync('python', ['--version']).status === 0;
}

/**
 * Gửi dữ liệu JSON cho một tệp trong scripts/ và đọc JSON nó in ra.
 * Không chặn chương trình đang gọi: vitest coi một test im lặng quá 60 giây là bị treo.
 */
export async function callPython<T>(script: string, payload: unknown, env: NodeJS.ProcessEnv = {}): Promise<T> {
  const python = spawn('python', [path.join(ROOT, 'scripts', script)], {
    env: { ...process.env, PYTHONUTF8: '1', ...env },
  });
  const exit = new Promise<number | null>((resolve, reject) => python.on('error', reject).on('close', resolve));
  // Python dừng giữa chừng thì ống dẫn đóng sớm, lý do nằm ở stderr
  python.stdin.on('error', () => {});
  python.stdin.end(JSON.stringify(payload));
  const [stdout, stderr, status] = await Promise.all([text(python.stdout), text(python.stderr), exit]);
  if (status !== 0) throw new Error(`${script} kết thúc lỗi:\n${stderr}`);
  return JSON.parse(stdout) as T;
}
