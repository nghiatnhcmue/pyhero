import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Play, RotateCcw, Undo2 } from 'lucide-react';
import { TOKEN_CLASSES, tokenizePython } from '../../lib/editor/pythonHighlight.ts';
import { testProgram, type LabeledProgram } from '../../lib/engine/programs.ts';
import { joinPieces, matchingStart, shuffledPieces } from '../../lib/practice/puzzle.ts';
import { gradeBossCode, type BossGradeReport } from '../../lib/pyodide/pythonRunner.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { Check3DIcon } from '../icons/PyHeroIcons.tsx';
import { StepDialog } from '../trace/StepDialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { TestFailure, WatchButton } from './GradeResults.tsx';

interface CodePuzzleProps {
  exercise: CodeBossExercise;
  /** Lời giải mẫu đã cắt, theo đúng thứ tự */
  pieces: string[];
  /** Đóng lại vẫn giữ các mảnh đang xếp dở */
  open: boolean;
  onSolved: () => void;
  /** finished: đã xếp xong và cất các mảnh đi */
  onClose: (finished: boolean) => void;
}

/** Một mảnh code. Dòng dài thì cuộn ngang, không xuống dòng để thụt lề không bị nhìn sai. */
const PieceButton: React.FC<{ text: string; label: string; disabled?: boolean; onClick: () => void }> = ({
  text,
  label,
  disabled,
  onClick,
}) => (
  <div className="min-w-0 flex-1 overflow-x-auto rounded-xl border-2 border-slate-600 bg-slate-800">
    <button
      type="button"
      aria-label={`${label}: ${text}`}
      disabled={disabled}
      onClick={onClick}
      className="block w-max min-w-full px-3 py-2 text-left font-mono text-xs sm:text-sm leading-6 whitespace-pre enabled:cursor-pointer enabled:hover:bg-slate-700"
    >
      {tokenizePython(text).map((tokens, i) => (
        <span key={i} className="block">
          {tokens.map((token, k) => (
            <span key={k} className={TOKEN_CLASSES[token.kind]}>
              {token.text}
            </span>
          ))}
        </span>
      ))}
    </button>
  </div>
);

interface Trial {
  report: BossGradeReport;
  /** Số mảnh đầu khớp lời giải lúc chạy, để xếp lại thì con số không nhảy theo mà lộ đáp án */
  matched: number;
  /** Đã xếp lại sau lần chạy này */
  changed: boolean;
}

const MOVE = 'px-2.5 py-1 sm:p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 disabled:opacity-30 enabled:cursor-pointer';

