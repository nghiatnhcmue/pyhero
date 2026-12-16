import React, { useEffect, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { PLAYGROUND_SAMPLES } from '../data/curriculum/playgroundSamples.ts';
import {
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../lib/pyodide/pythonRunner.ts';
import { NavPlayground3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { CodeEditorBox } from '../components/ui/CodeEditorBox.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const PlaygroundPage: React.FC = () => {
  const [selectedSampleId, setSelectedSampleId] = useState(PLAYGROUND_SAMPLES[0].id);
  const [code, setCode] = useState(PLAYGROUND_SAMPLES[0].code);
  const [stdinText, setStdinText] = useState(PLAYGROUND_SAMPLES[0].stdin);
  const [status, setStatus] = useState<PyodideRuntimeStatus>('idle');
  const [running, setRunning] = useState(false);
  const [execMs, setExecMs] = useState<number | null>(null);
  const [result, setResult] = useState<PythonExecResult | null>(null);

  useEffect(() => {
    const unsub = subscribePyodideStatus(setStatus);
    warmupPyodide();
    return unsub;
  }, []);

  const handleSelectSample = (id: string) => {
    const sample = PLAYGROUND_SAMPLES.find((s) => s.id === id);
    if (!sample) return;
    setSelectedSampleId(sample.id);
    setCode(sample.code);
    setStdinText(sample.stdin);
    setResult(null);
    setExecMs(null);
  };

  const handleRun = async () => {
    setRunning(true);
    const t0 = performance.now();
    const res = await runPythonCode(code, { stdin: stdinText, echoPrompt: true });
    setExecMs(Math.round(performance.now() - t0));
    setResult(res);
    setRunning(false);
  };

  const statusMeta = {
    ready: { dot: 'bg-emerald-500', label: 'Python Engine Sẵn sàng' },
    loading: { dot: 'bg-amber-400 animate-pulse', label: 'Đang tải WebAssembly...' },
    error: { dot: 'bg-rose-500', label: 'Lỗi tải Engine' },
    idle: { dot: 'bg-slate-400', label: 'Sẵn sàng khởi động' },
  }[status];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <NavPlayground3DIcon size={40} className="shrink-0" />
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Sân chơi Python 3 Trực tiếp
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
              Thử nghiệm code tự do ngay trên trình duyệt — tự ngắt sau 3.5 giây nếu vòng lặp vô hạn.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] px-3.5 py-2 text-xs font-extrabold">
          <span className={`h-2.5 w-2.5 rounded-full ${statusMeta.dot}`} />
          <span>{statusMeta.label}</span>
        </div>
      </div>

      {/* Lưới chọn mẫu bài gọn đẹp, KHÔNG dính scrollbar ngang thô */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2.5">
        {PLAYGROUND_SAMPLES.map((sample) => {
          const active = selectedSampleId === sample.id;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(sample.id)}
              className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-50 border-[#58CC02] text-emerald-900 shadow-[0_3px_0_#46A302] dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-100 dark:shadow-[0_3px_0_#064E3B]'
                  : 'bg-white border-slate-200 text-slate-700 shadow-[0_3px_0_#E2E8F0] hover:bg-slate-50 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-200 dark:shadow-[0_3px_0_#090F1A] dark:hover:bg-slate-800'
              }`}
            >
              <span
                className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-black uppercase ${
                  active
                    ? 'bg-[#58CC02] text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {sample.unitLabel}
              </span>
              <div className="mt-1.5 text-xs font-black leading-snug line-clamp-2">{sample.title}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <CodeEditorBox value={code} onChange={setCode} filename="playground.py" minHeightClass="min-h-[300px]" />

          <div className="flex items-center justify-between gap-2">
            <DuoButton
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setCode('print("Xin chào PyHero!")\n');
                setStdinText('');
                setResult(null);
                setExecMs(null);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Xóa trắng
            </DuoButton>
            <DuoButton type="button" variant="green" size="lg" disabled={running} onClick={handleRun}>
              <Play className="h-4 w-4 fill-current" />
              {running ? 'Đang thực thi...' : 'CHẠY PYTHON'}
            </DuoButton>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 space-y-2 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
            <label htmlFor="playground-stdin" className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Dữ liệu nhập input() (mỗi dòng 1 giá trị)
            </label>
            <textarea
              id="playground-stdin"
              rows={3}
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              placeholder="Ví dụ:&#10;10&#10;20"
              className="code-font w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-2.5 font-mono text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] text-slate-100 p-4 min-h-[210px] space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Màn hình Console Output
              </span>
              {execMs !== null && (
                <span className="rounded-lg bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400">
                  {execMs} ms
                </span>
              )}
            </div>
            {!result && (
              <p className="text-sm font-medium text-slate-400">
                Bấm <strong>CHẠY PYTHON</strong> để xem kết quả hoặc thông báo lỗi tiếng Việt tại đây.
              </p>
            )}
            {result?.ok && (
              <pre className="font-mono text-sm text-emerald-300 whitespace-pre-wrap break-words leading-6">
                {result.stdout || '(Chạy xong, không có kết quả in ra)'}
              </pre>
            )}
            {result && !result.ok && (
              <div className="space-y-3">
                {result.stdout && (
                  <pre className="font-mono text-sm text-emerald-300 whitespace-pre-wrap break-words leading-6 max-h-64 overflow-y-auto">
                    {result.stdout}
                  </pre>
                )}
                {result.translatedError && (
                  <div className="rounded-xl bg-rose-950/70 border border-rose-700 p-3 text-xs space-y-1">
                    <div className="font-black text-rose-300">
                      {result.translatedError.titleVi}
                      {result.translatedError.lineNumber !== null && ` • Dòng ${result.translatedError.lineNumber}`}
                    </div>
                    <div className="text-rose-100">{result.translatedError.explanationVi}</div>
                    <div className="text-amber-300 font-bold">
                      Gợi ý sửa: {result.translatedError.suggestionVi}
                    </div>
                  </div>
                )}
                <pre className="font-mono text-xs text-rose-300 whitespace-pre-wrap overflow-x-auto">
                  {result.errorRaw}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
