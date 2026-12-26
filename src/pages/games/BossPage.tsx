import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Shield, Swords, Wand2 } from 'lucide-react';
import { BOSSES, type Boss } from '../../data/games/bosses.ts';
import { getUnitById } from '../../data/curriculum/index.ts';
import { gameInfo } from '../../lib/games/catalog.ts';
import {
  BOSS_HP,
  ITEM_LABEL,
  TURN_SECONDS,
  battleDeck,
  battleResult,
  battleStars,
  battleXp,
  newBattle,
  spendItem,
  strike,
  type BattleItem,
} from '../../lib/games/battle.ts';
import { fiftyFifty } from '../../lib/games/climb.ts';
import { loadRunPool, useAnswerLog, useCountdown, useDelay, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { gameQuestions, rememberSeen, type GameQuestion } from '../../lib/games/questions.ts';
import { playComboSound, playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Flame3DIcon, Heart3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { GameFrame, MeterBar, PANEL, StatChip, Stars } from '../../components/games/GameFrame.tsx';
import { GameOver, MissedList, type MissedQuestion } from '../../components/games/GameOver.tsx';
import { Monster } from '../../components/games/Monster.tsx';
import { AnswerGrid, QuestionBody } from '../../components/games/QuestionCard.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const GAME = gameInfo('boss');
const ITEM_ICON: Record<BattleItem, React.ReactNode> = {
  shield: <Shield className="h-4 w-4" />,
  double: <Swords className="h-4 w-4" />,
  fifty: <Wand2 className="h-4 w-4" />,
};

const BossGallery: React.FC<{ onPick: (boss: Boss) => void }> = ({ onPick }) => {
  const { state } = useAppStore();
  const { learned } = useUnitScope();
  return (
    <div className="space-y-5">
      <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
        Chọn con trùm muốn đấu. Câu hỏi lấy từ đúng Unit của nó, thắng mà còn đủ 3 mạng thì được 3 sao.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {BOSSES.map((boss) => {
          const unit = getUnitById(boss.unitId)!;
          const stars = state.activity.games[`boss:${boss.unitId}`]?.best ?? 0;
          return (
            <button
              key={boss.unitId}
              type="button"
              onClick={() => onPick(boss)}
              className={`p-3 sm:p-4 flex flex-col items-center text-center gap-1.5 cursor-pointer transition-transform hover:-translate-y-1 active:translate-y-0.5 ${PANEL}`}
            >
              <Monster look={boss.look} size={92} mood={stars > 0 ? 'beaten' : 'normal'} />
              <span className="text-sm font-black leading-tight">{boss.name}</span>
              <span className="text-2xs font-bold leading-tight text-slate-500 dark:text-slate-400">
                Unit {unit.number}: {unit.title}
              </span>
              {stars > 0 ? (
                <Stars count={stars} size={16} />
              ) : (
                <span className="text-2xs font-black text-slate-500 dark:text-slate-400">
                  {learned.includes(boss.unitId) ? 'Chưa hạ' : 'Chưa học Unit này'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Fight: React.FC<{ boss: Boss; onLeave: () => void }> = ({ boss, onLeave }) => {
  const { state, finishGame } = useAppStore();
  const [deck, setDeck] = useState<GameQuestion[]>([]);
  const [at, setAt] = useState(0);
  const [battle, setBattle] = useState(newBattle);
  const [picked, setPicked] = useState<number | null>(null);
  /** ask: đang chờ trả lời, hit: vừa đánh trúng, missed: vừa sai, đang đọc giải thích */
  const [step, setStep] = useState<'intro' | 'loading' | 'ask' | 'hit' | 'missed' | 'over'>('intro');
  const [hidden, setHidden] = useState<number[]>([]);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  const delay = useDelay();
  const answers = useAnswerLog();
  const clock = useCountdown(() => resolve(null));
  const question = deck[at % Math.max(1, deck.length)];
  const unit = getUnitById(boss.unitId)!;

  const start = async () => {
    setStep('loading');
    setDeck(battleDeck(gameQuestions(await loadRunPool([boss.unitId]))));
    setAt(0);
    setBattle(newBattle());
    setPicked(null);
    setHidden([]);
    setMissed([]);
    setStep('ask');
    clock.start(TURN_SECONDS);
  };

  const next = (after: typeof battle) => {
    if (battleResult(after)) {
      answers.flush();
      rememberSeen(deck.slice(0, at + 1).map((q) => q.id));
      setResult(finishGame({ key: `boss:${boss.unitId}`, score: battleStars(after), xp: battleXp(after) }));
      setStep('over');
      return;
    }
    setAt(at + 1);
    setPicked(null);
    setHidden([]);
    setStep('ask');
    clock.start(TURN_SECONDS);
  };

  /** null: hết giờ mà chưa trả lời */
  function resolve(choice: number | null) {
    if (step !== 'ask' || !question) return;
    const correct = choice === question.correctIndex;
    const after = strike(battle, correct, question.level, clock.left);
    clock.stop();
    setPicked(choice);
    // Đã bỏ bớt hai phương án sai thì trả lời đúng chưa chắc là đã nhớ
    if (!correct || hidden.length === 0) answers.note(question.exercise, correct);
    setBattle(after);
    if (correct) {
      (after.combo >= 3 ? playComboSound : playCorrectSound)(state.soundEnabled);
      setStep('hit');
      delay(() => next(after), 950);
    } else {
      playWrongSound(state.soundEnabled);
      setMissed((list) => [...list, { question, picked: choice }]);
      setStep('missed');
    }
  }

  const spend = (item: BattleItem) => {
    if (step !== 'ask') return;
    const after = spendItem(battle, item);
    if (after === battle || (item === 'fifty' && hidden.length > 0)) return;
    setBattle(after);
    if (item === 'fifty') setHidden(fiftyFifty(question));
  };

  useKeyDown((e) => {
    if (step === 'ask' && /^[1-4]$/.test(e.key) && !hidden.includes(Number(e.key) - 1)) resolve(Number(e.key) - 1);
    if (step === 'missed' && e.key === 'Enter') {
      e.preventDefault();
      next(battle);
    }
  });

  if (step === 'intro' || step === 'loading') {
    return (
      <div className="flex justify-center py-2 sm:py-8">
        <div className={`max-w-md w-full p-6 sm:p-8 text-center space-y-4 ${PANEL}`}>
          <Monster look={boss.look} size={168} className="mx-auto animate-float" />
          <h2 className="text-2xl font-black">{boss.name}</h2>
          <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
            Unit {unit.number}: {unit.title}
          </p>
          <p className="rounded-2xl bg-slate-100 dark:bg-slate-800 px-4 py-3 text-sm font-bold">“{boss.taunt}”</p>
          <ul className="space-y-1.5 text-left text-sm font-semibold text-slate-700 dark:text-slate-200">
            {GAME.rules.map((rule) => (
              <li key={rule} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-500" />
                {rule}
              </li>
            ))}
          </ul>
          <DuoButton variant="purple" size="lg" fullWidth disabled={step === 'loading'} onClick={() => void start()}>
            {step === 'loading' ? 'Đang lấy câu hỏi…' : 'VÀO TRẬN'}
          </DuoButton>
          <button
            type="button"
            onClick={onLeave}
            className="text-xs font-extrabold text-slate-500 dark:text-slate-400 underline underline-offset-4 cursor-pointer"
          >
            Chọn trùm khác
          </button>
        </div>
      </div>
    );
  }

  if (step === 'over' && result) {
    const won = battleResult(battle) === 'won';
    return (
      <GameOver
        title={won ? `Đã hạ ${boss.name}!` : `${boss.name} còn ${battle.hp} máu`}
        mood={won ? 'cheering' : 'encouraging'}
        celebrate={won}
        stars={battleStars(battle)}
        stats={[
          { label: 'Câu đúng', value: `${battle.correct}/${battle.answered}` },
          { label: 'Mạng còn', value: String(battle.lives) },
        ]}
        xp={result.xp}
        replayLabel={won ? 'ĐẤU LẠI' : 'PHỤC THÙ'}
        onReplay={() => void start()}
      >
        <MissedList missed={missed} />
        <DuoButton variant="outline" fullWidth onClick={onLeave}>
          Chọn trùm khác
        </DuoButton>
      </GameOver>
    );
  }

  const hit = battle.lastHit;
  return (
    <div className="space-y-5">
      <div className={`relative p-4 sm:p-5 flex items-center gap-4 ${PANEL}`}>
        <div className="relative shrink-0">
          <Monster
            look={boss.look}
            size={104}
            mood={battle.hp <= 0 ? 'beaten' : step === 'hit' ? 'hurt' : 'normal'}
            className={step === 'hit' ? 'animate-shake' : ''}
          />
          {step === 'hit' && hit && (
            <span className="absolute -top-1 right-0 rounded-xl bg-rose-600 px-2 py-0.5 text-base font-black text-white animate-pop">
              -{hit.damage}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="truncate text-base sm:text-lg font-black">{boss.name}</h2>
            <span className="text-xs font-black tabular-nums text-slate-500 dark:text-slate-400">
              {battle.hp}/{BOSS_HP}
            </span>
          </div>
          <MeterBar value={battle.hp / BOSS_HP} label="Máu của trùm" color="bg-rose-500" className="h-5" />
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1" aria-label={`Bạn còn ${battle.lives} mạng`}>
              {[1, 2, 3].map((i) => (
                <Heart3DIcon key={i} size={22} filled={i <= battle.lives} />
              ))}
              {battle.shieldUp && (
                <span title="Đang có khiên" className="ml-1 text-sky-700 dark:text-sky-300">
                  <Shield className="h-5 w-5 fill-sky-200 dark:fill-sky-900" />
                </span>
              )}
            </span>
            {battle.combo >= 2 && (
              <StatChip tone="amber" label="Đúng liên tiếp">
                <Flame3DIcon size={15} active /> x{battle.combo}
              </StatChip>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <MeterBar
          value={step === 'ask' ? clock.left / TURN_SECONDS : 0}
          label="Thời gian của lượt này"
          color={clock.left <= 8 ? 'bg-rose-500' : 'bg-[#1CB0F6]'}
          className="h-3 flex-1"
          smooth={false}
        />
        <span className="w-9 text-right text-xs font-black tabular-nums">{Math.ceil(clock.left)}s</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(ITEM_LABEL) as BattleItem[]).map((item) => (
          <button
            key={item}
            type="button"
            title={ITEM_LABEL[item].note}
            disabled={step !== 'ask' || battle.items[item] === 0}
            onClick={() => spend(item)}
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition ${
              (item === 'double' && battle.doubleUp) || (item === 'shield' && battle.shieldUp)
                ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-700 dark:text-slate-200'
            } enabled:cursor-pointer enabled:hover:border-purple-400 disabled:opacity-50`}
          >
            {ITEM_ICON[item]} {ITEM_LABEL[item].name}
            <span className="tabular-nums text-slate-500 dark:text-slate-400">x{battle.items[item]}</span>
          </button>
        ))}
      </div>

      <div key={at} className="space-y-5 animate-pop">
        <QuestionBody question={question} revealed={step !== 'ask'} />
        <AnswerGrid
          options={question.options}
          mono={question.mono}
          picked={picked}
          correct={step === 'ask' ? null : question.correctIndex}
          hidden={hidden}
          locked={step !== 'ask'}
          onPick={resolve}
        />
      </div>

      {step === 'missed' && (
        <div
          role="status"
          className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-4 space-y-3"
        >
          <p className="text-sm font-black text-rose-800 dark:text-rose-200">
            {picked === null ? 'Hết giờ!' : 'Chưa đúng!'}{' '}
            {hit?.blocked ? 'Khiên đã đỡ đòn, bạn không mất mạng.' : 'Trùm đánh trúng, bạn mất 1 mạng.'}
          </p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{question.why}</p>
          <DuoButton variant="red" onClick={() => next(battle)}>
            {battleResult(battle) ? 'Xem kết quả' : 'Đánh tiếp'}
          </DuoButton>
        </div>
      )}
    </div>
  );
};

export const BossPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const boss = BOSSES.find((b) => b.unitId === params.get('unit'));
  return (
    <GameFrame title={GAME.title} width={boss ? 'narrow' : 'wide'}>
      {boss ? (
        <Fight key={boss.unitId} boss={boss} onLeave={() => setParams({}, { replace: true })} />
      ) : (
        <BossGallery onPick={(b) => setParams({ unit: b.unitId })} />
      )}
    </GameFrame>
  );
};
