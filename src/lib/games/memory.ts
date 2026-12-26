/** Lật thẻ: ghép biểu thức với giá trị của nó. */
import type { Flashcard } from '../../data/cards/index.ts';
import { shuffled, type Rng } from '../engine/shuffle.ts';

export const MEMORY_PAIRS = 8;

export interface MemoryTile {
  key: string;
  pair: string;
  side: 'front' | 'back';
  text: string;
}

/** Chỉ dùng thẻ đủ ngắn để đọc được trên ô nhỏ */
export const fitsTile = (card: Flashcard): boolean =>
  card.kind === 'value' && !card.front.includes('\n') && card.front.length <= 30 && card.back.length <= 18;

/**
 * Chọn các cặp thẻ. Không lấy hai cặp có cùng giá trị, vì khi đó một thẻ ghép được với hai nơi.
 * Unit đang chọn chưa đủ thẻ thì lấy thêm từ spare.
 */
export function pickPairs(
  cards: readonly Flashcard[],
  count: number,
  spare: readonly Flashcard[] = [],
  rng: Rng = Math.random,
): Flashcard[] {
  const picked: Flashcard[] = [];
  const texts = new Set<string>();
  for (const card of [...shuffled(cards.filter(fitsTile), rng), ...shuffled(spare.filter(fitsTile), rng)]) {
    if (picked.length >= count) break;
    if (texts.has(card.back) || texts.has(card.front)) continue;
    texts.add(card.back).add(card.front);
    picked.push(card);
  }
  return picked;
}

export function buildTiles(pairs: readonly Flashcard[], rng: Rng = Math.random): MemoryTile[] {
  return shuffled(
    pairs.flatMap((card): MemoryTile[] => [
      { key: `${card.id}-f`, pair: card.id, side: 'front', text: card.front },
      { key: `${card.id}-b`, pair: card.id, side: 'back', text: card.back },
    ]),
    rng,
  );
}

/** Ít lượt lật thì nhiều sao: 3 sao khi trung bình không quá 1,6 lượt cho một cặp */
export function memoryStars(turns: number, pairs: number): 1 | 2 | 3 {
  if (turns <= pairs * 1.6) return 3;
  return turns <= pairs * 2.4 ? 2 : 1;
}

/** Điểm giảm theo số lượt và thời gian, không bao giờ dưới 50 */
export function memoryScore(turns: number, pairs: number, seconds: number): number {
  return Math.max(50, Math.round(pairs * 100 - Math.max(0, turns - pairs) * 15 - seconds * 1.5));
}

export const memoryXp = (stars: number): number => 4 + stars * 3;