/** Bí quá thì xếp lại lời giải từ các mảnh. Máy chạy thử bài vừa xếp, nên xếp cách khác mà đúng thì vẫn đạt. */
export const CodePuzzle: React.FC<CodePuzzleProps> = ({ exercise, pieces, open, onSolved, onClose }) => {
  const [shelf] = useState(() => shuffledPieces(pieces));
  const [placed, setPlaced] = useState<number[]>([]);
  /** Mảnh bấm tiếp theo vào vị trí này, thường là cuối chương trình */
  const [slot, setSlot] = useState(0);
  const [running, setRunning] = useState(false);
  const [trial, setTrial] = useState<Trial | null>(null);
  const [watching, setWatching] = useState<LabeledProgram[] | null>(null);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    box.current?.scrollIntoView({ block: 'start' });
    box.current?.focus({ preventScroll: true });
  }, [open]);
  if (!open) return null;

  const report = trial?.report;
  const solved = Boolean(report?.allPassed);
  const locked = running || solved;
  const waiting = shelf.filter((piece) => !placed.includes(piece));
  const arranged = placed.map((piece) => pieces[piece]);
  const failure = report?.results.find((r) => !r.passed && !r.skipped);
  const example = exercise.testCases.find((tc) => !tc.isHidden) ?? exercise.testCases[0];

  const arrange = (next: number[], nextSlot: number) => {
    setPlaced(next);
    setSlot(nextSlot);
    setTrial((last) => last && { ...last, changed: true });
  };

  const move = (at: number, to: number) => {
    const next = [...placed];
    [next[at], next[to]] = [next[to], next[at]];
    arrange(next, next.length);
  };

  const check = async () => {
    setRunning(true);
    const result = await gradeBossCode(joinPieces(arranged), exercise);
    setTrial({ report: result, matched: matchingStart(arranged, pieces), changed: false });
    setRunning(false);
    if (result.allPassed) onSolved();
  };

  const matched = trial?.matched ?? 0;
  return (
    <section
      ref={box}
      tabIndex={-1}
      aria-label="Xếp lại lời giải"
      className="scroll-mt-20 outline-none rounded-3xl border-2 border-sky-300 dark:border-sky-800 bg-white dark:bg-[#131F2E] p-4 sm:p-5 space-y-4"
    >
      <div className="space-y-1">
        <h4 className="text-base font-black">Xếp lại lời giải</h4>
        <p className="text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-300">
          Lời giải được cắt thành {pieces.length} mảnh, thụt lề sẵn. Bấm các mảnh theo thứ tự chạy rồi bấm Chạy thử. Xếp cách khác
          mà chạy đúng thì vẫn được.
        </p>
      </div>

      <div className="rounded-2xl bg-[#0F172A] p-3 space-y-2">
        <p className="text-xs font-bold text-slate-400">
          Chương trình đang xếp ({placed.length}/{pieces.length} mảnh)
        </p>
        {placed.length === 0 && (
          <p className="rounded-xl border-2 border-dashed border-slate-700 px-3 py-6 text-center text-sm font-semibold text-slate-400">
            Chưa có mảnh nào. Chương trình bắt đầu bằng việc gì trước?
          </p>
        )}
        {placed.map((piece, i) => (
          <React.Fragment key={piece}>
            {i === slot && <div aria-hidden className="h-1.5 rounded-full bg-amber-400/80" />}
            <div className="flex items-center gap-2">
              <span aria-hidden className="w-4 shrink-0 text-right text-xs font-bold text-slate-400">
                {i + 1}
              </span>
              <PieceButton
                text={pieces[piece]}
                label={`Gỡ mảnh ${i + 1}`}
                disabled={locked}
                onClick={() =>
                  arrange(
                    placed.filter((p) => p !== piece),
                    i,
                  )
                }
              />
              {!locked && (
                <span className="flex shrink-0 flex-col sm:flex-row gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    aria-label={`Đưa mảnh ${i + 1} lên`}
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                    className={MOVE}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Đưa mảnh ${i + 1} xuống`}
                    disabled={i === placed.length - 1}
                    onClick={() => move(i, i + 1)}
                    className={MOVE}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </span>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>

      {waiting.length > 0 && (
        <div className="rounded-2xl bg-[#0F172A] p-3 space-y-2">
          <p className="text-xs font-bold text-slate-400">
            {slot < placed.length ? 'Mảnh bấm tiếp theo sẽ vào chỗ vạch vàng' : 'Các mảnh còn lại, bấm để đưa vào chương trình'}
          </p>
          {waiting.map((piece) => (
            <div key={piece} className="flex">
              <PieceButton
                text={pieces[piece]}
                label="Thêm mảnh"
                onClick={() => arrange([...placed.slice(0, slot), piece, ...placed.slice(slot)], slot + 1)}
              />
            </div>
          ))}
        </div>
      )}

      {report?.systemError && (
        <p role="alert" className="text-sm font-bold text-amber-800 dark:text-amber-300">
          Chưa chạy thử được: {report.systemError}
        </p>
      )}
      {trial && !trial.report.systemError && !solved && (
        <div
          role="status"
          className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-3.5 space-y-2 text-sm text-rose-900 dark:text-rose-100"
        >
          <p className="font-black">{trial.changed ? 'Lần chạy thử vừa rồi chưa đúng' : 'Chạy thử chưa đúng'}</p>
          {failure && !trial.changed && <TestFailure result={failure} ioFile={exercise.ioFile} />}
          <p className="font-bold">
            {matched > 0
              ? `${matched} mảnh đầu giống lời giải mẫu. Xem lại từ mảnh thứ ${matched + 1}.`
              : 'Mảnh đầu tiên khác lời giải mẫu. Chương trình bắt đầu bằng việc gì trước?'}
          </p>
        </div>
      )}
      {solved && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 p-3.5 text-sm font-semibold leading-relaxed text-emerald-950 dark:text-emerald-100"
        >
          <Check3DIcon size={40} className="shrink-0" />
          <div className="space-y-1">
            <p className="font-black">Xếp đúng rồi!</p>
            <p>{exercise.explanationVi}</p>
            <p>Đọc lại xem mỗi dòng làm gì, rồi cất các mảnh đi và tự gõ. Bài được tính khi bạn tự nộp code đạt hết.</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {solved ? (
          <>
            <DuoButton type="button" onClick={() => onClose(true)}>
              Cất các mảnh, tự gõ lại
            </DuoButton>
            <WatchButton
              label="Xem chạy từng dòng"
              onClick={() => setWatching([{ label: 'Bài vừa xếp', ...testProgram(exercise, joinPieces(arranged), example) }])}
            />
          </>
        ) : (
          <>
            <DuoButton type="button" variant="blue" disabled={running || waiting.length > 0} onClick={() => void check()}>
              <Play className="h-4 w-4 fill-current" /> {running ? 'Đang chạy...' : 'Chạy thử'}
            </DuoButton>
            <DuoButton
              type="button"
              variant="outline"
              size="sm"
              disabled={running || placed.length === 0}
              onClick={() => arrange([], 0)}
            >
              <RotateCcw className="h-4 w-4" /> Xếp lại từ đầu
            </DuoButton>
            <DuoButton type="button" variant="outline" size="sm" disabled={running} onClick={() => onClose(false)}>
              <Undo2 className="h-4 w-4" /> Quay lại tự viết
            </DuoButton>
          </>
        )}
      </div>

      {watching && <StepDialog programs={watching} onClose={() => setWatching(null)} />}
    </section>
  );
};
