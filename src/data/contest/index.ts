// Cổng vào dữ liệu mục Đội tuyển. Danh mục bộ đề nhẹ nên nạp cùng trang;
// test của các bài (vài trăm KB) chỉ tải khi học sinh mở một bộ đề.
import { loadChunk } from '../../lib/chunks.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { ORIGINAL_CONTEST_SETS } from './originalCatalog.ts';
import { REAL_CONTEST_SETS, REAL_SETS_COLLECTED_AT } from './realCatalog.ts';
import type { ContestSet } from './types.ts';

export { CONTEST_KIND_LABEL, CONTEST_ITEM_ID } from './types.ts';
export type { ContestKind, ContestProblemRef, ContestScoring, ContestSet } from './types.ts';
export { ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS, REAL_SETS_COLLECTED_AT };

const ALL_SETS: ContestSet[] = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS];

export function findContestSet(id: string): ContestSet | undefined {
  return ALL_SETS.find((s) => s.id === id);
}

/** Số bài PyHero chấm được trong bộ đề */
export function gradedCount(set: ContestSet): number {
  return set.problems.filter((p) => p.itemId).length;
}

let itemsPromise: Promise<Map<string, CodeBossExercise>> | null = null;

export function loadContestItems(): Promise<Map<string, CodeBossExercise>> {
  if (!itemsPromise) {
    itemsPromise = loadChunk(() =>
      Promise.all([
        import('../vnoi/graded.ts'),
        import('./realGraded.ts'),
        import('./originalSets.ts'),
        import('./originalSets2.ts'),
        import('./originalSets3.ts'),
      ]),
    )
      .then(([vnoi, real, o1, o2, o3]) => {
        const map = new Map<string, CodeBossExercise>();
        // Vài bài trong đề thật trùng bài VNOI đã chấm trong kho: bộ đề trỏ thẳng vào mã của kho
        for (const v of vnoi.VNOI_GRADED) map.set(v.item.id, v.item);
        for (const r of real.REAL_GRADED) map.set(r.item.id, r.item);
        for (const it of [...o1.ORIGINAL_ITEMS, ...o2.ORIGINAL_ITEMS_2, ...o3.ORIGINAL_ITEMS_3]) map.set(it.id, it);
        return map;
      })
      .catch((err) => {
        // Cho phép thử lại khi mạng chập chờn, thay vì giữ mãi một lời hứa đã hỏng
        itemsPromise = null;
        throw err;
      });
  }
  return itemsPromise;
}
