import React, { useState } from 'react';
import { Flag, HelpCircle, Shuffle, Tent } from 'lucide-react';
import { gameInfo } from '../../lib/games/catalog.ts';
import {
  CAMPS,
  SUMMIT,
  askBibi,
  campBelow,
  climbLevel,
  climbXp,
  fiftyFifty,
  pickClimb,
} from '../../lib/games/climb.ts';
import { loadRunPool, useAnswerLog, useDelay, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { gameQuestions, rememberSeen, type GameQuestion } from '../../lib/games/questions.ts';
import { playComboSound, playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Climb3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver, MissedList, type MissedQuestion } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { AnswerGrid, QuestionBody } from '../../components/games/QuestionCard.tsx';
import { BibiMascot } from '../../components/ui/BibiMascot.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const GAME = gameInfo('climb');
type Help = 'fifty' | 'bibi' | 'swap';

/** Vách núi: tầng đã qua, tầng đang đứng, hai trại và đỉnh */
const Mountain: React.FC<{ floor: number; className: string }> = ({ floor, className }) => (
  <ol className={className} aria-label={`Đang ở tầng ${floor} trên ${SUMMIT}`}>
    {Array.from({ length: SUMMIT }, (_, i) => i + 1).map((f) => {
      const passed = f <= floor;
      const isCamp = (CAMPS as readonly number[]).includes(f);
      return (
        <li
          key={f}
          aria-current={f === floor + 1 ? 'step' : undefined}
          className={`flex-1 lg:flex-none lg:h-9 lg:w-full flex items-center justify-center lg:justify-between gap-2 rounded-lg lg:rounded-xl lg:px-3 text-2xs lg:text-xs font-black tabular-nums border-2 ${
            passed
              ? 'bg-lime-700 border-lime-800 text-white'
              : f === floor + 1
                ? 'bg-sky-100 border-sky-400 text-sky-800 dark:bg-sky-950 dark:border-sky-500 dark:text-sky-200'
                : 'bg-white border-slate-200 text-slate-500 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-400'
          }`}
        >
          <span className="hidden lg:inline">Tầng {f}</span>
          {isCamp ? (
            <Tent className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-label="Trại" />
          ) : f === SUMMIT ? (
            <Flag className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-label="Đỉnh" />
          ) : (
            <span className="lg:hidden">{f}</span>
          )}
        </li>
      );
    })}
  </ol>
);

export const ClimbPage: React.FC = () => {
  const { state, finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [game, setGame] = useState<ReturnType<typeof pickClimb> | null>(null);
  /** Số tầng đã qua */
  const [floor, setFloor] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [used, setUsed] = useState<Help[]>([]);
  const [hidden, setHidden] = useState<number[]>([]);
  const [hint, setHint] = useState<ReturnType<typeof askBibi> | null>(null);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [reached, setReached] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  const delay = useDelay();
  const answers = useAnswerLog();

  const route = game?.route ?? [];
  const question: GameQuestion | undefined = route[floor];
  const wrong = picked !== null && question !== undefined && picked !== question.correctIndex;

  const start = async () => {
    setLoading(true);
    setGame(pickClimb(gameQuestions(await loadRunPool(unitIds))));
    setFloor(0);
    setPicked(null);
    setUsed([]);
    setHidden([]);
    setHint(null);
    setMissed([]);
    setLoading(false);
    setPhase('play');
  };

  const finish = (at: number) => {
    answers.flush();
    rememberSeen(route.slice(0, floor + 1).map((q) => q.id));
    setReached(at);
    setResult(finishGame({ key: 'climb', score: at, xp: climbXp(at) }));
    setPhase('over');
  };

  const answer = (i: number) => {
    if (phase !== 'play' || picked !== null || !question || i >= question.options.length || hidden.includes(i)) return;
    setPicked(i);
    const right = i === question.correctIndex;
    // Nhờ trợ giúp mới đúng thì chưa chắc là đã nhớ
    if (!right || (hidden.length === 0 && !hint)) answers.note(question.exercise, right);
    if (!right) {
      playWrongSound(state.soundEnabled);
      setMissed([{ question, picked: i }]);
      return;
    }
    const now = floor + 1;
    ((CAMPS as readonly number[]).includes(now) ? playComboSound : playCorrectSound)(state.soundEnabled);
    delay(() => {
      if (now >= SUMMIT) {
        finish(SUMMIT);
        return;
      }
      setFloor(now);
      setPicked(null);
      setHidden([]);
      setHint(null);
      window.scrollTo({ top: 0 });
    }, 900);
  };

  const help = (kind: Help) => {
    if (!game || !question || picked !== null || used.includes(kind)) return;
    if (kind === 'fifty') setHidden(fiftyFifty(question));
    if (kind === 'bibi') setHint(askBibi(question, floor + 1, hidden));
    if (kind === 'swap') {
      const spare = game.spares.get(climbLevel(floor + 1));
      if (!spare) return;
      setGame({ ...game, route: route.map((q, i) => (i === floor ? spare : q)) });
      setHidden([]);
      setHint(null);
    }
    setUsed([...used, kind]);
  };

  useKeyDown((e) => {
    if (/^[1-4]$/.test(e.key)) answer(Number(e.key) - 1);
    if (e.key === 'Enter' && wrong) {
      e.preventDefault();
      finish(campBelow(floor));
    }
  });

  const best = state.activity.games.climb?.best;
  const helps: Array<{ kind: Help; label: string; icon: React.ReactNode }> = [
    { kind: 'fifty', label: '50:50', icon: <span className="text-2xs">½</span> },
    { kind: 'bibi', label: 'Hỏi Bibi', icon: <HelpCircle className="h-4 w-4" /> },
    { kind: 'swap', label: 'Đổi câu', icon: <Shuffle className="h-4 w-4" /> },
  ];

  return (
    <GameFrame
      title={GAME.title}
      width={phase === 'play' ? 'wide' : 'narrow'}
      stats={
        phase === 'play' && (
          <StatChip tone="emerald" label="Tầng đang leo">
            Tầng {Math.min(floor + 1, SUMMIT)}/{SUMMIT}
          </StatChip>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<Climb3DIcon size={48} />}
          best={best === undefined ? undefined : `Lần leo cao nhất: tầng ${best}`}
          loading={loading}
          onStart={() => void start()}
        >
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} />
        </GameStart>
      )}

      {phase === 'play' && question && (
        <div className="lg:flex lg:items-start lg:gap-8">
          <Mountain
            floor={floor}
            className="flex gap-0.5 h-7 mb-5 lg:mb-0 lg:h-auto lg:w-40 lg:shrink-0 lg:flex-col-reverse lg:gap-1.5"
          />
          <div className="min-w-0 flex-1 max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {helps.map(({ kind, label, icon }) => (
                <button
                  key={kind}
                  type="button"
                  disabled={used.includes(kind) || picked !== null}
                  onClick={() => help(kind)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 text-xs font-black text-slate-700 dark:text-slate-200 enabled:cursor-pointer enabled:hover:border-sky-400 disabled:opacity-45 ${
                    used.includes(kind) ? 'line-through' : ''
                  }`}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
            <div key={question.id} className="space-y-5 animate-pop">
              <QuestionBody question={question} revealed={picked !== null} />
              {hint && (
                <BibiMascot
                  mood="thinking"
                  size={64}
                  bubbleText={`Mình nghĩ là phương án ${hint.index + 1}, chắc khoảng ${hint.sure}%.`}
                />
              )}
              <AnswerGrid
                options={question.options}
                mono={question.mono}
                picked={picked}
                correct={picked === null ? null : question.correctIndex}
                hidden={hidden}
                hinted={hint?.index ?? null}
                locked={picked !== null}
                onPick={answer}
              />
            </div>
            {wrong && (
              <div
                role="status"
                className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-4 space-y-3"
              >
                <p className="text-sm font-black text-rose-800 dark:text-rose-200">
                  Trượt chân ở tầng {floor + 1}!{' '}
                  {campBelow(floor) > 0 ? `Bạn được giữ lại ở trại tầng ${campBelow(floor)}.` : 'Chưa qua trại nào nên phải về chân núi.'}
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{question.why}</p>
                <DuoButton variant="red" onClick={() => finish(campBelow(floor))}>
                  Xem kết quả
                </DuoButton>
              </div>
            )}
          </div>
        </div>
      )}

      {phase === 'over' && result && (
        <GameOver
          title={reached === SUMMIT ? 'Bạn đã lên tới đỉnh!' : reached > 0 ? `Dừng ở trại tầng ${reached}` : 'Về lại chân núi'}
          mood={reached > 0 ? 'cheering' : 'encouraging'}
          celebrate={reached === SUMMIT || result.isRecord}
          isRecord={result.isRecord && reached > 0}
          stats={[
            { label: 'Câu đúng', value: String(reached === SUMMIT ? SUMMIT : floor) },
            { label: 'Trợ giúp đã dùng', value: `${used.length}/3` },
          ]}
          xp={result.xp}
          replayLabel="LEO LẠI"
          onReplay={() => void start()}
        >
          <MissedList missed={missed} />
          {reached > 0 && reached < SUMMIT && (
            <p className={`p-4 text-center text-sm font-bold ${PANEL}`}>Lần sau lấy đà từ những câu đã biết nhé!</p>
          )}
        </GameOver>
      )}
    </GameFrame>
  );
};
