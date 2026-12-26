import React, { useState } from 'react';
import { ArrowDownToLine, CheckCircle2, Gauge, Play, XCircle } from 'lucide-react';
import { BENCHMARK_PRESETS } from '../../data/playground/benchmarkPresets.ts';
import { normalizeOutput, runPythonCode } from '../../lib/pyodide/pythonRunner.ts';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

interface PlaygroundBenchmarkProps {
  mainCode: string;
  mainFilename: string;
}

interface BenchResult {
  msA: number | null;
  msB: number | null;
  outA: string;
  outB: string;
  errA: string;
  errB: string;
  match: boolean;
}

function median(values: number[]): number {
  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Chênh dưới 10% chỉ là dao động của máy, không kết luận cách nào nhanh hơn */
function speedLabel(msA: number, msB: number): string {
  const ratio = Math.max(msA, msB) / Math.min(msA, msB);
  if (ratio < 1.1) return 'Hai cách nhanh ngang nhau';
  return `Cách ${msA > msB ? 'B' : 'A'} nhanh hơn ${ratio.toFixed(1)}×`;
}

export const PlaygroundBenchmark: React.FC<PlaygroundBenchmarkProps> = ({
  mainCode,
  mainFilename,
}) => {
  const initial = BENCHMARK_PRESETS[0];
  const [presetId, setPresetId] = useState(initial.id);
  const [labelA, setLabelA] = useState(initial.labelA);
  const [codeA, setCodeA] = useState(initial.codeA);
  const [labelB, setLabelB] = useState(initial.labelB);
  const [codeB, setCodeB] = useState(initial.codeB);
  const [stdinText, setStdinText] = useState(initial.stdin);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<BenchResult | null>(null);

  const selectPreset = (id: string) => {
    const p = BENCHMARK_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setLabelA(p.labelA);
    setCodeA(p.codeA);
    setLabelB(p.labelB);
    setCodeB(p.codeB);
    setStdinText(p.stdin);
    setResult(null);
  };

  const measureOne = async (code: string, tag: string) => {
    // Lần chạy đầu thường chậm hơn nên không tính
    setProgress(`Đang chạy thử ${tag}...`);
    const warm = await runPythonCode(code, { stdin: stdinText, echoPrompt: false, timeoutMs: 5000 });
    if (!warm.ok) return { ms: null as number | null, out: '', err: warm.errorRaw || 'Lỗi chạy code' };

    const samples: number[] = [];
    for (let i = 1; i <= 3; i++) {
      setProgress(`Đang đo ${tag} (${i}/3)...`);
      const t0 = performance.now();
      const r = await runPythonCode(code, { stdin: stdinText, echoPrompt: false, timeoutMs: 5000 });
      if (!r.ok) return { ms: null as number | null, out: '', err: r.errorRaw || 'Lỗi chạy code' };
      samples.push(r.durationMs ?? performance.now() - t0);
    }
    return { ms: Math.round(median(samples) * 100) / 100, out: warm.stdout, err: '' };
  };

  const runBench = async () => {
    setRunning(true);
    setResult(null);
    const a = await measureOne(codeA, 'Cách A');
    const b = await measureOne(codeB, 'Cách B');
    const match = !a.err && !b.err && normalizeOutput(a.out) === normalizeOutput(b.out);
    setResult({
      msA: a.ms,
      msB: b.ms,
      outA: a.out,
      outB: b.out,
      errA: a.err,
      errB: b.err,
      match,
    });
    setProgress('');
    setRunning(false);
  };

  const maxMs = Math.max(result?.msA ?? 0, result?.msB ?? 0, 0.01);
  const fasterLabel =
    result?.msA !== null &&
    result?.msB !== null &&
    result?.msA !== undefined &&
    result?.msB !== undefined &&
    result.msA > 0 &&
    result.msB > 0
      ? speedLabel(result.msA, result.msB)
      : null;

  return (
    <div className="space-y-3">
      {/* Chọn cặp mẫu */}
      <div className="flex flex-wrap gap-1.5">
        {BENCHMARK_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p.id)}
            className={`rounded-xl border-2 px-2.5 py-1 text-2xs font-black transition-all cursor-pointer ${
              presetId === p.id
                ? 'border-sky-500 bg-sky-50 text-sky-900 dark:bg-sky-950/50 dark:text-sky-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 dark:border-slate-700 dark:bg-[#131F2E] dark:text-slate-300'
            }`}
          >
            {p.title.split(':')[0]}
          </button>
        ))}
      </div>

      {/* Dữ liệu test chung */}
      <div className="space-y-1">
        <label className="block text-2xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Dữ liệu vào, dùng chung cho cả hai cách
        </label>
        <textarea
          aria-label="Dữ liệu vào, dùng chung cho cả hai cách"
          rows={2}
          value={stdinText}
          onChange={(e) => setStdinText(e.target.value)}
          className="code-font w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-2 font-mono text-xs focus:outline-none focus:border-sky-500"
        />
      </div>

      {/* So sánh code A và B */}
      <div className="grid grid-cols-1 gap-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-2xs font-black text-rose-700 dark:text-rose-300 truncate">{labelA}</span>
            <button
              type="button"
              onClick={() => {
                setCodeA(mainCode);
                setLabelA(`Cách A — ${mainFilename}`);
                setResult(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-2 py-1.5 text-2xs font-black text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
            >
              <ArrowDownToLine className="h-3 w-3" /> Lấy code đang viết
            </button>
          </div>
          <CodeEditorBox
            value={codeA}
            onChange={setCodeA}
            filename="solution_A.py"
            minHeightClass="min-h-[145px]"
            maxHeightClass="max-h-[210px]"
          />
        </div>

        <div className="space-y-1">
          <span className="block text-2xs font-black text-emerald-700 dark:text-emerald-300 truncate">
            {labelB}
          </span>
          <CodeEditorBox
            value={codeB}
            onChange={setCodeB}
            filename="solution_B.py"
            minHeightClass="min-h-[145px]"
            maxHeightClass="max-h-[210px]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-2xs font-bold text-slate-500 dark:text-slate-400">
          {progress || 'Mỗi cách được đo 3 lần, lấy kết quả ở giữa.'}
        </span>
        <DuoButton type="button" variant="blue" size="sm" disabled={running} onClick={() => void runBench()}>
          <Play className="h-3.5 w-3.5 fill-current" />
          {running ? 'Đang đo...' : 'Chạy so tốc độ'}
        </DuoButton>
      </div>

      {/* Kết quả biểu đồ */}
      {result && (
        <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-100">
              <Gauge className="h-4 w-4 text-sky-500" /> Kết quả đo tốc độ
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {fasterLabel && result.match && (
                <span className="rounded-lg bg-emerald-700 text-white px-2 py-0.5 text-2xs font-black">
                  {fasterLabel}
                </span>
              )}
              {!result.errA && !result.errB && (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-2xs font-black ${
                    result.match
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200'
                  }`}
                >
                  {result.match ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {result.match ? 'Khớp kết quả' : 'Lệch kết quả'}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Bar A */}
            <div className="space-y-1">
              <div className="flex justify-between text-2xs font-bold">
                <span className="text-slate-700 dark:text-slate-200 truncate pr-2">{labelA}</span>
                <span className="font-mono font-black text-rose-600 dark:text-rose-300 shrink-0">
                  {result.errA ? 'Lỗi' : `${result.msA?.toFixed(2)} ms`}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-500"
                  style={{ width: result.msA !== null ? `${Math.max(4, (result.msA / maxMs) * 100)}%` : '0%' }}
                />
              </div>
              {result.errA && (
                <pre className="rounded-lg bg-[#0F172A] p-2 font-mono text-2xs text-rose-300 whitespace-pre-wrap">
                  {result.errA}
                </pre>
              )}
            </div>

            {/* Bar B */}
            <div className="space-y-1">
              <div className="flex justify-between text-2xs font-bold">
                <span className="text-slate-700 dark:text-slate-200 truncate pr-2">{labelB}</span>
                <span className="font-mono font-black text-emerald-700 dark:text-emerald-300 shrink-0">
                  {result.errB ? 'Lỗi' : `${result.msB?.toFixed(2)} ms`}
                </span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-400 transition-all duration-500"
                  style={{ width: result.msB !== null ? `${Math.max(4, (result.msB / maxMs) * 100)}%` : '0%' }}
                />
              </div>
              {result.errB && (
                <pre className="rounded-lg bg-[#0F172A] p-2 font-mono text-2xs text-rose-300 whitespace-pre-wrap">
                  {result.errB}
                </pre>
              )}
            </div>
          </div>

          {!result.errA && !result.errB && (
            <div className="grid grid-cols-2 gap-2 pt-1 text-2xs">
              <div className="rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-2">
                <span className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Cách A in ra</span>
                <pre className="font-mono text-slate-700 dark:text-slate-200 truncate">{result.outA.trim() || '(trống)'}</pre>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-2">
                <span className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400">Cách B in ra</span>
                <pre className="font-mono text-slate-700 dark:text-slate-200 truncate">{result.outB.trim() || '(trống)'}</pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
