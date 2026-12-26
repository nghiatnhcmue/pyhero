import React, { useState } from 'react';
import { FLASHCARDS } from '../../data/cards/index.ts';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { gameInfo } from '../../lib/games/catalog.ts';
import { useDelay, useElapsed, useUnitScope } from '../../lib/games/hooks.ts';
import {
  MEMORY_PAIRS,
  buildTiles,
  memoryScore,
  memoryStars,
  memoryXp,
  pickPairs,
  type MemoryTile,
} from '../../lib/games/memory.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Memory3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';

const GAME = gameInfo('memory');

/** Thẻ ít chữ thì viết to */
const tileText = (text: string): string =>
  text.length <= 6 ? 'text-lg sm:text-2xl' : text.length <= 12 ? 'text-xs sm:text-lg' : 'text-2xs sm:text-sm';

export const MemoryPage: React.FC = () => {
  const { state, finishGame } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [phase, setPhase] = useState<'start' | 'play' | 'over'>('start');
  const [tiles, setTiles] = useState<MemoryTile[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [turns, setTurns] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof finishGame> | null>(null);
  const time = useElapsed(phase === 'play');
  const delay = useDelay();
  const pairs = tiles.length / 2;

  const start = () => {
    // Unit chưa đủ thẻ thì mượn thẻ của các Unit đứng trước
    const last = CURRICULUM_UNITS.findIndex((u) => u.id === unitIds.at(-1));
    const earlier = CURRICULUM_UNITS.slice(0, last).map((u) => u.id);
    const pick = (ids: string[]) => FLASHCARDS.filter((c) => ids.includes(c.unitId));
    setTiles(buildTiles(pickPairs(pick(unitIds), MEMORY_PAIRS, pick(earlier))));
    setOpen([]);
    setMatched([]);
    setTurns(0);
    setPhase('play');
  };

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || matched.includes(tiles[i].pair)) return;
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    const usedTurns = turns + 1;
    setTurns(usedTurns);
    const [a, b] = now.map((k) => tiles[k]);
    if (a.pair !== b.pair) {
      playWrongSound(state.soundEnabled);
      delay(() => setOpen([]), 1150);
      return;
    }
    playCorrectSound(state.soundEnabled);
    const all = [...matched, a.pair];
    setMatched(all);
    setOpen([]);
    if (all.length < pairs) return;
    const took = Math.round(time.read());
    delay(() => {
      setSeconds(took);
      const stars = memoryStars(usedTurns, pairs);
      setResult(finishGame({ key: 'memory', score: memoryScore(usedTurns, pairs, took), xp: memoryXp(stars) }));
      setPhase('over');
    }, 900);
  };

  const best = state.activity.games.memory?.best;
  return (
    <GameFrame
      title={GAME.title}
      stats={
        phase === 'play' && (
          <>
            <StatChip label="Số lượt lật">{turns} lượt</StatChip>
            <StatChip tone="emerald" label="Cặp đã ghép">
              {matched.length}/{pairs}
            </StatChip>
          </>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...GAME}
          icon={<Memory3DIcon size={48} />}
          best={best === undefined ? undefined : `Kỷ lục của bạn: ${best} điểm`}
          onStart={start}
        >
          <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Thẻ lấy từ" />
        </GameStart>
      )}

      {phase === 'play' && (
        <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
          {tiles.map((tile, i) => {
            const isMatched = matched.includes(tile.pair);
            const isOpen = isMatched || open.includes(i);
            return (
              <button
                key={tile.key}
                type="button"
                onClick={() => flip(i)}
                aria-label={isOpen ? tile.text : `Thẻ úp số ${i + 1}`}
                className={`flip-tile h-24 sm:h-32 ${isOpen ? 'is-open' : 'cursor-pointer'}`}
              >
                <span className="flip-inner">
                  <span className="flip-face rounded-2xl border-2 border-fuchsia-300 dark:border-fuchsia-800 bg-gradient-to-br from-fuchsia-500 to-purple-600 shadow-[0_4px_0_#6B21A8] flex items-center justify-center">
                    <span className="font-mono text-xl font-black text-white/80">{'{ }'}</span>
                  </span>
                  <span
                    className={`flip-face flip-back rounded-2xl border-2 flex items-center justify-center p-1.5 text-center font-mono leading-snug font-bold break-all ${tileText(tile.text)} ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-100'
                        : tile.side === 'front'
                          ? 'border-sky-300 bg-white text-slate-800 dark:border-sky-700 dark:bg-[#131F2E] dark:text-slate-100'
                          : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-100'
                    }`}
                  >
                    {isOpen ? tile.text : ''}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {phase === 'over' && result && (
        <GameOver
          title="Đã ghép xong!"
          mood="cheering"
          celebrate
          isRecord={result.isRecord}
          stars={memoryStars(turns, pairs)}
          stats={[
            { label: 'Lượt lật', value: String(turns) },
            { label: 'Thời gian', value: `${seconds}s` },
            { label: 'Điểm', value: String(memoryScore(turns, pairs, seconds)) },
          ]}
          xp={result.xp}
          onReplay={start}
        >
          <div className={`p-5 space-y-3 ${PANEL}`}>
            <h2 className="text-base font-black">Các cặp vừa ghép</h2>
            <dl className="space-y-1.5 font-mono text-[0.8125rem] font-bold">
              {tiles
                .filter((t) => t.side === 'front')
                .map((t) => (
                  <div key={t.key} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <dt className="break-all">{t.text}</dt>
                    <dd className="text-emerald-700 dark:text-emerald-300">
                      {tiles.find((o) => o.pair === t.pair && o.side === 'back')!.text}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        </GameOver>
      )}
    </GameFrame>
  );
};
