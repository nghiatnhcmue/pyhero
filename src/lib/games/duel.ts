/** Đấu đôi: hai người trên cùng một máy, ai trả lời đúng trước thì được điểm. */
import { shuffled, type Rng } from '../engine/shuffle.ts';
import { freshFirst, isQuickRead, shuffleOptions, type GameQuestion } from './questions.ts';

export const DUEL_TARGET = 7;
/** Hết chừng này giây mà chưa ai trả lời đúng thì sang câu khác */
export const DUEL_SECONDS = 25;
/** Phím của người bên trái và người bên phải */
export const DUEL_KEYS = [
  ['A', 'S', 'D', 'F'],
  ['H', 'J', 'K', 'L'],
] as const;
export type DuelPlayer = 0 | 1;

export interface DuelState {
  scores: [number, number];
  /** Người đã trả lời sai câu này, phải chờ câu sau */
  locked: [boolean, boolean];
  /** Câu đã xong: ai được điểm, hoặc null khi cả hai cùng sai */
  round: { winner: DuelPlayer | null } | null;
}

export const newDuel = (): DuelState => ({ scores: [0, 0], locked: [false, false], round: null });

export function answerDuel(state: DuelState, player: DuelPlayer, isCorrect: boolean): DuelState {
  if (state.round || state.locked[player]) return state;
  if (isCorrect) {
    const scores: [number, number] = [...state.scores];
    scores[player] += 1;
    return { ...state, scores, round: { winner: player } };
  }
  const locked: [boolean, boolean] = [...state.locked];
  locked[player] = true;
  return { ...state, locked, round: locked[0] && locked[1] ? { winner: null } : null };
}

/** Hết giờ: không ai được điểm */
export const expireDuel = (state: DuelState): DuelState => (state.round ? state : { ...state, round: { winner: null } });

export const nextDuelRound = (state: DuelState): DuelState => ({ ...state, locked: [false, false], round: null });

export const duelWinner = (state: DuelState): DuelPlayer | null =>
  state.scores[0] >= DUEL_TARGET ? 0 : state.scores[1] >= DUEL_TARGET ? 1 : null;

/** Hai nửa màn hình đều nhỏ nên chỉ lấy câu thật ngắn */
export function duelDeck(questions: readonly GameQuestion[], rng: Rng = Math.random): GameQuestion[] {
  const quick = questions.filter(isQuickRead);
  const short = quick.filter((q) => {
    const lines = (q.code ?? '').split('\n');
    return (
      q.prompt.length <= 90 && lines.length <= 4 && lines.every((l) => l.length <= 40) && q.options.every((o) => o.length <= 26)
    );
  });
  const pool = freshFirst(short.length >= 12 ? short : quick, rng).slice(0, 40);
  return shuffled(pool, rng).map((q) => shuffleOptions(q, rng));
}
