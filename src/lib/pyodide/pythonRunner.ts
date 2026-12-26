import type { BossTestCase, CodeBossExercise, RequiredConstruct } from '../../types/curriculum.ts';
import type { Trace } from '../trace.ts';
import { translateTracebackVi, type TranslatedTraceback } from './translateTracebackVi.ts';

export type PyodideRuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PythonExecResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  returnRepr: string | null;
  /** Kết quả của hàm bằng đáp án khi so theo giá trị, xem same_value trong pyhero-runtime.py */
  returnMatches?: boolean | null;
  errorRaw: string;
  errorLine: number | null;
  missingConstructs: RequiredConstruct[];
  /** Vị trí các điều kiện trong codeRules mà bài làm chưa đáp ứng */
  brokenRules: number[];
  durationMs?: number;
  outputFiles?: Record<string, string>;
  timedOut?: boolean;
  translatedError?: TranslatedTraceback;
}

export interface PythonRunOptions {
  stdin?: string;
  callExpr?: string;
  /** Giá trị mà callExpr phải trả về, viết theo cú pháp Python */
  expectedReturn?: string;
  /** Hiện lời nhắc của input() và giá trị đã nhập, giống cửa sổ dòng lệnh thật */
  echoPrompt?: boolean;
  mustUse?: RequiredConstruct[];
  /** Giá trị khác cho các biến đề cho sẵn, viết theo cú pháp Python */
  given?: Record<string, string>;
  /** Các điều kiện về cách viết code, xem CodeRule.check */
  codeRules?: string[];
  /** Tên bài khi đề yêu cầu vào ra bằng tệp, ví dụ BAI1 cho BAI1.INP và BAI1.OUT */
  ioFile?: string;
  /** Các tệp ảo tạo sẵn trước khi chạy (VD: { 'DATA.INP': '1 2 3' }) */
  virtualFiles?: Record<string, string>;
  /** Giữ lại các tệp chương trình tạo ra ở lần chạy trước. Mặc định mỗi lần chạy bắt đầu với thư mục sạch */
  keepFiles?: boolean;
  /** Số ký tự được in khi đáp án dài hơn mức thông thường (MAX_OUTPUT_CHARS trong pyhero-runtime.py) */
  maxOutput?: number;
  timeoutMs?: number;
}

/** Vết chạy để xem lại từng bước. Có problem thì chưa có gì để xem: bộ chạy hỏng hoặc chương trình bị treo. */
export type PythonSteps = Trace & { problem?: string };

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

/** Python đọc code không hiểu nên chưa chạy dòng nào */
export const neverStarted = (error?: TranslatedTraceback): boolean =>
  error?.exceptionType === 'SyntaxError' || error?.exceptionType === 'IndentationError';

/** Lỗi chung khiến mọi test cùng dừng một chỗ, chỉ cần nói với học sinh một lần */
export function sharedFailure(results: BossTestResult[]): BossTestResult | null {
  const ran = results.filter((r) => !r.skipped);
  const said = ({ tooSlow, translatedError: e }: BossTestResult) => !tooSlow && e && `${e.titleVi} ${e.lineNumber} ${e.suggestionVi}`;
  return ran.length > 1 && said(ran[0]) && ran.every((r) => said(r) === said(ran[0])) ? ran[0] : null;
}

export interface BossGradeReport {
  allPassed: boolean;
  passedCount: number;
  results: BossTestResult[];
  missingConstructs: RequiredConstruct[];
  /** Lời nhắc của các điều kiện về cách viết chưa đạt */
  brokenRules: string[];
  /** Có khi bộ chạy Python hỏng giữa chừng: chưa chấm được, không phải lỗi của bài làm */
  systemError?: string;
}

const TIMEOUT_MS = 3500;
const STEPS_TIMEOUT_MS = 5000;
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
  /** Giữ lại lời gọi để gửi sang Worker mới nếu Worker cũ bị tắt khi việc này còn đang chờ */
  message: Record<string, unknown>;
  timerId: number;
  timeoutMs: number;
  /** Kết quả trả về khi việc này không chạy được */
  failure: (errorRaw: string, timedOut: boolean) => unknown;
  started: boolean;
}

/** Theo thứ tự gửi đi, cũng là thứ tự Worker lần lượt chạy */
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
    brokenRules: [],
    timedOut,
    translatedError: translateTracebackVi(errorRaw),
  };
}

