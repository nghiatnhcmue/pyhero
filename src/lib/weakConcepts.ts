import { conceptLabel } from '../data/curriculum/conceptLabels.ts';
import type { MistakeRecord } from './engine/mistakes.ts';
import { isMastered } from './engine/progress.ts';

/** Các khái niệm hay sai nhất trong những câu chưa nhớ, sai từ hai lần trở lên mới kể */
export function weakConcepts(mistakes: Iterable<MistakeRecord>, max: number): string[] {
  const wrong = new Map<string, number>();
  for (const m of mistakes) {
    if (isMastered(m)) continue;
    const label = conceptLabel(m.conceptTag);
    wrong.set(label, (wrong.get(label) ?? 0) + m.wrongCount);
  }
  return [...wrong]
    .filter(([, times]) => times >= 2)
    .sort(([, a], [, b]) => b - a)
    .slice(0, max)
    .map(([label]) => label);
}
