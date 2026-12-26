import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasPython } from '../scripts/python.ts';

// Các phép thử này được viết thẳng bằng Python: phần đầu cần nhiều lần chạy nối tiếp trong cùng một tiến trình
describe.skipIf(!hasPython())('phần chạy bằng Python', () => {
  it.each([
    ['bộ chạy code học sinh', 'pyhero_runtime_checks.py'],
    ['góp ý cách viết code', 'pyhero_tips_checks.py'],
  ])('%s: tests/%s', (_name, file) => {
    const res = spawnSync('python', [path.join(process.cwd(), 'tests', file)], {
      encoding: 'utf-8',
      env: { ...process.env, PYTHONUTF8: '1' },
    });
    expect(res.status, res.error?.message ?? res.stderr).toBe(0);
  });
});
