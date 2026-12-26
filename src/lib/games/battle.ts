/** Đấu trùm: trả lời đúng để đánh, sai hoặc hết giờ thì trùm đánh lại. */
import type { Rng } from '../engine/shuffle.ts';
import { freshFirst, shuffleOptions, type GameQuestion } from './questions.ts';

export const BOSS_HP = 100;
export const BATTLE_LIVES = 3;
export const TURN_SECONDS = 30;
/** Đúng liên tiếp chừng này câu thì được một vật phẩm */
const COMBO_FOR_ITEM = 3;

export type BattleItem = 'shield' | 'double' | 'fifty';
const ITEM_ORDER: BattleItem[] = ['shield', 'double', 'fifty'];
export const ITEM_LABEL: Record<BattleItem, { name: string; note: string }> = {
  shield: { name: 'Khiên', note: 'Đỡ một đòn của trùm' },
  double: { name: 'Cú đúp', note: 'Đòn đúng tiếp theo mạnh gấp đôi' },
  fifty: { name: 'Bỏ 2 sai', note: 'Loại 2 phương án sai' },
};

export interface BattleState {
  hp: number;
  lives: number;
  combo: number;
  correct: number;
  answered: number;
  items: Record<BattleItem, number>;
  /** Vật phẩm đang có hiệu lực */
  shieldUp: boolean;
  doubleUp: boolean;
  lastHit: { damage: number; blocked: boolean; onBoss: boolean } | null;
}

export const newBattle = (): BattleState => ({
  hp: BOSS_HP,
  lives: BATTLE_LIVES,
  combo: 0,
  correct: 0,
  answered: 0,
  items: { shield: 1, double: 0, fifty: 1 },
  shieldUp: false,
  doubleUp: false,
  lastHit: null,
});

/** Trả lời nhanh, câu khó và đúng liên tiếp đều làm đòn mạnh hơn */
export function battleDamage(combo: number, level: number, secondsLeft: number): number {
  return 9 + level + Math.min(combo, 4) + (secondsLeft >= TURN_SECONDS / 2 ? 3 : 0);
}

export function strike(state: BattleState, isCorrect: boolean, level: number, secondsLeft: number): BattleState {
  const answered = state.answered + 1;
  if (!isCorrect) {
    const blocked = state.shieldUp;
    return {
      ...state,
      answered,
      combo: 0,
      shieldUp: false,
      doubleUp: false,
      lives: blocked ? state.lives : state.lives - 1,
      lastHit: { damage: blocked ? 0 : 1, blocked, onBoss: false },
    };
  }
  const damage = battleDamage(state.combo, level, secondsLeft) * (state.doubleUp ? 2 : 1);
  const combo = state.combo + 1;
  const items = { ...state.items };
  if (combo % COMBO_FOR_ITEM === 0) items[ITEM_ORDER[(combo / COMBO_FOR_ITEM - 1) % ITEM_ORDER.length]] += 1;
  return {
    ...state,
    answered,
    combo,
    items,
    correct: state.correct + 1,
    doubleUp: false,
    hp: Math.max(0, state.hp - damage),
    lastHit: { damage, blocked: false, onBoss: true },
  };
}

export function spendItem(state: BattleState, item: BattleItem): BattleState {
  if (state.items[item] <= 0) return state;
  if ((item === 'shield' && state.shieldUp) || (item === 'double' && state.doubleUp)) return state;
  return {
    ...state,
    items: { ...state.items, [item]: state.items[item] - 1 },
    shieldUp: state.shieldUp || item === 'shield',
    doubleUp: state.doubleUp || item === 'double',
  };
}

const DECK_SIZE = 18;

/** Câu dễ trước, câu khó sau */
export function battleDeck(questions: readonly GameQuestion[], rng: Rng = Math.random): GameQuestion[] {
  return freshFirst(questions, rng)
    .slice(0, DECK_SIZE)
    .sort((a, b) => a.level - b.level)
    .map((q) => shuffleOptions(q, rng));
}

export const battleResult = (state: BattleState): 'won' | 'lost' | null =>
  state.hp <= 0 ? 'won' : state.lives <= 0 ? 'lost' : null;

/** Thắng còn nguyên 3 mạng được 3 sao */
export const battleStars = (state: BattleState): number => (state.hp <= 0 ? Math.max(1, state.lives) : 0);

export const battleXp = (state: BattleState): number =>
  battleResult(state) === 'won' ? 12 + battleStars(state) * 4 : Math.min(8, state.correct);
