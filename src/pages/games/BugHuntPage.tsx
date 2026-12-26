import React, { useState } from 'react';
import { Bug, Check, X } from 'lucide-react';
import { gameInfo } from '../../lib/games/catalog.ts';
import { HUNT_BEST, HUNT_ROUNDS, huntClue, huntPoints, huntXp } from '../../lib/games/hunt.ts';
import { loadRunPool, useAnswerLog, useElapsed, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { bugExercises, freshFirst, rememberSeen } from '../../lib/games/questions.ts';
import { programsToWatch } from '../../lib/engine/programs.ts';
import { shuffleExercise } from '../../lib/engine/shuffle.ts';
import { tokenizePython, TOKEN_CLASSES } from '../../lib/editor/pythonHighlight.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { FixBugExercise } from '../../types/curriculum.ts';
import { NodeBugRadar3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { AnswerGrid } from '../../components/games/QuestionCard.tsx';
import { StepButton } from '../../components/trace/StepButton.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const GAME = gameInfo('bugs');

/** Đoạn code mà mỗi dòng là một nút bấm */
const CodeSuspects: React.FC<{
  lines: string[];
  wrong: number[];
  /** Dòng sai đã tìm ra, null khi còn đang tìm */
  found: number | null;
  onPick: (line: number) => void;
}> = ({ lines, wrong, found, onPick }) => {
  const tokens = tokenizePython(lines.join('\n'));
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0F172A] shadow-lg">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-mono">co_bo.py</span>
        <span className="font-bold">{found === null ? 'Chạm vào dòng sai' : `Dòng ${found}`}</span>
      </div>
      <div className="overflow-x-auto py-2 font-mono text-[0.84375rem] sm:text-sm">
        {lines.map((line, i) => {
          const no = i + 1;
          const isWrong = wrong.includes(no);
          return (
            <button
              key={no}
              type="button"
              disabled={found !== null || isWrong || !line.trim()}
              onClick={() => onPick(no)}
              aria-label={`Dòng ${no}: ${line.trim()}`}
              className={`flex w-full min-w-max items-center border-l-4 py-1.5 pl-2 pr-4 text-left ${
                found === no
                  ? 'border-rose-500 bg-rose-500/25'
                  : isWrong
                    ? 'border-transparent opacity-45'
                    : 'border-transparent enabled:cursor-pointer enabled:hover:bg-sky-500/15 enabled:hover:border-sky-400'
              }`}
            >
              <span className="w-8 shrink-0 select-none pr-3 text-right text-xs text-slate-400">{no}</span>
              <span className="whitespace-pre">
                {(tokens[i] ?? []).map((t, k) => (
                  <span key={k} className={TOKEN_CLASSES[t.kind]}>
                    {t.text}
                  </span>
                ))}
              </span>
              {isWrong && <X className="ml-3 h-4 w-4 text-slate-400" />}
              {found === no && <Bug className="ml-3 h-4 w-4 text-rose-300" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Round: React.FC<{ bug: FixBugExercise; onDone: (points: number, right: boolean) => void }> = ({ bug, onDone }) => {
  const { state } = useAppStore();
  const [wrongLines, setWrongLines] = useState<number[]>([]);
  const [found, setFound] = useState(false);
  const [wrongFixes, setWrongFixes] = useState<number[]>([]);
  const [points, setPoints] = useState<number | null>(null);
  const time = useElapsed(points === null);
  const clue = huntClue(bug);
  const right = wrongLines.length === 0 && wrongFixes.length === 0;

  const pickLine = (line: number) => {
    const hit = line === bug.buggyLineNumber;
    (hit ? playCorrectSound : playWrongSound)(state.soundEnabled);
    if (hit) setFound(true);
    else setWrongLines([...wrongLines, line]);
  };
  const pickFix = (i: number) => {
    if (!found || points !== null || i >= bug.fixOptions.length || wrongFixes.includes(i)) return;
    if (i === bug.correctFixIndex) {
      playCorrectSound(state.soundEnabled);
      setPoints(huntPoints(wrongLines.length, wrongFixes.length, time.read()));
    } else {
      playWrongSound(state.soundEnabled);
      setWrongFixes([...wrongFixes, i]);
    }
  };

  useKeyDown((e) => {
    if (/^[1-4]$/.test(e.key)) pickFix(Number(e.key) - 1);
    if (e.key === 'Enter' && points !== null) {
      e.preventDefault();
      onDone(points, right);
    }
  });

  return (
    <div className="space-y-4 animate-pop">
      <div className={`p-4 sm:p-5 space-y-2.5 text-sm font-semibold ${PANEL}`}>
        {clue.story && <p className="text-base font-extrabold">{clue.story}</p>}
        <p className="font-mono text-[0.8125rem] font-bold text-rose-700 dark:text-rose-300 whitespace-pre-wrap break-words">
          {clue.symptom}
        </p>
        {clue.wanted && (
          <p className="text-slate-700 dark:text-slate-200">
            Kết quả cần có:{' '}
            <span className="font-mono font-bold whitespace-pre-wrap text-emerald-700 dark:text-emerald-300">{clue.wanted}</span>
          </p>
        )}
      </div>

      <CodeSuspects
        lines={bug.buggyLines}
        wrong={wrongLines}
        found={found ? bug.buggyLineNumber : null}
        onPick={pickLine}
      />

      {!found && wrongLines.length > 0 && (
        <p role="status" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          Dòng {wrongLines.at(-1)} không sai. Đọc lại thông báo phía trên rồi thử dòng khác nhé.
        </p>
      )}

      {found && (
        <div className="space-y-3">
          <p className="text-sm font-black">Tìm ra rồi! Giờ chọn cách sửa dòng {bug.buggyLineNumber}:</p>
          <AnswerGrid
            options={bug.fixOptions}
            mono
            picked={wrongFixes.at(-1) ?? null}
            correct={points === null ? null : bug.correctFixIndex}
            hidden={wrongFixes.slice(0, -1)}
            locked={points !== null}
            onPick={pickFix}
          />
        </div>
      )}

      {points !== null && (
        <div
          role="status"
          className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-4 space-y-3"
        >
          <p className="flex items-center gap-2 text-sm font-black text-emerald-800 dark:text-emerald-200">
            <Check className="h-5 w-5" /> Bắt được bọ, +{points} điểm
          </p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{bug.explanationVi}</p>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <StepButton
              programs={() => programsToWatch(bug, { type: 'fix_bug', selectedFixIndex: bug.correctFixIndex }, true)}
            />
            <DuoButton variant="green" onClick={() => onDone(points, right)}>
              Tiếp tục
            </DuoButton>
          </div>
        </div>
      )}
    </div>
  );
};

export const BugHuntPage: React.FC = () => {
  const { state, finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [bugs, setBugs] = useState<FixBugExercise[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  const answers = useAnswerLog();

  const start = async () => {
    setLoading(true);
    const pool = bugExercises(await loadRunPool(unitIds));
    // Chương trình 2 dòng thì đoán cũng trúng, chỉ dùng khi không đủ đoạn dài hơn
    const long = pool.filter((b) => b.buggyLines.length >= 3);
    setBugs(freshFirst(long.length >= HUNT_ROUNDS ? long : pool).slice(0, HUNT_ROUNDS).map((b) => shuffleExercise(b) as FixBugExercise));
    setScores([]);
    setLoading(false);
    setPhase('play');
  };

  const total = scores.reduce((a, b) => a + b, 0);
  const done = (points: number, right: boolean) => {
    const all = [...scores, points];
    answers.note(bugs[scores.length], right);
    setScores(all);
    if (all.length < bugs.length) {
      window.scrollTo({ top: 0 });
      return;
    }
    const score = all.reduce((a, b) => a + b, 0);
    answers.flush();
    rememberSeen(bugs.map((b) => b.id));
    setResult(finishGame({ key: 'bugs', score, xp: huntXp(score) }));
    setPhase('over');
  };

  const best = state.activity.games.bugs?.best;
  return (
    <GameFrame
      title={GAME.title}
      stats={
        phase === 'play' && (
          <>
            <StatChip label="Điểm">{total}</StatChip>
            <StatChip tone="amber" label="Chương trình">
              {Math.min(scores.length + 1, bugs.length)}/{bugs.length}
            </StatChip>
          </>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<NodeBugRadar3DIcon size={48} />}
          best={best === undefined ? undefined : `Kỷ lục của bạn: ${best}/${HUNT_BEST} điểm`}
          loading={loading}
          onStart={() => void start()}
        >
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Chương trình lấy từ" />
        </GameStart>
      )}
      {phase === 'play' && bugs[scores.length] && (
        <Round key={bugs[scores.length].id} bug={bugs[scores.length]} onDone={done} />
      )}
      {phase === 'over' && result && (
        <GameOver
          title={`${total}/${HUNT_BEST} điểm`}
          mood={total >= HUNT_BEST / 2 ? 'cheering' : 'encouraging'}
          celebrate={result.isRecord || total >= HUNT_BEST * 0.7}
          isRecord={result.isRecord}
          stats={[
            { label: 'Bọ đã bắt', value: String(scores.length) },
            { label: 'Cao nhất một ải', value: String(Math.max(...scores)) },
          ]}
          xp={result.xp}
          onReplay={() => void start()}
        />
      )}
    </GameFrame>
  );
};
