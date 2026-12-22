// Chấm một lần nộp trong phòng thi Đội tuyển: mỗi test chạy độc lập như Themis,
// để một test bị treo không xóa điểm của các test sau.
import type { BossTestCase, CodeBossExercise } from '../../types/curriculum.ts';
import {
  engineErrorOf,
  isTestCasePassed,
  runOptionsFor,
  runPythonCode,
  type PythonExecResult,
} from '../pyodide/pythonRunner.ts';
import type { TestTally, TestVerdict } from './scoring.ts';

/**
 * Mỗi lần quá giờ, bộ chạy Python phải khởi động lại mất vài giây.
 * Quá giờ đến lần thứ ba thì gần như chắc code bị lặp vô hạn: các test còn lại ghi SKIP, 0 điểm.
 */
export const MAX_TIMEOUTS = 3;

export interface ExamTestResult {
  verdict: TestVerdict;
  timeMs?: number;
  /** Chỉ giữ để xem lại sau giờ thi, cắt ngắn cho nhẹ bộ nhớ */
  actual?: string;
  error?: string;
}

export interface ExamGradeResult extends TestTally {
  results: ExamTestResult[];
  /** Lỗi của bộ chạy chứ không phải của bài làm: không tính là một lần nộp */
  systemError?: string;
}

const clip = (s: string, n = 600) => (s.length > n ? `${s.slice(0, n)}…` : s);

export function verdictOf(res: PythonExecResult, passed: boolean): TestVerdict {
  if (passed) return 'AC';
  if (res.timedOut) return 'TLE';
  if (!res.ok) return 'RE';
  return 'WA';
}

export async function gradeExamSubmission(
  code: string,
  item: Pick<CodeBossExercise, 'testCases' | 'ioFile'>,
  onProgress?: (done: number, total: number) => void,
  run: typeof runPythonCode = runPythonCode,
): Promise<ExamGradeResult> {
  const total = item.testCases.length;
  const results: ExamTestResult[] = [];
  let timeouts = 0;
  let passed = 0;
  const pointsOf = (tc: BossTestCase) => tc.points ?? 1;
  let earned = 0;
  for (const tc of item.testCases) {
    if (timeouts >= MAX_TIMEOUTS) {
      results.push({ verdict: 'SKIP' });
      continue;
    }
    const res = await run(code, { ...runOptionsFor(tc), ioFile: item.ioFile });
    // Bộ chạy không tải được (mất mạng, trình duyệt cũ): dừng, báo lỗi hệ thống, không ghi lần nộp
    const systemError = engineErrorOf(res);
    if (systemError) return { passed: 0, total, results: [], systemError };
    const ok = isTestCasePassed(tc, res);
    if (res.timedOut) timeouts += 1;
    if (ok) {
      passed += 1;
      earned += pointsOf(tc);
    }
    results.push({
      verdict: verdictOf(res, ok),
      timeMs: res.durationMs,
      actual: clip(res.stdout.trimEnd()),
      error: res.ok ? undefined : clip(errorText(res), 400),
    });
    onProgress?.(results.length, total);
  }
  const all = item.testCases.reduce((sum, tc) => sum + pointsOf(tc), 0);
  return { passed, total, share: earned / all, results };
}

function errorText(res: PythonExecResult): string {
  const t = res.translatedError;
  if (!t) return res.errorRaw;
  const where = t.lineNumber ? ` (dòng ${t.lineNumber})` : '';
  return `${t.titleVi}${where}: ${t.explanationVi}`;
}
