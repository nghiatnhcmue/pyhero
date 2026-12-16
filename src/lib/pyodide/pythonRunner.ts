import type { BossTestCase } from '../../types/curriculum.ts';
import { translateTracebackVi, type TranslatedTraceback } from './translateTracebackVi.ts';

export type PyodideRuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PythonExecResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  returnRepr: string | null;
  errorRaw: string;
  timedOut?: boolean;
  translatedError?: TranslatedTraceback;
}

export interface BossTestResult {
  testCase: BossTestCase;
  passed: boolean;
  actualStdout: string;
  actualReturnRepr: string | null;
  errorRaw?: string;
  translatedError?: TranslatedTraceback;
}

const TIMEOUT_MS = 3500;

let workerInstance: Worker | null = null;
let currentStatus: PyodideRuntimeStatus = 'idle';
const statusListeners = new Set<(s: PyodideRuntimeStatus) => void>();

function setStatus(s: PyodideRuntimeStatus) {
  currentStatus = s;
  statusListeners.forEach((fn) => fn(s));
}

export function subscribePyodideStatus(fn: (s: PyodideRuntimeStatus) => void): () => void {
  statusListeners.add(fn);
  fn(currentStatus);
  return () => statusListeners.delete(fn);
}

interface PendingJob {
  resolve: (res: PythonExecResult) => void;
  timerId: number | null;
}

const pendingJobs = new Map<string, PendingJob>();

function getWorker(): Worker {
  if (workerInstance) return workerInstance;
  const w = new Worker('/pyodide-worker.js');
  w.onmessage = (event) => {
    const msg = event.data || {};
    if (msg.type === 'status') {
      setStatus(msg.status as PyodideRuntimeStatus);
      return;
    }
    if (msg.type === 'exec_started') {
      const job = pendingJobs.get(msg.requestId);
      if (job && job.timerId === null) {
        job.timerId = window.setTimeout(() => {
          // Ngắt ngay Worker nếu vòng lặp vô hạn quá 3.5 giây
          pendingJobs.delete(msg.requestId);
          terminateAndResetWorker();
          const raw = 'TimeoutError: Chương trình chạy quá 3.5 giây';
          job.resolve({
            ok: false,
            stdout: '',
            stderr: '',
            returnRepr: null,
            errorRaw: raw,
            timedOut: true,
            translatedError: translateTracebackVi(raw),
          });
        }, TIMEOUT_MS);
      }
      return;
    }
    if (msg.type === 'exec_result') {
      const job = pendingJobs.get(msg.requestId);
      if (!job) return;
      if (job.timerId !== null) window.clearTimeout(job.timerId);
      pendingJobs.delete(msg.requestId);
      const res = msg.result as PythonExecResult;
      if (!res.ok && res.errorRaw) {
        res.translatedError = translateTracebackVi(res.errorRaw);
      }
      job.resolve(res);
    }
  };
  w.onerror = () => {
    setStatus('error');
    terminateAndResetWorker();
  };
  workerInstance = w;
  return w;
}

function terminateAndResetWorker() {
  if (workerInstance) {
    workerInstance.terminate();
    workerInstance = null;
  }
  for (const [, job] of pendingJobs.entries()) {
    if (job.timerId !== null) window.clearTimeout(job.timerId);
    job.resolve({
      ok: false,
      stdout: '',
      stderr: '',
      returnRepr: null,
      errorRaw: 'Runtime đã khởi động lại sau lỗi hoặc quá thời gian.',
      translatedError: translateTracebackVi('TimeoutError'),
    });
  }
  pendingJobs.clear();
  setStatus('idle');
}

export function warmupPyodide(): void {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return;
  const w = getWorker();
  if (currentStatus === 'idle') {
    setStatus('loading');
    w.postMessage({ type: 'warmup' });
  }
}

export function runPythonCode(
  code: string,
  options: { stdin?: string; callExpr?: string } = {},
): Promise<PythonExecResult> {
  if (typeof Worker === 'undefined') {
    return Promise.resolve({
      ok: false,
      stdout: '',
      stderr: '',
      returnRepr: null,
      errorRaw: 'Trình duyệt không hỗ trợ Web Worker.',
    });
  }
  const w = getWorker();
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<PythonExecResult>((resolve) => {
    pendingJobs.set(requestId, { resolve, timerId: null });
    w.postMessage({
      type: 'exec',
      requestId,
      code,
      stdin: options.stdin || '',
      callExpr: options.callExpr || null,
    });
  });
}

export async function gradeBossCode(
  code: string,
  testCases: BossTestCase[],
): Promise<{ allPassed: boolean; passedCount: number; results: BossTestResult[] }> {
  const results: BossTestResult[] = [];
  for (const tc of testCases) {
    const res = await runPythonCode(code, { stdin: tc.stdin, callExpr: tc.callExpr });
    let passed = false;
    if (res.ok) {
      const stdoutOk =
        tc.expectedStdout === undefined ||
        res.stdout.trimEnd() === tc.expectedStdout.trimEnd();
      const returnOk =
        tc.expectedReturnRepr === undefined ||
        res.returnRepr === tc.expectedReturnRepr;
      passed = stdoutOk && returnOk;
    }
    results.push({
      testCase: tc,
      passed,
      actualStdout: res.stdout.trimEnd(),
      actualReturnRepr: res.returnRepr,
      errorRaw: res.errorRaw || undefined,
      translatedError: res.translatedError,
    });
  }
  const passedCount = results.filter((r) => r.passed).length;
  return {
    allPassed: passedCount === testCases.length && testCases.length > 0,
    passedCount,
    results,
  };
}
