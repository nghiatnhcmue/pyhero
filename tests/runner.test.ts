import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PythonExecResult } from '../src/lib/pyodide/pythonRunner.ts';

type Message = Record<string, any>;

/** Web Worker giả: ghi lại lời gọi, test tự quyết định khi nào trả lời */
class FakeWorker {
  static all: FakeWorker[] = [];
  sent: Message[] = [];
  terminated = false;
  onmessage: ((event: { data: Message }) => void) | null = null;
  onerror: (() => void) | null = null;

  constructor() {
    FakeWorker.all.push(this);
  }
  postMessage(message: Message) {
    this.sent.push(message);
  }
  terminate() {
    this.terminated = true;
  }
  /** Trả lời lời gọi thứ i */
  reply(i: number, data: Message) {
    this.onmessage?.({ data: { requestId: this.sent[i].requestId, ...data } });
  }
}

const result = (over: Partial<PythonExecResult> = {}): PythonExecResult => ({
  ok: true,
  stdout: '',
  stderr: '',
  returnRepr: null,
  errorRaw: '',
  errorLine: null,
  missingConstructs: [], brokenRules: [],
  ...over,
});
const LOAD_ERROR = 'EngineLoadError: Không thể tải bộ chạy Python (Pyodide).';

describe('Hàng đợi chạy Python', () => {
  let runner: typeof import('../src/lib/pyodide/pythonRunner.ts');

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
    vi.stubGlobal('Worker', FakeWorker);
    vi.resetModules();
    FakeWorker.all = [];
    runner = await import('../src/lib/pyodide/pythonRunner.ts');
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('một bài bị treo thì chỉ bài đó quá giờ, bài đang chờ được chạy tiếp bằng Worker mới', async () => {
    const hang = runner.runPythonCode('while True: pass');
    const next = runner.runPythonCode('print(2)');
    const [first] = FakeWorker.all;
    first.reply(0, { type: 'exec_started' });
    vi.advanceTimersByTime(3500);
    expect(await hang).toMatchObject({ ok: false, timedOut: true });
    expect(first.terminated).toBe(true);

    const second = FakeWorker.all[1];
    expect(second.sent.map((m) => m.code)).toEqual(['print(2)']);
    second.reply(0, { type: 'exec_started' });
    second.reply(0, { type: 'exec_result', result: result({ stdout: '2\n' }) });
    expect(await next).toMatchObject({ ok: true, stdout: '2\n' });
  });

  it('không tải được bộ chạy thì mọi bài đang chờ đều báo lỗi hệ thống, lần sau thử tải lại', async () => {
    const jobs = [runner.runPythonCode('print(1)'), runner.runPythonCode('print(2)')];
    FakeWorker.all[0].reply(0, { type: 'exec_result', crashed: true, result: result({ ok: false, errorRaw: LOAD_ERROR }) });
    const done = await Promise.all(jobs);
    expect(done.map(runner.engineErrorOf)).toEqual(Array(2).fill('Không thể tải bộ chạy Python (Pyodide).'));

    const again = runner.runPythonCode('print(3)');
    FakeWorker.all[1].reply(0, { type: 'exec_result', result: result({ stdout: '3\n' }) });
    expect(runner.engineErrorOf(await again)).toBeNull();
  });

  it('lỗi hoặc quá giờ của bài làm không bị coi là lỗi hệ thống', () => {
    expect(runner.engineErrorOf(result({ ok: false, errorRaw: 'NameError: name \'x\' is not defined' }))).toBeNull();
    expect(runner.engineErrorOf(result({ ok: false, timedOut: true, errorRaw: 'TimeoutError: quá giờ' }))).toBeNull();
  });

  it('Ải Boss: bộ chạy hỏng giữa chừng thì báo chưa chấm được, không tính là làm sai', async () => {
    const testCases = [1, 2, 3].map((n) => ({ id: `t${n}`, label: `Test ${n}`, stdin: String(n), expectedStdout: String(n) }));
    const report = await runner.gradeBossCode('print(input())', { testCases }, async (_code, options) =>
      options?.stdin === '1' ? result({ stdout: '1\n' }) : result({ ok: false, errorRaw: LOAD_ERROR }),
    );
    expect(report).toMatchObject({ allPassed: false, passedCount: 1, systemError: 'Không thể tải bộ chạy Python (Pyodide).' });
    expect(report.results).toHaveLength(1);
  });

  it('mỗi test được chạy đúng cách: giá trị cho sẵn, đáp án, thời gian chờ và độ dài kết quả của riêng test đó', async () => {
    const answer = 'x'.repeat(30_000);
    const tests = [
      { id: 't1', label: 'Đổi biến', given: { gia: '7' }, expectedStdout: '14' },
      { id: 't2', label: 'Gọi hàm', callExpr: 'f(2)', expectedReturnRepr: '4' },
      { id: 't3', label: 'Đáp án dài', stdin: '1', expectedStdout: answer, isLarge: true },
    ];
    const [byGiven, byCall, long] = tests.map(runner.runOptionsFor);
    expect(byGiven).toMatchObject({ given: { gia: '7' }, timeoutMs: undefined });
    expect(byCall).toMatchObject({ callExpr: 'f(2)', expectedReturn: '4' });
    expect(long.maxOutput).toBeGreaterThan(answer.length);
    expect(long.timeoutMs).toBeGreaterThan(3500);

    // Các lựa chọn này phải tới được Worker
    void runner.runPythonCode('print(1)', { ...long, codeRules: ["calls('print') == 1"] });
    expect(FakeWorker.all[0].sent[0]).toMatchObject({ stdin: '1', maxOutput: long.maxOutput, codeRules: ["calls('print') == 1"] });
  });

  it('bộ chạy sập vì đệ quy quá sâu: Worker thật vẫn trả về kết quả chấm được, báo đúng lỗi đệ quy', async () => {
    const replies: Message[] = [];
    const self: Message = { postMessage: (m: Message) => replies.push(m) };
    const crash = Object.assign(
      () => {
        throw new RangeError('Maximum call stack size exceeded');
      },
      { destroy() {} },
    );
    const pyodide = { runPython() {}, toPy: () => ({ destroy() {} }), globals: { get: () => crash } };
    const source = readFileSync('public/pyodide-worker.js', 'utf-8');
    new Function('self', 'loadPyodide', 'fetch', source)(self, async () => pyodide, async () => ({ ok: true, text: async () => '' }));

    const grading = runner.gradeBossCode('...', { testCases: [{ id: 't1', label: 'Test 1', stdin: '', expectedStdout: '1' }] });
    const [page] = FakeWorker.all;
    await self.onmessage({ data: page.sent[0] });
    for (const data of replies) page.onmessage?.({ data });
    const report = await grading;
    expect(report).toMatchObject({ allPassed: false, passedCount: 0, brokenRules: [], systemError: undefined });
    expect(report.results[0].translatedError?.exceptionType).toBe('RecursionError');
  });

  it('đúng hết test nhưng viết sai cách đề yêu cầu thì chưa đạt, kèm lời nhắc của điều kiện đó', async () => {
    const exercise = {
      testCases: [{ id: 't1', label: 'Test 1', stdin: '1', expectedStdout: '1' }],
      codeRules: [
        { check: "uses('loop')", message: 'Cần dùng vòng lặp.' },
        { check: "not mentions('sum')", message: 'Không dùng sum().' },
      ],
    };
    const grade = (brokenRules: number[]) =>
      runner.gradeBossCode('...', exercise, async () => result({ stdout: '1\n', brokenRules }));
    expect(await grade([])).toMatchObject({ allPassed: true, brokenRules: [] });
    expect(await grade([1])).toMatchObject({ allPassed: false, passedCount: 1, brokenRules: ['Không dùng sum().'] });
  });

  it('hàm trả về đúng giá trị nhưng viết khác đáp án vẫn đạt', () => {
    const test = { id: 't1', label: 'Test 1', callExpr: 'f()', expectedReturnRepr: '0.3' };
    const passes = (returnMatches: boolean) =>
      runner.isTestCasePassed(test, result({ returnRepr: '0.30000000000000004', returnMatches }));
    expect([passes(true), passes(false)]).toEqual([true, false]);
  });
});
