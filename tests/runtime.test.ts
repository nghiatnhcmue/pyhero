import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { expect, it } from 'vitest';
import { hasPython } from '../scripts/curriculumChecks.ts';

// Cần nhiều lần chạy nối tiếp trong cùng một tiến trình Python nên các phép thử được viết thẳng bằng Python
it.skipIf(!hasPython())('bộ chạy code học sinh: tests/pyhero_runtime_checks.py', () => {
  const res = spawnSync('python', [path.join(process.cwd(), 'tests', 'pyhero_runtime_checks.py')], {
    encoding: 'utf-8',
    env: { ...process.env, PYTHONUTF8: '1' },
  });
  expect(res.status, res.error?.message ?? res.stderr).toBe(0);
});
