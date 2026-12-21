import type { BossTestCase, CodeBossExercise, RequiredConstruct } from '../../types/curriculum.ts';
import { translateTracebackVi, type TranslatedTraceback } from './translateTracebackVi.ts';

export type PyodideRuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PythonExecResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  returnRepr: string | null;
  errorRaw: string;
  errorLine: number | null;
  missingConstructs: RequiredConstruct[];
  durationMs?: number;
  outputFiles?: Record<string, string>;
  timedOut?: boolean;
  translatedError?: TranslatedTraceback;
}

export interface TraceVarValue {
  repr: string;
  type: string;
  kind?: 'seq' | 'set' | 'dict';
  items?: string[] | Array<[string, string]>;
  size?: number;
}

export interface TraceFrame {
  name: string;
  line: number;
  locals: Record<string, TraceVarValue>;
}

export interface TraceStep {
  line: number;
  event: 'line' | 'call' | 'return' | 'exception';
  func: string;
  stdout: string;
  frames: TraceFrame[];
  returnRepr?: string;
  exc?: string;
}

export interface PythonTraceResult {
  ok: boolean;
  steps: TraceStep[];
  truncated: boolean;
  stdout: string;
  errorRaw: string;
  errorLine: number | null;
  durationMs?: number;
  timedOut?: boolean;
  translatedError?: TranslatedTraceback;
}

export interface PythonRunOptions {
  stdin?: string;
  callExpr?: string;
  /** Hiện lời nhắc của input() và giá trị đã nhập, giống cửa sổ dòng lệnh thật */
  echoPrompt?: boolean;
  mustUse?: RequiredConstruct[];
  /** Tên bài khi đề yêu cầu vào ra bằng tệp, ví dụ BAI1 cho BAI1.INP và BAI1.OUT */
  ioFile?: string;
  /** Các tệp ảo tạo sẵn trước khi chạy (VD: { 'DATA.INP': '1 2 3' }) */
  virtualFiles?: Record<string, string>;
  timeoutMs?: number;
}

export interface BossTestResult {
  testCase: BossTestCase;
  passed: boolean;
  /** Không chạy vì một test trước đó đã bị treo */
  skipped?: boolean;
  /** Đúng hướng nhưng không kịp xử lí dữ liệu lớn */
  tooSlow?: boolean;
  actualStdout: string;
  actualReturnRepr: string | null;
  errorRaw?: string;
  translatedError?: TranslatedTraceback;
}

export interface BossGradeReport {
  allPassed: boolean;
  passedCount: number;
  results: BossTestResult[];
  missingConstructs: RequiredConstruct[];
}

const TIMEOUT_MS = 3500;
/** Máy phòng học yếu hơn nhiều so với máy soạn đề, nên test dữ liệu lớn được chờ lâu hơn */
const LARGE_TEST_TIMEOUT_MS = 6000;
/** Lần đầu phải tải khoảng 10 MB, nên chờ lâu hơn nhiều so với thời gian chạy code */
const LOAD_TIMEOUT_MS = 90_000;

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
  resolve: (res: unknown) => void;
  timerId: number;
  timeoutMs: number;
  isTrace?: boolean;
}

const pendingJobs = new Map<string, PendingJob>();

function failedResult(errorRaw: string, timedOut = false): PythonExecResult {
  return {
    ok: false,
    stdout: '',
    stderr: '',
    returnRepr: null,
    errorRaw,
    errorLine: null,
    missingConstructs: [],
    timedOut,
    translatedError: translateTracebackVi(errorRaw),
  };
}

function failedTraceResult(errorRaw: string, timedOut = false): PythonTraceResult {
  return {
    ok: false,
    steps: [],
    truncated: false,
    stdout: '',
    errorRaw,
    errorLine: null,
    timedOut,
    translatedError: translateTracebackVi(errorRaw),
  };
}

function settleJob(requestId: string, result: unknown) {
  const job = pendingJobs.get(requestId);
  if (!job) return;
  window.clearTimeout(job.timerId);
  pendingJobs.delete(requestId);
  job.resolve(result);
}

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
      if (!job) return;
      window.clearTimeout(job.timerId);
      job.timerId = window.setTimeout(() => {
        // Vòng lặp vô hạn chiếm trọn Worker, chỉ dừng được bằng cách tắt Worker
        const msgText = `TimeoutError: Chương trình chạy quá ${job.timeoutMs / 1000} giây`;
        settleJob(msg.requestId, job.isTrace ? failedTraceResult(msgText, true) : failedResult(msgText, true));
        terminateAndResetWorker('idle');
      }, job.timeoutMs);
      return;
    }
    if (msg.type === 'exec_result') {
      const res = msg.result as PythonExecResult;
      if (!res.ok && res.errorRaw) {
        res.translatedError = translateTracebackVi(res.errorRaw, res.errorLine);
      }
      settleJob(msg.requestId, res);
      if (msg.crashed) terminateAndResetWorker(/EngineLoadError/.test(res.errorRaw) ? 'error' : 'idle');
    }
  };
  w.onerror = () => terminateAndResetWorker('error');
  workerInstance = w;
  return w;
}

