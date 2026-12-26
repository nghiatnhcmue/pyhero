import React, { useMemo, useState } from 'react';
import { FLASHCARDS, type Flashcard } from '../../data/cards/index.ts';
import { getUnitById } from '../../data/curriculum/index.ts';
import { reviewCard } from '../../lib/engine/activity.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { shuffled } from '../../lib/engine/shuffle.ts';
import { useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { cardCounts, cardRun, CARDS_PER_RUN } from '../../lib/practice/cards.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Cards3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, MeterBar, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';

const INFO = practiceInfo('cards');

const Face: React.FC<{ card: Flashcard; side: 'front' | 'back'; hint: string }> = ({ card, side, hint }) => {
  const text = card[side];
  // Mặt trước của thẻ giá trị là biểu thức; khái niệm và lời giải thích là câu chữ
  const isCode = card.kind === 'value';
  const size = text.length <= 14 ? 'text-3xl sm:text-4xl' : text.length <= 40 ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl';
  return (
    <span
      className={`flip-face rounded-3xl border-2 p-6 flex flex-col items-center justify-center text-center ${
        side === 'front'
          ? 'border-violet-300 bg-white shadow-[0_6px_0_#C4B5FD] dark:border-violet-800 dark:bg-[#131F2E] dark:shadow-[0_6px_0_#2E1065]'
          : 'flip-back border-emerald-300 bg-emerald-50 shadow-[0_6px_0_#6EE7B7] dark:border-emerald-800 dark:bg-emerald-950 dark:shadow-[0_6px_0_#022C22]'
      }`}
    >
      <span className="absolute left-5 top-4 text-xs font-black text-slate-500 dark:text-slate-400">
        Unit {getUnitById(card.unitId)?.number}
      </span>
      <span
        className={`max-w-full whitespace-pre-wrap break-words leading-snug font-extrabold ${size} ${isCode ? 'font-mono text-left' : ''}`}
      >
        {text}
      </span>
      <span className="absolute bottom-4 text-xs font-bold text-slate-500 dark:text-slate-400">{hint}</span>
    </span>
  );
};

export const CardsPage: React.FC = () => {
  const { state, changeActivity } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [total, setTotal] = useState(0);
  const [forgotten, setForgotten] = useState<Flashcard[]>([]);
  const [xp, setXp] = useState(0);

  const today = toDateStr(new Date());
  const cards = useMemo(() => FLASHCARDS.filter((c) => unitIds.includes(c.unitId)), [unitIds]);
  const progress = state.activity.cards;
  const counts = cardCounts(cards, progress, today);
  const card = queue[0];

  const start = () => {
    const run = cardRun(cards, progress, today);
    // Hết thẻ tới hạn thì vẫn lật xem lại được
    const deck = run.length > 0 ? run : shuffled(cards).slice(0, CARDS_PER_RUN);
    setQueue(deck);
    setTotal(deck.length);
    setForgotten([]);
    setXp(0);
    setFlipped(false);
    setPhase('play');
  };

  const answer = (remembered: boolean) => {
    if (!card || !flipped) return;
    (remembered ? playCorrectSound : playWrongSound)(state.soundEnabled);
    const isRepeat = forgotten.includes(card);
    // Vừa xem đáp án xong mà nhớ thì chưa tính là nhớ lâu
    if (!isRepeat) {
      const earned = changeActivity((activity, day) => reviewCard(activity, card.id, remembered, day));
      setXp(xp + earned);
    }
    if (!remembered && !isRepeat) setForgotten([...forgotten, card]);
    const rest = remembered ? queue.slice(1) : [...queue.slice(1), card];
    setFlipped(false);
    setQueue(rest);
    if (rest.length === 0) setPhase('over');
  };

  useKeyDown((e) => {
    if (phase !== 'play') return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setFlipped(true);
    }
    if (e.key === '1') answer(false);
    if (e.key === '2') answer(true);
  });

  return (
    <GameFrame
      title={INFO.title}
      backTo="/practice"
      stats={
        phase === 'play' && (
          <StatChip label="Thẻ còn lại">
            Còn {queue.length} thẻ
          </StatChip>
        )
      }
    >
      {phase === 'start' && (
        <GameStart {...INFO} icon={<Cards3DIcon size={48} />} startLabel={counts.due + counts.fresh > 0 ? 'BẮT ĐẦU' : 'LẬT XEM LẠI'} onStart={start}>
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Thẻ của" />
          <dl className="grid grid-cols-3 gap-2.5 text-center">
            {[
              { label: 'Tới hạn ôn', value: counts.due },
              { label: 'Chưa gặp', value: counts.fresh },
              { label: 'Đã thuộc', value: counts.known },
            ].map((s) => (
              <div key={s.label} className="flex flex-col-reverse rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-2.5">
                <dt className="text-2xs font-bold text-slate-500 dark:text-slate-400">{s.label}</dt>
                <dd className="text-xl font-black tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
        </GameStart>
      )}

      {phase === 'play' && card && (
        <div className="max-w-xl mx-auto space-y-6">
          <MeterBar value={(total - queue.length) / total} label="Số thẻ đã nhớ" color="bg-[#58CC02]" className="h-3.5" />
          <button
            key={`${card.id}-${queue.length}`}
            type="button"
            onClick={() => setFlipped(!flipped)}
            aria-label={flipped ? `Mặt sau: ${card.back}` : `Mặt trước: ${card.front}. Bấm để lật`}
            className={`flip-tile block w-full h-72 sm:h-80 cursor-pointer ${flipped ? 'is-open' : ''}`}
          >
            <span className="flip-inner">
              <Face card={card} side="front" hint="Nhớ ra rồi hãy bấm để lật" />
              <Face card={card} side="back" hint="Bạn có nhớ đúng không?" />
            </span>
          </button>
          <div className={`grid grid-cols-2 gap-3 ${flipped ? '' : 'invisible'}`}>
            <DuoButton variant="amber" size="lg" onClick={() => answer(false)}>
              Chưa nhớ
            </DuoButton>
            <DuoButton variant="green" size="lg" onClick={() => answer(true)}>
              Nhớ rồi
            </DuoButton>
          </div>
        </div>
      )}

      {phase === 'over' && (
        <GameOver
          title="Hết lượt thẻ rồi!"
          mood="cheering"
          celebrate={forgotten.length <= total / 3}
          stats={[
            { label: 'Nhớ ngay', value: `${total - forgotten.length}/${total}` },
            { label: 'Mai gặp lại', value: String(forgotten.length) },
          ]}
          xp={xp}
          replayLabel="LƯỢT NỮA"
          onReplay={start}
          backTo="/practice"
          backLabel="Cách luyện khác"
        >
          {forgotten.length > 0 && (
            <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-5 space-y-3">
              <h2 className="text-base font-black">Thẻ cần xem thêm</h2>
              <dl className="space-y-3 text-sm">
                {forgotten.map((c) => (
                  <div key={c.id} className="space-y-1">
                    <dt className={`font-bold whitespace-pre-wrap ${c.kind === 'value' ? 'font-mono' : ''}`}>{c.front}</dt>
                    <dd className={`font-semibold text-emerald-700 dark:text-emerald-300 ${c.kind === 'value' ? 'font-mono' : ''}`}>
                      {c.back}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </GameOver>
      )}
    </GameFrame>
  );
};
