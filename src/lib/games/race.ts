/** Đua tốc độ: trả lời được càng nhiều càng tốt trước khi hết giờ. */
import { shuffled, type Rng } from '../engine/shuffle.ts';
import { freshFirst, isQuickRead, shuffleOptions, type GameQuestion } from './questions.ts';

export const RACE_SECONDS = 60;
export const RACE_WRONG_SECONDS = 4;

export interface RaceState {
  score: number;
  combo: number;
  bestCombo: number;
  correct: number;
  wrong: number;
}

export const newRace = (): RaceState => ({ score: 0, combo: 0, bestCombo: 0, correct: 0, wrong: 0 });

/** Câu khó được nhiều điểm hơn, đúng liên tiếp được thưởng thêm tới câu thứ 6 */
export function racePoints(combo: number, level: number): number {
  return 10 + (level - 1) * 2 + Math.min(combo, 5) * 2;
}

export function answerRace(state: RaceState, isCorrect: boolean, level: number): RaceState {
  if (!isCorrect) return { ...state, combo: 0, wrong: state.wrong + 1 };
  const combo = state.combo + 1;
  return {
    ...state,
    score: state.score + racePoints(state.combo, level),
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    correct: state.correct + 1,
  };
}

/** Vài câu đầu dễ để lấy đà, sau đó đủ mọi mức */
const WARM_UP = 4;
const DECK_SIZE = 50;

export function raceDeck(questions: readonly GameQuestion[], rng: Rng = Math.random): GameQuestion[] {
  const pool = freshFirst(questions.filter(isQuickRead), rng).slice(0, DECK_SIZE);
  const easy = pool.filter((q) => q.level <= 2).slice(0, WARM_UP);
  return [...easy, ...shuffled(pool.filter((q) => !easy.includes(q)), rng)].map((q) => shuffleOptions(q, rng));
}

export const raceXp = (state: RaceState): number => Math.min(20, state.correct + Math.floor(state.score / 50));
