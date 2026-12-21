import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import type { PythonTraceResult, TraceFrame, TraceVarValue } from '../../lib/pyodide/pythonRunner.ts';
import { DuoButton } from '../ui/DuoButton.tsx';

interface PlaygroundDebuggerProps {
  trace: PythonTraceResult | null;
  running: boolean;
  stepIndex: number;
  onStepChange: (idx: number) => void;
  onJumpToLine: (line: number) => void;
  onRunTrace: () => void;
}

const EVENT_META = {
  line: { label: 'Dòng', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200' },
  call: { label: 'Gọi hàm', cls: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200' },
  return: { label: 'Trả về', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200' },
  exception: { label: 'Ngoại lệ', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200' },
} as const;

const SPEED_OPTIONS = [
  { label: '1×', ms: 650 },
  { label: '2×', ms: 320 },
  { label: '4×', ms: 140 },
];

function renderVarValue(v: TraceVarValue) {
  if (v.kind === 'seq' && Array.isArray(v.items)) {
    const seqItems = v.items as string[];
    const extra = (v.size ?? seqItems.length) - seqItems.length;
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {seqItems.length === 0 ? (
          <span className="font-mono text-[11px] text-slate-400">{v.repr}</span>
        ) : (
          seqItems.map((item, idx) => (
            <div
              key={idx}
              className="inline-flex flex-col items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 min-w-[1.6rem]"
            >
              <span className="text-[9px] font-bold text-slate-400 leading-none">{idx}</span>
              <span className="font-mono text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-tight break-all">
                {item}
              </span>
            </div>
          ))
        )}
        {extra > 0 && (
          <span className="self-center rounded-md bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
            +{extra} nữa
          </span>
        )}
      </div>
    );
  }

  if (v.kind === 'dict' && Array.isArray(v.items)) {
    const entries = v.items as Array<[string, string]>;
    const extra = (v.size ?? entries.length) - entries.length;
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {entries.length === 0 ? (
          <span className="font-mono text-[11px] text-slate-400">{'{}'}</span>
        ) : (
          entries.map((pair, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-md border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 px-1.5 py-0.5 font-mono text-[11px]"
            >
              <span className="font-bold text-sky-700 dark:text-sky-300">{String(pair[0])}</span>
              <span className="text-slate-400">→</span>
              <span className="text-slate-800 dark:text-slate-100">{String(pair[1])}</span>
            </span>
          ))
        )}
        {extra > 0 && (
          <span className="self-center rounded-md bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
            +{extra} cặp
          </span>
        )}
      </div>
    );
  }

  if (v.kind === 'set' && Array.isArray(v.items)) {
    const setItems = v.items as string[];
    const extra = (v.size ?? setItems.length) - setItems.length;
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {setItems.length === 0 ? (
          <span className="font-mono text-[11px] text-slate-400">set()</span>
        ) : (
          setItems.map((item, idx) => (
            <span
              key={idx}
              className="rounded-full border border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/40 px-2 py-0.5 font-mono text-[11px] font-bold text-violet-800 dark:text-violet-200"
            >
              {item}
            </span>
          ))
        )}
        {extra > 0 && (
          <span className="self-center rounded-md bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
            +{extra}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="mt-0.5 font-mono text-xs font-bold text-slate-900 dark:text-emerald-200 break-words">
      {v.repr}
    </div>
  );
}

export const PlaygroundDebugger: React.FC<PlaygroundDebuggerProps> = ({
  trace,
  running,
  stepIndex,
  onStepChange,
  onJumpToLine,
  onRunTrace,
}) => {
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(SPEED_OPTIONS[0].ms);

  const totalSteps = trace?.steps.length ?? 0;
  const clampedIdx = totalSteps > 0 ? Math.min(Math.max(0, stepIndex), totalSteps - 1) : 0;
  const currentStep = totalSteps > 0 ? trace!.steps[clampedIdx] : null;
  const prevStep = clampedIdx > 0 ? trace!.steps[clampedIdx - 1] : null;

  useEffect(() => {
    setPlaying(false);
  }, [trace]);

  useEffect(() => {
    if (!playing || totalSteps === 0) return;
    if (clampedIdx >= totalSteps - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      onStepChange(Math.min(totalSteps - 1, clampedIdx + 1));
    }, speedMs);
    return () => window.clearInterval(id);
  }, [playing, clampedIdx, totalSteps, speedMs, onStepChange]);

  const prevFrameMap = useMemo(() => {
    const map = new Map<string, TraceFrame>();
    if (!prevStep) return map;
    prevStep.frames.forEach((f, idx) => map.set(`${idx}:${f.name}`, f));
    return map;
  }, [prevStep]);

  if (running) {
    return (
      <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-8 text-center space-y-2">
        <div className="mx-auto h-8 w-8 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
        <div className="text-sm font-black text-slate-700 dark:text-slate-200">
          Đang ghi vết từng bước thực thi...
        </div>
      </div>
    );
  }

  if (!trace) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-[#0F172A]/60 p-6 text-center space-y-3">
        <Bug className="h-9 w-9 mx-auto text-amber-500" />
        <div className="space-y-1">
          <p className="text-sm font-black text-slate-800 dark:text-slate-100">
            Trình gỡ lỗi trực quan (Visual Debugger)
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Xem từng dòng code được chạy, giá trị biến thay đổi, cấu trúc list / dict / set và ngăn xếp đệ quy theo thời gian thực.
          </p>
        </div>
        <DuoButton type="button" variant="amber" size="sm" onClick={onRunTrace}>
          <Bug className="h-4 w-4" /> Bắt đầu chạy từng bước
        </DuoButton>
      </div>
    );
  }

  if (totalSteps === 0 && !trace.ok) {
    return (
      <div className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-black text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4" /> Không thể ghi vết chương trình
          </span>
          {trace.errorLine && (
            <button
              type="button"
              onClick={() => onJumpToLine(trace.errorLine!)}
              className="rounded-lg bg-rose-200 dark:bg-rose-900 px-2 py-0.5 text-[11px] font-black text-rose-800 dark:text-rose-200 cursor-pointer"
            >
              Dòng {trace.errorLine}
            </button>
          )}
        </div>
        {trace.translatedError && (
          <div className="text-xs space-y-1">
            <div className="font-bold text-rose-800 dark:text-rose-200">{trace.translatedError.titleVi}</div>
            <div className="text-rose-700 dark:text-rose-300">{trace.translatedError.explanationVi}</div>
            <div className="font-bold text-amber-700 dark:text-amber-300">
              Gợi ý: {trace.translatedError.suggestionVi}
            </div>
          </div>
        )}
        <pre className="rounded-xl bg-[#0F172A] p-2.5 font-mono text-[11px] text-rose-300 overflow-x-auto whitespace-pre-wrap">
          {trace.errorRaw}
        </pre>
      </div>
    );
  }

  const eventInfo = currentStep ? EVENT_META[currentStep.event] ?? EVENT_META.line : EVENT_META.line;

  return (
    <div className="space-y-3">
      {/* Thanh điều khiển tua bước */}
      <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-black text-slate-800 dark:text-slate-100">
              Bước {clampedIdx + 1} / {totalSteps}
            </span>
            <span className={`rounded-md px-2 py-0.5 text-[10px] font-black ${eventInfo.cls}`}>
              {eventInfo.label}
            </span>
            {currentStep && (
              <button
                type="button"
                onClick={() => onJumpToLine(currentStep.line)}
                className="rounded-md bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/50 dark:hover:bg-amber-900 px-2 py-0.5 font-mono text-[10px] font-black text-amber-800 dark:text-amber-200 cursor-pointer"
                title="Nhảy tới dòng này trong trình soạn thảo"
              >
                Dòng {currentStep.line}
              </button>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {trace.durationMs !== undefined && (
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:text-slate-300">
                {trace.durationMs} ms
              </span>
            )}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSpeedMs(opt.ms)}
                  className={`px-1.5 py-0.5 text-[10px] font-black cursor-pointer ${
                    speedMs === opt.ms
                      ? 'bg-amber-400 text-slate-900'
                      : 'bg-white dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={clampedIdx}
          onChange={(e) => {
            setPlaying(false);
            onStepChange(Number(e.target.value));
          }}
          className="w-full accent-amber-500 cursor-pointer"
          aria-label="Chọn bước thực thi"
        />

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={clampedIdx <= 0}
              onClick={() => { setPlaying(false); onStepChange(0); }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              title="Về bước đầu"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={clampedIdx <= 0}
              onClick={() => { setPlaying(false); onStepChange(Math.max(0, clampedIdx - 1)); }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-extrabold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Lùi
            </button>
          </div>

          <button
            type="button"
            disabled={totalSteps <= 1}
            onClick={() => {
              if (!playing && clampedIdx >= totalSteps - 1) onStepChange(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 px-3 py-1.5 text-xs font-black shadow-[0_2px_0_#B45309] active:translate-y-[1px] disabled:opacity-40 cursor-pointer"
          >
            {playing ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {playing ? 'Tạm dừng' : 'Tự chạy'}
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={clampedIdx >= totalSteps - 1}
              onClick={() => { setPlaying(false); onStepChange(Math.min(totalSteps - 1, clampedIdx + 1)); }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-extrabold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              Tiến <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={clampedIdx >= totalSteps - 1}
              onClick={() => { setPlaying(false); onStepChange(totalSteps - 1); }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              title="Tới bước cuối"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {trace.truncated && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-700 px-3 py-2 text-[11px] font-bold text-amber-800 dark:text-amber-200">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Đã tạm dừng ghi vết sau {totalSteps} bước để trình duyệt luôn mượt. Hãy thử với input nhỏ hơn!
        </div>
      )}

      {currentStep?.returnRepr !== undefined && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          <CornerDownRight className="h-3.5 w-3.5 shrink-0" />
          Giá trị trả về của <code className="font-mono">{currentStep.func}()</code>:{' '}
          <code className="font-mono font-black">{currentStep.returnRepr}</code>
        </div>
      )}

      {currentStep?.exc && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-200">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          Ngoại lệ: <code className="font-mono">{currentStep.exc}</code>
        </div>
      )}

      {/* Call Stack & Biến cục bộ */}
      <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
        {currentStep?.frames.map((frame, fIdx) => {
          const isTop = fIdx === currentStep.frames.length - 1;
          const prevFrame = prevFrameMap.get(`${fIdx}:${frame.name}`);
          const entries = Object.entries(frame.locals);
          return (
            <div
              key={`${fIdx}-${frame.name}`}
              className={`rounded-xl border-2 p-2.5 space-y-2 ${
                isTop
                  ? 'border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-600'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-100">
                  {frame.name}
                  {frame.name !== '<main>' ? '()' : ''}
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  {isTop ? 'Đang chạy • ' : ''}Dòng {frame.line}
                </span>
              </div>

              {entries.length === 0 ? (
                <p className="text-[11px] font-medium text-slate-400 italic">Chưa có biến cục bộ nào.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {entries.map(([name, val]) => {
                    const oldVal = prevFrame?.locals?.[name];
                    const isNew = prevStep !== null && !oldVal;
                    const isChanged = Boolean(oldVal && oldVal.repr !== val.repr);
                    return (
                      <div
                        key={name}
                        className={`rounded-lg border px-2 py-1.5 ${
                          isChanged || isNew
                            ? 'border-amber-400 bg-amber-100/70 dark:bg-amber-900/35 dark:border-amber-500'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[11px] font-black text-sky-700 dark:text-sky-300 truncate">
                            {name}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {(isNew || isChanged) && (
                              <span className="rounded bg-amber-400 px-1 py-0 text-[9px] font-black text-slate-900">
                                {isNew ? 'Mới' : 'Đổi'}
                              </span>
                            )}
                            <span className="rounded bg-slate-200 dark:bg-slate-800 px-1 text-[9px] font-bold text-slate-500 dark:text-slate-400">
                              {val.type}
                            </span>
                          </div>
                        </div>
                        {renderVarValue(val)}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stdout tại bước hiện tại */}
      <div className="rounded-xl border-2 border-slate-700 bg-[#0F172A] p-3 space-y-1">
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
          <Terminal className="h-3 w-3" /> Console tại bước này
        </div>
        <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap break-words max-h-28 overflow-y-auto">
          {currentStep?.stdout || '(Chưa in gì ra màn hình)'}
        </pre>
      </div>

      {!trace.ok && trace.errorRaw && (
        <div className="rounded-xl border border-rose-400 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 p-2.5 text-xs space-y-1">
          <div className="font-black text-rose-700 dark:text-rose-300">
            Lỗi khi kết thúc{trace.errorLine ? ` (Dòng ${trace.errorLine})` : ''}:
          </div>
          {trace.translatedError && (
            <div className="text-rose-800 dark:text-rose-200">{trace.translatedError.titleVi}</div>
          )}
          <pre className="font-mono text-[11px] text-rose-600 dark:text-rose-300 whitespace-pre-wrap">
            {trace.errorRaw}
          </pre>
        </div>
      )}
    </div>
  );
};
