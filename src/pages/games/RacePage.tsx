import React, { useState } from 'react';
import { Flame3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { GameFrame, MeterBar, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver, MissedList, type MissedQuestion } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { AnswerGrid, QuestionBody } from '../../components/games/QuestionCard.tsx';
import { Race3DIcon } from '../../components/icons/GameIcons.tsx';
import { gameInfo } from '../../lib/games/catalog.ts';
import { loadRunPool, useAnswerLog, useCountdown, useDelay, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { gameQuestions, rememberSeen, type GameQuestion } from '../../lib/games/questions.ts';
import { RACE_SECONDS, RACE_WRONG_SECONDS, answerRace, newRace, raceDeck, raceXp } from '../../lib/games/race.ts';
import { playComboSound, playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';

const GAME = gameInfo('race');

export const RacePage: React.FC = () => {
  const { state, finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [deck, setDeck] = useState<GameQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [run, setRun] = useState(newRace);
  const [picked, setPicked] = useState<number | null>(null);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  const delay = useDelay();
  const answers = useAnswerLog();
  const clock = useCountdown(() => {
    answers.flush();
    setResult(finishGame({ key: 'race', score: run.score, xp: raceXp(run) }));
    rememberSeen(deck.slice(0, at + 1).map((q) => q.id));
    setPhase('over');
  });

  const start = async () => {
    setLoading(true);
    const pool = await loadRunPool(unitIds);
    setDeck(raceDeck(gameQuestions(pool)));
    setAt(0);
    setRun(newRace());
    setPicked(null);
    setMissed([]);
    setLoading(false);
    setPhase('play');
    clock.start(RACE_SECONDS);
  };

  // Trả lời hết câu trước khi hết giờ thì quay lại từ đầu
  const question = deck[at % Math.max(1, deck.length)];

  const answer = (i: number) => {
    if (phase !== 'play' || picked !== null || !question || i >= question.options.length) return;
    const correct = i === question.correctIndex;
    setPicked(i);
    answers.note(question.exercise, correct);
    setRun(answerRace(run, correct, question.level));
    if (correct) {
      (run.combo >= 2 ? playComboSound : playCorrectSound)(state.soundEnabled);
    } else {
      playWrongSound(state.soundEnabled);
      clock.cut(RACE_WRONG_SECONDS);
      setMissed((list) => (list.some((m) => m.question.id === question.id) ? list : [...list, { question, picked: i }]));
    }
    delay(
      () => {
        setPicked(null);
        setAt(at + 1);
      },
      correct ? 320 : 1100,
    );
  };

  useKeyDown((e) => {
    if (/^[1-4]$/.test(e.key)) answer(Number(e.key) - 1);
  });

  const best = state.activity.games.race?.best;
  const hurry = clock.left <= 10;

  return (
    <GameFrame
      title={GAME.title}
      stats={
        phase === 'play' && (
          <>
            {run.combo >= 2 && (
              <StatChip tone="amber" label="Đúng liên tiếp" className="animate-pop">
                <Flame3DIcon size={16} active /> x{run.combo}
              </StatChip>
            )}
            <StatChip label="Điểm">{run.score}</StatChip>
            <StatChip tone={hurry ? 'rose' : 'emerald'} label="Thời gian còn lại">
              {Math.ceil(clock.left)}s
            </StatChip>
          </>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<Race3DIcon size={48} />}
          best={best === undefined ? undefined : `Kỷ lục của bạn: ${best} điểm`}
          loading={loading}
          onStart={() => void start()}
        >
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} />
        </GameStart>
      )}

      {phase === 'play' && question && (
        <div className="space-y-5">
          <MeterBar
            value={clock.left / RACE_SECONDS}
            label="Thời gian còn lại"
            color={hurry ? 'bg-rose-500' : 'bg-[#58CC02]'}
            className="h-4"
            smooth={false}
          />
          <div key={at} className="space-y-5 animate-pop">
            <QuestionBody question={question} revealed={picked !== null} />
            <AnswerGrid
              options={question.options}
              mono={question.mono}
              picked={picked}
              correct={picked === null ? null : question.correctIndex}
              locked={picked !== null}
              onPick={answer}
            />
          </div>
        </div>
      )}

      {phase === 'over' && result && (
        <GameOver
          title={`${run.score} điểm`}
          mood={run.correct > run.wrong ? 'cheering' : 'encouraging'}
          celebrate={result.isRecord || run.correct >= 10}
          isRecord={result.isRecord}
          stats={[
            { label: 'Câu đúng', value: String(run.correct) },
            { label: 'Câu sai', value: String(run.wrong) },
            { label: 'Đúng liên tiếp', value: String(run.bestCombo) },
          ]}
          xp={result.xp}
          onReplay={() => void start()}
        >
          <MissedList missed={missed} />
        </GameOver>
      )}
    </GameFrame>
  );
};
