import { UNIT_IDS } from '../curriculum/unitIds.ts';
import { CARD_SEEDS } from './seeds.ts';

export interface Flashcard {
  id: string;
  unitId: string;
  /** value: mặt sau là giá trị của biểu thức ở mặt trước */
  kind: 'value' | 'term';
  front: string;
  back: string;
}

export const FLASHCARDS: Flashcard[] = UNIT_IDS.flatMap((unitId) =>
  CARD_SEEDS[unitId].map(([kind, front, back], i) => ({
    id: `c${unitId.slice(5)}-${String(i + 1).padStart(2, '0')}`,
    unitId,
    kind: kind === 'v' ? 'value' : 'term',
    front,
    back,
  })),
);
