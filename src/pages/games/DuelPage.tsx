import React, { useState } from 'react';
import { gameInfo } from '../../lib/games/catalog.ts';
import {
  DUEL_KEYS,
  DUEL_SECONDS,
  DUEL_TARGET,
  answerDuel,
  duelDeck,
  duelWinner,
  expireDuel,
  newDuel,
  nextDuelRound,
  type DuelPlayer,
  type DuelState,
} from '../../lib/games/duel.ts';
import { loadRunPool, useCountdown, useDelay, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { gameQuestions, rememberSeen, type GameQuestion } from '../../lib/games/questions.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Duel3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, MeterBar, PANEL } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { AnswerGrid, CompactQuestion, QuestionBody } from '../../components/games/QuestionCard.tsx';

const GAME = gameInfo('duel');
const PLAYER_TONE = ['text-sky-700 dark:text-sky-300', 'text-rose-700 dark:text-rose-300'];
const PLAYER_BAR = ['bg-sky-500', 'bg-rose-500'];

interface SideProps {
  player: DuelPlayer;
  name: string;
  duel: DuelState;
  question: GameQuestion;
  picked: number | null;
  onPick: (player: DuelPlayer, index: number) => void;
}

const Side: React.FC<SideProps> = ({ player, name, duel, question, picked, onPick }) => {
  const { round } = duel;
  const status = round
    ? round.winner === player
      ? 'Được 1 điểm!'
      : round.winner === null
        ? 'Câu này hòa'
        : 'Đối thủ nhanh hơn'
    : duel.locked[player]
      ? 'Sai rồi, chờ câu sau'
      : '';
  return (
    <section
      aria-label={name}
      className={`flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 space-y-2.5 sm:space-y-3 ${PANEL} ${player === 0 ? 'rotate-180 sm:rotate-0' : ''} ${
        duel.locked[player] && !round ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className={`truncate text-sm font-black ${PLAYER_TONE[player]}`}>{name}</h2>
        <span role="status" className="flex-1 truncate text-xs font-bold text-slate-600 dark:text-slate-300">
          {status}
        </span>
        <span className="text-xl font-black tabular-nums">{duel.scores[player]}</span>
      </div>
      <MeterBar
        value={duel.scores[player] / DUEL_TARGET}
        label={`Điểm của ${name}`}
        color={PLAYER_BAR[player]}
        className="h-2 sm:h-2.5"
      />
      {/* Trên điện thoại hai người ngồi đối diện nên mỗi nửa có đề riêng */}
      <div className="sm:hidden">
        <CompactQuestion question={question} revealed={round !== null} />
      </div>
      <AnswerGrid
        options={question.options}
        mono={question.mono}
        picked={picked}
        correct={round ? question.correctIndex : null}
        locked={round !== null || duel.locked[player]}
        keys={DUEL_KEYS[player]}
        dense
        onPick={(i) => onPick(player, i)}
      />
    </section>
  );
};

export const DuelPage: React.FC = () => {
  const { state } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [loading, setLoading] = useState(false);
  const [names, setNames] = useState(['', '']);
  const [deck, setDeck] = useState<GameQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [duel, setDuel] = useState(newDuel);
  const [picks, setPicks] = useState<[number | null, number | null]>([null, null]);
  const delay = useDelay();
  const clock = useCountdown(() => endRound(expireDuel(duel)));

  const question = deck[at % Math.max(1, deck.length)];
  const nameOf = (p: DuelPlayer) => names[p].trim() || `Người chơi ${p + 1}`;
  const winner = duelWinner(duel);

  const start = async () => {
    setLoading(true);
    setDeck(duelDeck(gameQuestions(await loadRunPool(unitIds))));
    setAt(0);
    setDuel(newDuel());
    setPicks([null, null]);
    setLoading(false);
    setPhase('play');
    clock.start(DUEL_SECONDS);
  };

  function endRound(after: DuelState) {
    setDuel(after);
    clock.stop();
    delay(() => {
      if (duelWinner(after) !== null) {
        rememberSeen(deck.slice(0, at + 1).map((q) => q.id));
        setPhase('over');
        return;
      }
      setDuel(nextDuelRound(after));
      setPicks([null, null]);
      setAt(at + 1);
      clock.start(DUEL_SECONDS);
    }, 1700);
  }

  const pick = (player: DuelPlayer, i: number) => {
    if (phase !== 'play' || !question || i >= question.options.length || duel.round || duel.locked[player]) return;
    const correct = i === question.correctIndex;
    (correct ? playCorrectSound : playWrongSound)(state.soundEnabled);
    setPicks(player === 0 ? [i, picks[1]] : [picks[0], i]);
    const after = answerDuel(duel, player, correct);
    if (after.round) endRound(after);
    else setDuel(after);
  };

  useKeyDown((e) => {
    // Theo vị trí phím, để bộ gõ tiếng Việt không đổi chữ
    const key = e.code.replace(/^Key/, '');
    DUEL_KEYS.forEach((keys, player) => {
      const i = (keys as readonly string[]).indexOf(key);
      if (i >= 0) pick(player as DuelPlayer, i);
    });
  });

  return (
    <GameFrame title={GAME.title} width={phase === 'play' ? 'wide' : 'narrow'}>
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<Duel3DIcon size={48} />}
          loading={loading}
          showXpNote={false}
          onStart={() => void start()}
        >
          <div className="grid grid-cols-2 gap-3">
            {names.map((name, p) => (
              <label key={p} className={`text-xs font-extrabold ${PLAYER_TONE[p]}`}>
                {p === 0 ? 'Bên trái (hoặc phía trên)' : 'Bên phải (hoặc phía dưới)'}
                <input
                  value={name}
                  maxLength={18}
                  placeholder={`Người chơi ${p + 1}`}
                  onChange={(e) => setNames(names.map((n, i) => (i === p ? e.target.value : n)))}
                  className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1220] px-3.5 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100"
                />
              </label>
            ))}
          </div>
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} />
        </GameStart>
      )}

      {phase === 'play' && question && (
        <div className="flex flex-col gap-3 h-[calc(100dvh-6.75rem)] sm:block sm:h-auto sm:space-y-4">
          <MeterBar
            value={duel.round ? 0 : clock.left / DUEL_SECONDS}
            label="Thời gian của câu này"
            color="bg-amber-400"
            className="h-2.5 sm:h-3 shrink-0"
            smooth={false}
          />
          <div className="hidden sm:block max-w-3xl mx-auto">
            <QuestionBody question={question} revealed={duel.round !== null} />
          </div>
          <div className="flex-1 min-h-0 flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-5">
            {([0, 1] as const).map((player) => (
              <Side
                key={player}
                player={player}
                name={nameOf(player)}
                duel={duel}
                question={question}
                picked={picks[player]}
                onPick={pick}
              />
            ))}
          </div>
        </div>
      )}

      {phase === 'over' && winner !== null && (
        <GameOver
          title={`${nameOf(winner)} thắng!`}
          mood="cheering"
          celebrate
          stats={([0, 1] as const).map((p) => ({ label: nameOf(p), value: String(duel.scores[p]) }))}
          replayLabel="ĐẤU LẠI"
          onReplay={() => void start()}
        />
      )}
    </GameFrame>
  );
};
