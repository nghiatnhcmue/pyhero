import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPlus,
  Play,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  normalizeOutput,
  runPythonCode,
  type PythonExecResult,
} from '../../lib/pyodide/pythonRunner.ts';
import { DuoButton } from '../ui/DuoButton.tsx';

export interface PlaygroundTestCase {
  id: string;
  label: string;
  input: string;
  expected: string;
}

interface TestRunRecord {
  passed: boolean;
  ok: boolean;
  actual: string;
  durationMs: number;
  trailingDiff: boolean;
  result: PythonExecResult;
}

interface PlaygroundTestRunnerProps {
  code: string;
  ioFile: string;
  useFileMode: boolean;
  otherFiles: Record<string, string>;
  currentStdin: string;
  tests: PlaygroundTestCase[];
  onTestsChange: React.Dispatch<React.SetStateAction<PlaygroundTestCase[]>>;
  onTryInput: (tc: PlaygroundTestCase) => void;
}

function makeTestId() {
  return `tc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export const PlaygroundTestRunner: React.FC<PlaygroundTestRunnerProps> = ({
  code,
  ioFile,
  useFileMode,
  otherFiles,
  currentStdin,
  tests,
  onTestsChange,
  onTryInput,
}) => {
  const [runningAll, setRunningAll] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [records, setRecords] = useState<Record<string, TestRunRecord>>({});
  /** Tăng lên mỗi khi code đổi, để kết quả chấm của code cũ không hiện lên code mới */
  const codeVersion = useRef(0);

  useEffect(() => {
    codeVersion.current += 1;
    setRecords({});
    setNotice(null);
  }, [code, ioFile, useFileMode, otherFiles]);

  const runWith = (stdin: string) =>
    runPythonCode(code, {
      stdin,
      echoPrompt: false,
      ioFile: useFileMode && ioFile.trim() ? ioFile.trim() : undefined,
      virtualFiles: Object.keys(otherFiles).length > 0 ? otherFiles : undefined,
    });

  const addTest = (input: string, expected: string) =>
    onTestsChange((prev) => [...prev, { id: makeTestId(), label: `Test #${prev.length + 1}`, input, expected }]);

  // Chạy lại đúng như lúc chấm: màn hình có cả lời nhắc của input() nên không dùng làm đáp án được
  const addFromCurrent = async () => {
    setCapturing(true);
    setNotice(null);
    const res = await runWith(currentStdin);
    setCapturing(false);
    if (res.ok) addTest(currentStdin, normalizeOutput(res.stdout));
    else setNotice(`Chưa lấy được kết quả vì code đang lỗi: ${res.translatedError?.titleVi ?? res.errorRaw}`);
  };

  const updateTest = (id: string, patch: Partial<PlaygroundTestCase>) => {
    onTestsChange((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    // Đổi tên test thì kết quả chấm vẫn đúng, đổi dữ liệu thì phải chấm lại
    if (patch.input === undefined && patch.expected === undefined) return;
    setRecords(({ [id]: _old, ...rest }) => rest);
  };

  const removeTest = (id: string) => {
    onTestsChange((prev) => prev.filter((t) => t.id !== id));
    setRecords(({ [id]: _old, ...rest }) => rest);
  };

  const runAllTests = async () => {
    if (tests.length === 0) return;
    const version = codeVersion.current;
    setRunningAll(true);
    setRecords({});
    for (const tc of tests) {
      const t0 = performance.now();
      const res = await runWith(tc.input);
      if (codeVersion.current !== version) break;
      const durationMs = res.durationMs ?? Math.round(performance.now() - t0);
      const passed = res.ok && normalizeOutput(res.stdout) === normalizeOutput(tc.expected);
      const trailingDiff = passed && res.stdout.trimEnd() !== tc.expected.trimEnd();
      setRecords((prev) => ({
        ...prev,
        [tc.id]: { passed, ok: res.ok, actual: res.stdout, durationMs, trailingDiff, result: res },
      }));
    }
    setRunningAll(false);
  };

  const evaluated = tests.map((t) => records[t.id]).filter(Boolean);
  const passedCount = evaluated.filter((r) => r.passed).length;
  const totalMs = Math.round(evaluated.reduce((sum, r) => sum + r.durationMs, 0) * 10) / 10;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <DuoButton type="button" variant="outline" size="sm" onClick={() => addTest('', '')}>
            <Plus className="h-3.5 w-3.5" /> Thêm test
          </DuoButton>
          <button
            type="button"
            onClick={() => void addFromCurrent()}
            disabled={capturing || runningAll || !code.trim()}
            title="Chạy code với dữ liệu nhập hiện tại rồi lấy kết quả làm đáp án"
            className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-2xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
          >
            <ClipboardPlus className="h-3.5 w-3.5 text-sky-500" /> {capturing ? 'Đang chạy...' : 'Lấy kết quả hiện tại'}
          </button>
        </div>

        <DuoButton
          type="button"
          variant="green"
          size="sm"
          disabled={runningAll || tests.length === 0}
          onClick={() => void runAllTests()}
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {runningAll ? 'Đang chấm...' : `Chạy ${tests.length} test`}
        </DuoButton>
      </div>

      {notice && (
        <p role="alert" className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 text-2xs font-bold text-rose-800 dark:text-rose-200">
          {notice}
        </p>
      )}

      {useFileMode && ioFile.trim() && (
        <div className="text-2xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl px-3 py-1.5">
          Đang chấm bằng tệp: <code className="font-mono">{ioFile.trim()}.INP</code> →{' '}
          <code className="font-mono">{ioFile.trim()}.OUT</code>
        </div>
      )}

      {evaluated.length > 0 && (
        <div
          className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-black ${
            passedCount === tests.length && evaluated.length === tests.length
              ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-600 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-200'
          }`}
        >
          <span>
            Kết quả: {passedCount} / {tests.length} ĐẠT
          </span>
          <span className="font-mono text-2xs">Tổng {totalMs} ms</span>
        </div>
      )}

      {tests.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-5 text-center space-y-1.5">
          <p className="text-xs font-black text-slate-700 dark:text-slate-200">
            Chưa có test nào
          </p>
          <p className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
            Tự nghĩ dữ liệu vào và kết quả đúng của nó, hoặc bấm <strong>Lấy kết quả hiện tại</strong>. Mỗi lần sửa code, chấm lại cả loạt để biết có làm hỏng chỗ nào không.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {tests.map((tc) => {
            const rec = records[tc.id];
            const expLines = normalizeOutput(tc.expected).split('\n');
            const actLines = rec ? normalizeOutput(rec.actual).split('\n') : [];
            const maxLines = Math.max(expLines.length, actLines.length);

            return (
              <div
                key={tc.id}
                className={`rounded-2xl border-2 p-3 space-y-2 ${
                  !rec
                    ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E]'
                    : rec.passed
                      ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 dark:border-emerald-600'
                      : 'border-rose-300 bg-rose-50/40 dark:bg-rose-950/20 dark:border-rose-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {rec ? (
                      rec.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                      )
                    ) : null}
                    <input
                      aria-label="Tên test"
                      value={tc.label}
                      onChange={(e) => updateTest(tc.id, { label: e.target.value })}
                      className="min-w-0 flex-1 bg-transparent text-xs font-black text-slate-800 dark:text-slate-100 focus:outline-none border-b border-transparent focus:border-sky-400"
                    />
                    {rec && (
                      <span
                        className={`shrink-0 rounded-md px-1.5 py-0.5 text-2xs font-black ${
                          rec.passed
                            ? 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-200/80 text-rose-900 dark:bg-rose-900 dark:text-rose-200'
                        }`}
                      >
                        {rec.passed ? 'ĐẠT' : rec.ok ? 'SAI' : 'LỖI'} • {rec.durationMs} ms
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTryInput(tc)}
                      title="Đưa dữ liệu này sang khung Kết quả để chạy thử"
                      className="rounded-lg p-2 -my-1 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTest(tc.id)}
                      title="Xóa test"
                      className="rounded-lg p-2 -my-1 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-2xs font-black text-slate-600 dark:text-slate-300 mb-0.5">
                      Dữ liệu vào
                    </label>
                    <textarea
                      aria-label={`Dữ liệu vào của ${tc.label}`}
                      rows={2}
                      value={tc.input}
                      onChange={(e) => updateTest(tc.id, { input: e.target.value })}
                      className="code-font w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-1.5 font-mono text-xs focus:outline-none focus:border-sky-500"
                    />
                  </div>
                  <div>
                    <label className="block text-2xs font-black text-slate-600 dark:text-slate-300 mb-0.5">
                      Mong đợi
                    </label>
                    <textarea
                      aria-label={`Kết quả mong đợi của ${tc.label}`}
                      rows={2}
                      value={tc.expected}
                      onChange={(e) => updateTest(tc.id, { expected: e.target.value })}
                      className="code-font w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-1.5 font-mono text-xs focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {rec?.trailingDiff && (
                  <p className="text-2xs font-bold text-slate-500 dark:text-slate-400">
                    Dấu cách và dòng trống thừa ở cuối không bị tính là sai.
                  </p>
                )}

                {rec && !rec.ok && (
                  <div className="rounded-xl bg-[#0F172A] p-2.5 text-2xs space-y-1">
                    {rec.result.translatedError && (
                      <div className="font-bold text-rose-300">
                        {rec.result.translatedError.titleVi}
                        {rec.result.translatedError.lineNumber !== null &&
                          ` • Dòng ${rec.result.translatedError.lineNumber}`}
                      </div>
                    )}
                    <pre className="font-mono text-rose-300/90 whitespace-pre-wrap overflow-x-auto">
                      {rec.result.errorRaw}
                    </pre>
                  </div>
                )}

                {rec && rec.ok && !rec.passed && (
                  <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-[#0F172A] overflow-hidden">
                    <div className="grid grid-cols-2 px-2.5 py-1 text-2xs font-black uppercase bg-slate-900 border-b border-slate-800 text-slate-400">
                      <span>Mong đợi</span>
                      <span>Thực tế</span>
                    </div>
                    <div className="max-h-32 overflow-y-auto divide-y divide-slate-800/80 font-mono text-2xs">
                      {Array.from({ length: maxLines }, (_, idx) => {
                        const eLine = expLines[idx] ?? '';
                        const aLine = actLines[idx] ?? '';
                        const same = eLine === aLine;
                        return (
                          <div
                            key={idx}
                            className={`grid grid-cols-2 ${same ? '' : 'bg-rose-950/50'}`}
                          >
                            <div className={`px-2 py-0.5 whitespace-pre-wrap break-words ${same ? 'text-slate-400' : 'text-emerald-300'}`}>
                              <span className="text-slate-400 mr-1 select-none">{idx + 1}</span>
                              {eLine || (idx < expLines.length ? '(dòng trống)' : '(không có)')}
                            </div>
                            <div className={`px-2 py-0.5 whitespace-pre-wrap break-words border-l border-slate-800 ${same ? 'text-slate-400' : 'text-rose-300'}`}>
                              {aLine || (idx < actLines.length ? '(dòng trống)' : '(không có)')}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
