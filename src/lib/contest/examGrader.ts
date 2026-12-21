// Chấm một lần nộp trong phòng thi Đội tuyển: mỗi test chạy độc lập như Themis,
// để một test bị treo không xóa điểm của các test sau.
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { isTestCasePassed, runPythonCode, type PythonExecResult } from '../pyodide/pythonRunner.ts';
import type { TestVerdict } from './scoring.ts';

const SMALL_TIMEOUT_MS = 3500;
const LARGE_TIMEOUT_MS = 6000;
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

export interface ExamGradeResult {
  passed: number;
  total: number;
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
  for (const tc of item.testCases) {
    if (timeouts >= MAX_TIMEOUTS) {
      results.push({ verdict: 'SKIP' });
      continue;
    }
    const res = await run(code, {
      stdin: tc.stdin,
      callExpr: tc.callExpr,
      ioFile: item.ioFile,
      timeoutMs: tc.isLarge ? LARGE_TIMEOUT_MS : SMALL_TIMEOUT_MS,
    });
    // Bộ chạy không tải được (mất mạng, trình duyệt cũ): dừng, báo lỗi hệ thống, không ghi lần nộp
    if (!res.ok && /^EngineLoadError/.test(res.errorRaw) && !res.timedOut) {
      return { passed: 0, total, results: [], systemError: res.errorRaw.replace(/^EngineLoadError:\s*/, '') };
    }
    const ok = isTestCasePassed(tc, res);
    if (res.timedOut) timeouts += 1;
    if (ok) passed += 1;
    results.push({
      verdict: verdictOf(res, ok),
      timeMs: res.durationMs,
      actual: clip(res.stdout.trimEnd()),
      error: res.ok ? undefined : clip(errorText(res), 400),
    });
    onProgress?.(results.length, total);
  }
  return { passed, total, results };
}

function errorText(res: PythonExecResult): string {
  const t = res.translatedError;
  if (!t) return res.errorRaw;
  const where = t.lineNumber ? ` (dòng ${t.lineNumber})` : '';
  return `${t.titleVi}${where}: ${t.explanationVi}`;
}
