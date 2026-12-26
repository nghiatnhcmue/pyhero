import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { expandTrace, type Trace } from '../../lib/trace.ts';
import { stepStory } from '../../lib/traceStory.ts';
import { countLine } from '../../lib/lab/input.ts';
import { DuoButton } from '../ui/DuoButton.tsx';
import { CodePane } from './CodePane.tsx';
import { ConsoleText } from './ConsoleText.tsx';
import { MemoryView, type MemoryLook } from './MemoryView.tsx';

const STEP_MS = 1100;
const SPEEDS = [1, 2, 4];

interface TracePlayerProps {
  code: string;
  trace: Trace;
  look?: MemoryLook;
  /** Đếm số lần đã chạy qua các dòng này, tính tới bước đang xem */
  counters?: ReadonlyArray<{ label: string; line: number }>;
  /** Mở ra là chạy luôn */
  autoPlay?: boolean;
  /** Dùng phím ← → để lùi, tới một bước. Chỉ bật khi trang không có chỗ nào khác dùng hai phím này. */
  arrowKeys?: boolean;
  /** Code đã hiện sẵn ở khung bên cạnh, màn hình rộng thì không hiện lại */
  codeBeside?: boolean;
  /** Báo dòng của bước đang xem, để nơi khác tô sáng theo */
  onStep?: (line: number, failed: boolean) => void;
}

/** Xem một đoạn code chạy từng bước, kéo thanh trượt để tua */
export const TracePlayer: React.FC<TracePlayerProps> = ({
  code,
  trace,
  look,
  counters = [],
  autoPlay = true,
  arrowKeys = false,
  codeBeside = false,
  onStep,
}) => {
  const states = useMemo(() => expandTrace(trace), [trace]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const last = states.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setAt(at + 1), STEP_MS / speed);
    return () => window.clearTimeout(id);
  }, [playing, at, last, speed]);

  const move = (to: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, to)));
  };

  useEffect(() => {
    if (!arrowKeys) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      // Thanh trượt đang được chọn thì tự nó đã xử lí hai phím này
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement | null)?.tagName ?? '')) return;
      e.preventDefault();
      setPlaying(false);
      setAt((now) => Math.max(0, Math.min(last, now + (e.key === 'ArrowRight' ? 1 : -1))));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [arrowKeys, last]);

  const state = states[at];
  const failed = Boolean(state.raised);
  useEffect(() => {
    onStep?.(state.line, failed);
  }, [state.line, failed, onStep]);

  return (
    <div className="space-y-4">
      <div className={`grid gap-4 md:grid-cols-2 items-start ${codeBeside ? 'lg:grid-cols-1' : ''}`}>
        <CodePane
          code={code}
          line={state.line}
          failed={failed}
          className={`max-h-[46vh] md:max-h-[56vh] ${codeBeside ? 'lg:hidden' : ''}`}
        />
        <div className="space-y-3">
          {counters.length > 0 && (
            <div className="flex flex-wrap gap-2 text-sm font-bold">
              {counters.map((c) => (
                <span key={c.label} className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5">
                  {c.label} <span className="font-black tabular-nums">{countLine(states, c.line, at + 1)}</span>
                </span>
              ))}
            </div>
          )}
          <p
            className={`rounded-xl border-2 px-3 py-2 text-sm font-bold leading-relaxed break-words ${
              failed
                ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-100'
                : 'border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-100'
            }`}
          >
            {stepStory(code, states, at)}
          </p>
          <MemoryView state={state} previous={states[at - 1]} look={look} />
          {trace.out && (
            <pre
              aria-label="Màn hình"
              className="min-h-11 max-h-48 overflow-auto rounded-xl bg-[#0F172A] px-3 py-2 font-mono text-sm leading-6 text-emerald-300"
            >
              {state.stdout ? <ConsoleText state={state} /> : <span className="text-slate-400">Chưa in ra gì</span>}
            </pre>
          )}
          {trace.typed && (
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Chữ xanh dương trên màn hình là phần được gõ vào.</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <DuoButton
          type="button"
          variant="blue"
          size="sm"
          aria-label={playing ? 'Tạm dừng' : 'Chạy'}
          onClick={() => {
            if (!playing && at >= last) setAt(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </DuoButton>
        <DuoButton
          type="button"
          variant="outline"
          size="sm"
          aria-label="Lùi một bước"
          disabled={at === 0}
          onClick={() => move(at - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </DuoButton>
        <DuoButton
          type="button"
          variant="outline"
          size="sm"
          aria-label="Tới một bước"
          disabled={at >= last}
          onClick={() => move(at + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </DuoButton>
        <input
          type="range"
          min={0}
          max={last}
          value={at}
          onChange={(e) => move(Number(e.target.value))}
          aria-label="Bước đang xem"
          className="min-w-0 flex-1 accent-sky-600"
        />
        <span className="text-right text-xs font-black tabular-nums text-slate-600 dark:text-slate-300">
          {at + 1}/{last + 1}
        </span>
        <button
          type="button"
          onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
          aria-label={`Tốc độ chạy: gấp ${speed}`}
          className="w-9 rounded-lg border-2 border-slate-200 dark:border-slate-700 py-1 text-xs font-black tabular-nums text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          {speed}×
        </button>
      </div>
    </div>
  );
};
