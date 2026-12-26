import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { ChevronLeft, ChevronRight, Lightbulb, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';
import { ROBOT_CHAPTERS, ROBOT_LEVELS, type RobotLevel } from '../../data/games/robotLevels.ts';
import { finishRobotLevel } from '../../lib/engine/activity.ts';
import { deleteLine, editTextarea, insertStatement, applyTextEdit, type TextEdit } from '../../lib/editor/editorCommands.ts';
import { gameInfo } from '../../lib/games/catalog.ts';
import {
  bibiModule,
  countCodeLines,
  judgeRobotRun,
  missesFunction,
  parseRobotMap,
  replayRobot,
  robotProgram,
  robotStars,
  studentLine,
  type RobotFrame,
} from '../../lib/games/robot.ts';
import { engineErrorOf, neverStarted, runPythonCode, warmupPyodide } from '../../lib/pyodide/pythonRunner.ts';
import { playCorrectSound, playVictorySound, playWrongSound } from '../../lib/sound.ts';
import { useDraft } from '../../lib/useDraft.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Lock3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { GameFrame, PANEL, StatChip, Stars } from '../../components/games/GameFrame.tsx';
import { RobotStage } from '../../components/games/RobotStage.tsx';
import { CodeEditorBox } from '../../components/ui/CodeEditorBox.tsx';
import { ConfirmDialog } from '../../components/ui/Dialog.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../../components/ui/MacCodeWindow.tsx';

const GAME = gameInfo('robot');
const SPEEDS = [
  { label: 'Chậm', ms: 650 },
  { label: 'Vừa', ms: 330 },
  { label: 'Nhanh', ms: 110 },
];
/** Chạy chưa đạt chừng này lần thì hiện nút gợi ý */
const RUNS_BEFORE_HINT = 3;

const isOpen = (index: number, stars: Record<string, number>): boolean =>
  index === 0 ||
  Boolean(stars[ROBOT_LEVELS[index].id]) ||
  Boolean(stars[ROBOT_LEVELS[index - 1].id]) ||
  // Ai đã biết phần trước thì vào thẳng chương mình cần
  ROBOT_LEVELS[index].chapter !== ROBOT_LEVELS[index - 1].chapter;

const LevelMap: React.FC<{ onPick: (level: RobotLevel) => void }> = ({ onPick }) => {
  const { state } = useAppStore();
  const stars = state.activity.robot;
  return (
    <div className="space-y-6">
      <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
        {GAME.tagline}. {GAME.rules.join(' ')}
      </p>
      {ROBOT_CHAPTERS.map((chapter, c) => (
        <section key={chapter.title} className={`p-5 sm:p-6 space-y-4 ${PANEL}`}>
          <div>
            <h2 className="text-lg font-black">
              {c + 1}. {chapter.title}
            </h2>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{chapter.note}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ROBOT_LEVELS.map((level, i) => {
              if (level.chapter !== c) return null;
              const open = isOpen(i, stars);
              const got = stars[level.id] ?? 0;
              return (
                <button
                  key={level.id}
                  type="button"
                  disabled={!open}
                  onClick={() => onPick(level)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-center transition-transform ${
                    got > 0
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40'
                      : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0E1726]'
                  } enabled:cursor-pointer enabled:hover:-translate-y-0.5 disabled:opacity-55`}
                >
                  <span className="text-xl font-black tabular-nums">{open ? i + 1 : <Lock3DIcon size={26} />}</span>
                  <span className="text-xs font-bold leading-tight">{level.title}</span>
                  <Stars count={got} size={14} />
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};

interface MapRun {
  frames: RobotFrame[];
  won: boolean;
  message: string;
  errorLine: number | null;
}

type Outcome = { kind: 'won'; stars: 1 | 2 | 3; xp: number; lines: number } | { kind: 'failed'; message: string };

const Player: React.FC<{ level: RobotLevel; onNext: (() => void) | null }> = ({ level, onNext }) => {
  const { state, changeActivity } = useAppStore();
  // Đã thắng vẫn giữ code, để quay lại tìm cách ngắn hơn
  const { initial, keep } = useDraft(`robot:${level.id}`);
  const [code, setCode] = useState(initial ?? level.starter ?? '');
  const [runs, setRuns] = useState<MapRun[]>([]);
  /** Sân đang xem và bước đang hiện trên sân đó */
  const [view, setView] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [starting, setStarting] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [fails, setFails] = useState(0);
  const [hintOpen, setHintOpen] = useState(false);
  const [askReset, setAskReset] = useState(false);
  const editor = useRef<HTMLTextAreaElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  /** Chỗ chèn lệnh tiếp theo khi không đứng trong khung code (chỉ bấm bảng lệnh) */
  const caret = useRef<number | null>(null);

  const maps = useMemo(() => level.maps.map((rows) => parseRobotMap(rows, level.dir)), [level]);
  const run = runs[view];
  const frames = run?.frames ?? replayRobot(maps[view], '').frames;
  const frame = frames[Math.min(step, frames.length - 1)];
  const spoken = frames.slice(0, step + 1).filter((f) => f.kind === 'print').pop()?.text;
  const ms = SPEEDS[speed].ms;

  useEffect(() => {
    warmupPyodide();
  }, []);

  const changeCode = (next: string) => {
    setCode(next);
    keep(next === (level.starter ?? '') ? null : next);
    if (runs.length > 0) {
      setRuns([]);
      setStep(0);
      setPlaying(false);
      setOutcome(null);
    }
  };

  const typeCode = (next: string) => {
    caret.current = null;
    changeCode(next);
  };

  const reset = () => {
    setAskReset(false);
    typeCode(level.starter ?? '');
  };

  const applyEdit = (makeEdit: (text: string, pos: number) => TextEdit | null) => {
    const el = editor.current;
    if (!el) return;
    const focused = document.activeElement === el;
    const edit = makeEdit(code, focused ? el.selectionStart : (caret.current ?? code.length));
    if (!edit) return;
    // Trên điện thoại, đưa con trỏ vào khung sẽ bật bàn phím che mất sân, nên chỉ làm vậy khi đang gõ
    if (focused) {
      editTextarea(el, edit, typeCode);
      return;
    }
    changeCode(applyTextEdit(code, edit));
    caret.current = edit.selEnd;
  };

  const settle = () => {
    setPlaying(false);
    const last = runs.at(-1)!;
    if (!last.won) {
      playWrongSound(state.soundEnabled);
      setFails((n) => n + 1);
      setOutcome({ kind: 'failed', message: last.message });
      return;
    }
    if (missesFunction(level, code)) {
      setOutcome({ kind: 'failed', message: 'Bibi tới nơi rồi! Màn này còn cần bạn tự viết một hàm bằng def.' });
      return;
    }
    const stars = robotStars(level, code);
    const xp = changeActivity((activity) => finishRobotLevel(activity, level.id, stars));
    setOutcome({ kind: 'won', stars, xp, lines: countCodeLines(code) });
    playVictorySound(state.soundEnabled);
    try {
      void confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 } });
    } catch {
      // Máy không vẽ được pháo giấy thì thôi
    }
  };

  useEffect(() => {
    if (!playing || !run) return;
    const atEnd = step >= run.frames.length - 1;
    const timer = window.setTimeout(
      () => {
        if (!atEnd) {
          const kind = run.frames[step + 1].kind;
          if (kind === 'pick') playCorrectSound(state.soundEnabled);
          setStep(step + 1);
        } else if (view < runs.length - 1) {
          setView(view + 1);
          setStep(0);
        } else {
          settle();
        }
      },
      atEnd ? 450 : step === 0 ? 150 : ms,
    );
    return () => window.clearTimeout(timer);
    // settle đọc trạng thái của lần vẽ hiện tại, không cần hẹn giờ lại khi nó đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, run, runs, step, view, ms]);

  const start = async () => {
    if (starting) return;
    if (!code.trim()) {
      setOutcome({ kind: 'failed', message: 'Viết ít nhất một lệnh cho Bibi rồi hãy chạy nhé.' });
      return;
    }
    setStarting(true);
    setPlaying(false);
    setOutcome(null);
    const all: MapRun[] = [];
    for (const [i, map] of maps.entries()) {
      const res = await runPythonCode(robotProgram(code), { virtualFiles: { 'bibi.py': bibiModule(map) } });
      const engineError = engineErrorOf(res);
      if (engineError) {
        setStarting(false);
        setOutcome({ kind: 'failed', message: `Chưa mở được bộ chạy Python: ${engineError}` });
        return;
      }
      const replay = replayRobot(map, res.stdout);
      const crashed = !res.ok && !/BibiDung/.test(res.errorRaw);
      const line = crashed ? studentLine(res.errorLine) : null;
      const error = res.translatedError;
      const verdict = crashed
        ? {
            won: false,
            message: [
              line && `Dòng ${line}:`,
              neverStarted(error) ? 'Code chưa chạy được.' : (error?.explanationVi ?? res.errorRaw),
              error?.suggestionVi,
            ]
              .filter(Boolean)
              .join(' '),
          }
        : judgeRobotRun(level, i, map, replay);
      all.push({ ...verdict, frames: replay.frames, errorLine: line });
      // Trượt ở sân nào thì dừng ở sân đó để học sinh xem lại
      if (!verdict.won) break;
    }
    setStarting(false);
    setRuns(all);
    setView(0);
    setStep(0);
    setPlaying(true);
    const box = stage.current?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > window.innerHeight)) {
      stage.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const showMap = (i: number) => {
    setPlaying(false);
    setView(i);
    setStep(0);
  };

  const lines = countCodeLines(code);
  const finished = run !== undefined && step >= frames.length - 1;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-7 items-start">
      <div ref={stage} className={`p-4 sm:p-5 space-y-4 ${PANEL}`}>
        <div className="space-y-1.5">
          <p className="text-base font-extrabold">{level.goal}</p>
          {level.learn && <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{level.learn}</p>}
        </div>

        {maps.length > 1 && (
          <div className="flex gap-2" role="tablist" aria-label="Các sân của màn này">
            {maps.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={view === i}
                onClick={() => showMap(i)}
                className={`rounded-xl border-2 px-3 py-1 text-xs font-black cursor-pointer ${
                  view === i
                    ? 'border-sky-400 bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                Sân {i + 1}
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <RobotStage map={maps[view]} frame={frame} stepMs={playing && step > 0 ? ms * 0.85 : 0} />
          {spoken && (
            <p className="absolute left-2 top-2 max-w-[80%] truncate rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1220] px-2.5 py-1 font-mono text-xs font-bold">
              {spoken}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!run || step === 0}
            onClick={() => {
              setPlaying(false);
              setStep(step - 1);
            }}
            aria-label="Lùi một bước"
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 enabled:cursor-pointer enabled:hover:bg-slate-100 dark:enabled:hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <input
            type="range"
            min={0}
            max={Math.max(1, frames.length - 1)}
            value={Math.min(step, frames.length - 1)}
            disabled={!run}
            onChange={(e) => {
              setPlaying(false);
              setStep(Number(e.target.value));
            }}
            aria-label="Tua lại các bước của Bibi"
            className="min-w-0 flex-1 accent-emerald-500"
          />
          <button
            type="button"
            disabled={!run || finished}
            onClick={() => {
              setPlaying(false);
              setStep(step + 1);
            }}
            aria-label="Tới một bước"
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 enabled:cursor-pointer enabled:hover:bg-slate-100 dark:enabled:hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="flex rounded-xl border-2 border-slate-200 dark:border-slate-700 overflow-hidden" role="group" aria-label="Tốc độ chạy">
            {SPEEDS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={speed === i}
                onClick={() => setSpeed(i)}
                className={`px-2 py-1 text-2xs font-black cursor-pointer ${
                  speed === i ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {outcome?.kind === 'failed' && (
          <p
            role="status"
            className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm font-bold text-rose-800 dark:text-rose-200"
          >
            {outcome.message}
          </p>
        )}
        {outcome?.kind === 'won' && (
          <div
            role="status"
            className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 p-4 space-y-3 animate-pop"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-lg font-black text-emerald-800 dark:text-emerald-200">Qua màn!</p>
              <Stars count={outcome.stars} size={28} />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Chương trình có {outcome.lines} dòng lệnh.{' '}
              {outcome.stars < 3 ? `Viết gọn trong ${level.best} dòng thì được 3 sao.` : 'Gọn hết mức rồi!'}
              {outcome.xp > 0 && ` Bạn nhận ${outcome.xp} XP.`}
            </p>
            <div className="flex flex-wrap gap-2.5">
              {onNext && (
                <DuoButton variant="green" onClick={onNext}>
                  Màn tiếp theo
                </DuoButton>
              )}
              <DuoButton variant="outline" onClick={() => showMap(0)}>
                Xem lại
              </DuoButton>
            </div>
            <details>
              <summary className="text-sm font-black cursor-pointer">So với lời giải mẫu</summary>
              <MacCodeWindow filename="loi_giai.py" code={level.solution} className="mt-3" />
            </details>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" aria-label="Bảng lệnh, bấm để chèn">
          {level.blocks.map((block) => (
            <button
              key={block}
              type="button"
              // Đang gõ trong khung code thì giữ nguyên con trỏ ở đó
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => applyEdit((text, pos) => insertStatement(text, pos, block))}
              className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 font-mono text-[0.8125rem] font-bold shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] hover:border-emerald-400 active:translate-y-[1px] cursor-pointer"
            >
              {block.trim()}
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => applyEdit(deleteLine)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-rose-200 dark:border-rose-900 px-3 py-1.5 text-xs font-black text-rose-700 dark:text-rose-300 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa dòng
          </button>
        </div>

        <CodeEditorBox
          value={code}
          onChange={typeCode}
          filename={`${level.id}.py`}
          minHeightClass="min-h-[200px] lg:min-h-[260px]"
          placeholder="# Ra lệnh cho Bibi ở đây"
          highlightLine={run ? frame.line : null}
          errorLine={finished ? (run?.errorLine ?? null) : null}
          onRunShortcut={() => void start()}
          editorRef={editor}
        />

        {/* Trên điện thoại nút Chạy luôn nằm ở mép dưới màn hình */}
        <div className="sticky bottom-0 z-10 -mx-4 px-4 py-2.5 border-t-2 border-slate-200 dark:border-slate-800 bg-[#F7F9FC]/95 dark:bg-[#0B1220]/95 lg:static lg:mx-0 lg:p-0 lg:border-0 lg:bg-transparent flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Đang có <span className="tabular-nums">{lines}</span> dòng lệnh. 3 sao: tối đa {level.best} dòng.
          </p>
          <div className="flex gap-2.5">
            <DuoButton
              variant="outline"
              disabled={code === (level.starter ?? '')}
              onClick={() => (code.trim() ? setAskReset(true) : reset())}
            >
              <RotateCcw className="h-4 w-4" /> Viết lại
            </DuoButton>
            {playing ? (
              <DuoButton variant="amber" onClick={() => setPlaying(false)}>
                <Pause className="h-4 w-4" /> Dừng
              </DuoButton>
            ) : run && !finished ? (
              <DuoButton variant="green" onClick={() => setPlaying(true)}>
                <Play className="h-4 w-4" /> Chạy tiếp
              </DuoButton>
            ) : (
              <DuoButton variant="green" disabled={starting} onClick={() => void start()}>
                <Play className="h-4 w-4" /> {starting ? 'Đang chuẩn bị…' : 'CHẠY'}
              </DuoButton>
            )}
          </div>
        </div>

        {fails >= RUNS_BEFORE_HINT && outcome?.kind !== 'won' && (
          <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-3">
            {hintOpen ? (
              <>
                <p className="text-sm font-bold">
                  Có một cách viết trong {countCodeLines(level.solution)} dòng, mở đầu như sau. Bạn viết tiếp nhé:
                </p>
                <MacCodeWindow
                  filename="goi_y.py"
                  code={level.solution
                    .split('\n')
                    .slice(0, Math.ceil(countCodeLines(level.solution) / 2))
                    .join('\n')}
                />
              </>
            ) : (
              <button
                type="button"
                onClick={() => setHintOpen(true)}
                className="inline-flex items-center gap-2 text-sm font-black text-amber-900 dark:text-amber-200 cursor-pointer"
              >
                <Lightbulb className="h-4 w-4" /> Cần gợi ý không? Xem nửa đầu lời giải
              </button>
            )}
          </div>
        )}
      </div>

      {askReset && (
        <ConfirmDialog title="Viết lại?" confirmLabel="Viết lại" onConfirm={reset} onClose={() => setAskReset(false)}>
          Code đang có trong khung sẽ bị xóa và không lấy lại được.
        </ConfirmDialog>
      )}
    </div>
  );
};

export const RobotPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const index = ROBOT_LEVELS.findIndex((l) => l.id === params.get('level'));
  const level = index >= 0 ? ROBOT_LEVELS[index] : null;
  const total = Object.values(state.activity.robot).reduce((a, b) => a + b, 0);
  const open = (l: RobotLevel) => navigate(`/games/robot?level=${l.id}`);

  return (
    <GameFrame
      title={level ? `Màn ${index + 1}: ${level.title}` : GAME.title}
      width="wide"
      backTo={level ? '/games/robot' : '/games'}
      stats={
        level ? (
          <Stars count={state.activity.robot[level.id] ?? 0} size={18} />
        ) : (
          <StatChip tone="amber" label="Số sao đã có">
            {total}/{ROBOT_LEVELS.length * 3} sao
          </StatChip>
        )
      }
    >
      {level ? (
        <Player key={level.id} level={level} onNext={ROBOT_LEVELS[index + 1] ? () => open(ROBOT_LEVELS[index + 1]) : null} />
      ) : (
        <LevelMap onPick={open} />
      )}
    </GameFrame>
  );
};