function terminateAndResetWorker(nextStatus: PyodideRuntimeStatus) {
  if (workerInstance) {
    workerInstance.terminate();
    workerInstance = null;
  }
  for (const requestId of [...pendingJobs.keys()]) {
    const job = pendingJobs.get(requestId);
    const msgText = 'EngineLoadError: Bộ chạy Python vừa khởi động lại, hãy bấm chạy lần nữa.';
    settleJob(requestId, job?.isTrace ? failedTraceResult(msgText) : failedResult(msgText));
  }
  setStatus(nextStatus);
}

export function warmupPyodide(): void {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return;
  if (currentStatus === 'idle' || currentStatus === 'error') {
    setStatus('loading');
    getWorker().postMessage({ type: 'warmup' });
  }
}

export function runPythonCode(code: string, options: PythonRunOptions = {}): Promise<PythonExecResult> {
  if (typeof Worker === 'undefined') {
    return Promise.resolve(failedResult('EngineLoadError: Trình duyệt không hỗ trợ Web Worker.'));
  }
  const w = getWorker();
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<PythonExecResult>((resolve) => {
    const timerId = window.setTimeout(() => {
      settleJob(requestId, failedResult('EngineLoadError: Tải bộ chạy Python quá lâu.'));
      terminateAndResetWorker('error');
    }, LOAD_TIMEOUT_MS);
    pendingJobs.set(requestId, { resolve: (r) => resolve(r as PythonExecResult), timerId, timeoutMs: options.timeoutMs ?? TIMEOUT_MS });
    w.postMessage({
      type: 'exec',
      requestId,
      code,
      stdin: options.stdin || '',
      callExpr: options.callExpr || null,
      echoPrompt: Boolean(options.echoPrompt),
      mustUse: options.mustUse || [],
      ioFile: options.ioFile || null,
      virtualFiles: options.virtualFiles || null,
    });
  });
}

export function runPythonTrace(
  code: string,
  options: { stdin?: string; maxSteps?: number; ioFile?: string; virtualFiles?: Record<string, string>; timeoutMs?: number } = {},
): Promise<PythonTraceResult> {
  if (typeof Worker === 'undefined') {
    return Promise.resolve(failedTraceResult('EngineLoadError: Trình duyệt không hỗ trợ Web Worker.'));
  }
  const w = getWorker();
  const requestId = `trc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<PythonTraceResult>((resolve) => {
    const timerId = window.setTimeout(() => {
      settleJob(requestId, failedTraceResult('EngineLoadError: Tải bộ chạy Python quá lâu.'));
      terminateAndResetWorker('error');
    }, LOAD_TIMEOUT_MS);
    pendingJobs.set(requestId, { resolve: (r) => resolve(r as PythonTraceResult), timerId, timeoutMs: options.timeoutMs ?? 5000, isTrace: true });
    w.postMessage({
      type: 'trace',
      requestId,
      code,
      stdin: options.stdin || '',
      maxSteps: options.maxSteps ?? 400,
      ioFile: options.ioFile || null,
      virtualFiles: options.virtualFiles || null,
    });
  });
}

/** Dấu cách thừa ở cuối dòng và dòng trống ở cuối bài không làm sai kết quả */
export function normalizeOutput(text: string): string {
  return text
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trimEnd();
}

export function isTestCasePassed(
  tc: BossTestCase,
  res: Pick<PythonExecResult, 'ok' | 'stdout' | 'returnRepr'>,
): boolean {
  if (!res.ok) return false;
  const stdoutOk =
    tc.expectedStdout === undefined || normalizeOutput(res.stdout) === normalizeOutput(tc.expectedStdout);
  const returnOk = tc.expectedReturnRepr === undefined || res.returnRepr === tc.expectedReturnRepr;
  return stdoutOk && returnOk;
}

export async function gradeBossCode(
  code: string,
  { testCases, mustUse = [], ioFile }: Pick<CodeBossExercise, 'testCases' | 'mustUse' | 'ioFile'>,
  run: typeof runPythonCode = runPythonCode,
): Promise<BossGradeReport> {
  const results: BossTestResult[] = [];
  let missingConstructs: RequiredConstruct[] = [];
  let halted = false;

  for (const tc of testCases) {
    if (halted) {
      results.push({ testCase: tc, passed: false, skipped: true, actualStdout: '', actualReturnRepr: null });
      continue;
    }
    const res = await run(code, {
      stdin: tc.stdin,
      callExpr: tc.callExpr,
      mustUse,
      ioFile,
      timeoutMs: tc.isLarge ? LARGE_TEST_TIMEOUT_MS : undefined,
    });
    missingConstructs = res.missingConstructs;
    results.push({
      testCase: tc,
      passed: isTestCasePassed(tc, res),
      tooSlow: Boolean(res.timedOut && tc.isLarge),
      actualStdout: res.stdout.trimEnd(),
      actualReturnRepr: res.returnRepr,
      errorRaw: res.errorRaw || undefined,
      translatedError: res.translatedError,
    });
    // Code bị treo thì các test sau gần như chắc chắn cũng treo: không bắt học sinh chờ thêm
    if (res.timedOut) halted = true;
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    allPassed: testCases.length > 0 && passedCount === testCases.length && missingConstructs.length === 0,
    passedCount,
    results,
    missingConstructs,
  };
}
