import { CARD_BOXES, isCardDue, type CardProgress } from '../engine/activity.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';
import type { Flashcard } from '../../data/cards/index.ts';

export const CARDS_PER_RUN = 20;
/** Mỗi lượt chỉ thêm chừng này thẻ mới, nếu không hôm sau sẽ dồn quá nhiều thẻ phải ôn */
export const NEW_CARDS_PER_RUN = 10;

type Progress = Readonly<Record<string, CardProgress | undefined>>;

export interface CardCounts {
  /** Đã gặp và tới ngày ôn */
  due: number;
  /** Chưa gặp lần nào */
  fresh: number;
  /** Đã lên tới hộp cuối */
  known: number;
}

export function cardCounts(cards: readonly Flashcard[], progress: Progress, today: string): CardCounts {
  const seen = cards.filter((c) => progress[c.id]);
  return {
    due: seen.filter((c) => isCardDue(progress[c.id], today)).length,
    fresh: cards.length - seen.length,
    known: seen.filter((c) => progress[c.id]!.box === CARD_BOXES).length,
  };
}

/** Thẻ của một lượt: thẻ tới ngày ôn trước (hộp thấp trước), rồi mới tới thẻ mới */
export function cardRun(
  cards: readonly Flashcard[],
  progress: Progress,
  today: string,
  rng: Rng = Math.random,
): Flashcard[] {
  const mixed = shuffled(cards, rng);
  const due = mixed
    .filter((c) => progress[c.id] && isCardDue(progress[c.id], today))
    .sort((a, b) => progress[a.id]!.box - progress[b.id]!.box)
    .slice(0, CARDS_PER_RUN);
  const fresh = mixed.filter((c) => !progress[c.id]);
  return [...due, ...fresh.slice(0, Math.min(NEW_CARDS_PER_RUN, CARDS_PER_RUN - due.length))];
}