function failedSteps(errorRaw: string, timedOut = false): PythonSteps {
  const problem = timedOut ? 'Chương trình chạy quá lâu nên không xem từng dòng được.' : errorRaw.replace(/^EngineLoadError:\s*/, '');
  return { steps: [], out: '', problem };
}

/** Lỗi do chưa tải được hoặc hỏng bộ chạy Python, không phải do code của học sinh */
export function engineErrorOf(res: Pick<PythonExecResult, 'ok' | 'errorRaw' | 'timedOut'>): string | null {
  if (res.ok || res.timedOut || !/^EngineLoadError/.test(res.errorRaw)) return null;
  return res.errorRaw.replace(/^EngineLoadError:\s*/, '');
}

function settleJob(requestId: string, result: unknown) {
  const job = pendingJobs.get(requestId);
  if (!job) return;
  window.clearTimeout(job.timerId);
  pendingJobs.delete(requestId);
  job.resolve(result);
}

function failJob(requestId: string, errorRaw: string, timedOut = false) {
  settleJob(requestId, pendingJobs.get(requestId)?.failure(errorRaw, timedOut));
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
      job.started = true;
      window.clearTimeout(job.timerId);
      job.timerId = window.setTimeout(() => {
        // Vòng lặp vô hạn chiếm trọn Worker, chỉ dừng được bằng cách tắt Worker
        failJob(msg.requestId, `TimeoutError: Chương trình chạy quá ${job.timeoutMs / 1000} giây`, true);
        replaceWorker();
      }, job.timeoutMs);
      return;
    }
    if (msg.type === 'exec_result') {
      const res = msg.result as PythonExecResult;
      if (!res.ok && res.errorRaw) {
        res.translatedError = translateTracebackVi(res.errorRaw, res.errorLine);
      }
      settleJob(msg.requestId, res);
      if (!msg.crashed) return;
      if (engineErrorOf(res)) shutDownEngine(res.errorRaw);
      else replaceWorker();
    }
  };
  w.onerror = () => shutDownEngine('EngineLoadError: Bộ chạy Python vừa gặp sự cố, hãy bấm chạy lần nữa.');
  workerInstance = w;
  return w;
}

function stopWorker() {
  if (!workerInstance) return;
  workerInstance.onmessage = null;
  workerInstance.onerror = null;
  workerInstance.terminate();
  workerInstance = null;
}

/** Tắt Worker đang kẹt hoặc hỏng vì một bài, rồi chạy tiếp các việc còn đang chờ bằng Worker mới */
function replaceWorker() {
  stopWorker();
  setStatus('idle');
  for (const [requestId, job] of [...pendingJobs]) {
    if (job.started) failJob(requestId, 'EngineLoadError: Bộ chạy Python vừa khởi động lại, hãy bấm chạy lần nữa.');
    else postJob(job);
  }
}

/** Không tải được bộ chạy thì việc nào đang chờ cũng hỏng theo */
function shutDownEngine(errorRaw: string) {
  stopWorker();
  setStatus('error');
  for (const requestId of [...pendingJobs.keys()]) failJob(requestId, errorRaw);
}

function postJob(job: PendingJob) {
  window.clearTimeout(job.timerId);
  job.timerId = window.setTimeout(
    () => shutDownEngine('EngineLoadError: Tải bộ chạy Python quá lâu.'),
    LOAD_TIMEOUT_MS,
  );
  getWorker().postMessage(job.message);
}

function submitJob<T>(
  type: 'exec' | 'steps' | 'tips',
  payload: Record<string, unknown>,
  timeoutMs: number,
  failure: (errorRaw: string, timedOut: boolean) => T,
): Promise<T> {
  const requestId = `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return new Promise<T>((resolve) => {
    const job: PendingJob = {
      resolve: (r) => resolve(r as T),
      message: { type, requestId, ...payload },
      timerId: 0,
      timeoutMs,
      failure,
      started: false,
    };
    pendingJobs.set(requestId, job);
    postJob(job);
  });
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
  return submitJob<PythonExecResult>(
    'exec',
    {
      code,
      stdin: options.stdin || '',
      callExpr: options.callExpr || null,
      expectedReturn: options.expectedReturn,
      echoPrompt: Boolean(options.echoPrompt),
      mustUse: options.mustUse || [],
      given: options.given || null,
      codeRules: options.codeRules || [],
      ioFile: options.ioFile || null,
      virtualFiles: options.virtualFiles || null,
      keepFiles: Boolean(options.keepFiles),
      maxOutput: options.maxOutput,
    },
    options.timeoutMs ?? TIMEOUT_MS,
    failedResult,
  );
}

/** Chạy code và ghi lại biến, màn hình sau từng dòng */
export async function runPythonSteps(
  code: string,
  options: Pick<PythonRunOptions, 'stdin' | 'ioFile' | 'given' | 'virtualFiles' | 'keepFiles'> & { maxSteps?: number } = {},
): Promise<PythonSteps> {
  if (typeof Worker === 'undefined') return failedSteps('Trình duyệt không hỗ trợ Web Worker.');
  const result = await submitJob<PythonSteps & { errorRaw?: string }>(
    'steps',
    {
      code,
      stdin: options.stdin || '',
      ioFile: options.ioFile || null,
      given: options.given || null,
      virtualFiles: options.virtualFiles || null,
      keepFiles: Boolean(options.keepFiles),
      maxSteps: options.maxSteps,
    },
    STEPS_TIMEOUT_MS,
    failedSteps,
  );
  // Bộ chạy hỏng giữa chừng thì chỉ có lời báo lỗi, không có vết chạy
  return result.errorRaw ? failedSteps(result.errorRaw) : result;
}

export interface CodeTip {
  id: string;
  line: number;
  note: string;
  /** Cách viết được gợi ý, có khi không cần */
  better?: string;
}

/**
 * Góp ý cách viết cho một bài đã chạy đúng, xem public/pyhero-tips.py.
 * unit: đã học tới Unit mấy, để không khuyên dùng thứ chưa học. sample: lời giải mẫu, mẫu viết sao thì không bắt bẻ chỗ đó.
 */
export async function getCodeTips(code: string, unit: number, sample?: string): Promise<CodeTip[]> {
  if (typeof Worker === 'undefined') return [];
  const result = await submitJob<CodeTip[] | { errorRaw: string }>('tips', { code, unit, sample: sample || null }, TIMEOUT_MS, () => []);
  return Array.isArray(result) ? result : [];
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
  res: Pick<PythonExecResult, 'ok' | 'stdout' | 'returnRepr' | 'returnMatches'>,
): boolean {
  if (!res.ok) return false;
  const stdoutOk =
    tc.expectedStdout === undefined || normalizeOutput(res.stdout) === normalizeOutput(tc.expectedStdout);
  const returnOk =
    tc.expectedReturnRepr === undefined || res.returnRepr === tc.expectedReturnRepr || res.returnMatches === true;
  return stdoutOk && returnOk;
}

/** Cách chạy một test khi chấm: dữ liệu vào, thời gian chờ và độ dài kết quả được phép của riêng test đó */
export function runOptionsFor(tc: BossTestCase): PythonRunOptions {
  return {
    stdin: tc.stdin,
    callExpr: tc.callExpr,
    expectedReturn: tc.expectedReturnRepr,
    given: tc.given,
    // Test nhiều truy vấn có đáp án rất dài, bài làm đúng phải in được hết
    maxOutput: 2 * (tc.expectedStdout?.length ?? 0),
    timeoutMs: tc.isLarge ? LARGE_TEST_TIMEOUT_MS : undefined,
  };
}

export async function gradeBossCode(
  code: string,
  { testCases, mustUse = [], codeRules = [], ioFile }: Pick<CodeBossExercise, 'testCases' | 'mustUse' | 'codeRules' | 'ioFile'>,
  run: typeof runPythonCode = runPythonCode,
): Promise<BossGradeReport> {
  const results: BossTestResult[] = [];
  let missingConstructs: RequiredConstruct[] = [];
  let brokenRules: string[] = [];
  let halted = false;
  let systemError: string | undefined;

  for (const tc of testCases) {
    if (halted) {
      results.push({ testCase: tc, passed: false, skipped: true, actualStdout: '', actualReturnRepr: null });
      continue;
    }
    const res = await run(code, { ...runOptionsFor(tc), mustUse, codeRules: codeRules.map((r) => r.check), ioFile });
    const engineError = engineErrorOf(res);
    if (engineError) {
      systemError = engineError;
      break;
    }
    missingConstructs = res.missingConstructs;
    brokenRules = res.brokenRules.map((i) => codeRules[i].message);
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
    allPassed:
      testCases.length > 0 &&
      passedCount === testCases.length &&
      missingConstructs.length === 0 &&
      brokenRules.length === 0,
    passedCount,
    results,
    missingConstructs,
    brokenRules,
    systemError,
  };
}
