import { loadSystemItemsByIds } from '../../data/bank/loader.ts';
import { CONTEST_ITEM_ID } from '../../data/contest/types.ts';
import { BOSS_NODE_IDS, SYSTEM_ITEM_ID, TEACHER_ITEM_ID, itemPlace } from '../../data/curriculum/unitIds.ts';
import type { Exercise, ExerciseLevel } from '../../types/curriculum.ts';
import { apiClient } from '../apiClient.ts';
import { loadChunk } from '../chunks.ts';

export interface PlayableItem {
  exercise: Exercise;
  level: ExerciseLevel;
}

type Loaded = Array<readonly [id: string, item: PlayableItem]>;

/** Mỗi loại mã bài nằm ở một nơi */
const SOURCES: Array<{ id: RegExp; load: (ids: string[], token: string) => Promise<Loaded> }> = [
  { id: SYSTEM_ITEM_ID, load: async (ids) => [...(await loadSystemItemsByIds(ids))] },
  {
    id: CONTEST_ITEM_ID,
    load: async (ids) => {
      const { loadContestItems } = await loadChunk(() => import('../../data/contest/index.ts'));
      const items = await loadContestItems(ids);
      return ids.flatMap((id): Loaded => {
        const exercise = items.get(id);
        return exercise ? [[id, { exercise, level: exercise.level ?? 1 }]] : [];
      });
    },
  },
  {
    id: TEACHER_ITEM_ID,
    load: async (ids, token) => (await apiClient.bankItemsByIds(ids, token)).items.map((item) => [item.id, item]),
  },
];

/** Mỗi nguồn một lời hứa, để nơi gọi tự quyết: một nguồn hỏng thì báo lỗi hay bỏ qua */
export function loadBySource(ids: readonly string[], token: string): Array<Promise<Loaded>> {
  return SOURCES.flatMap(({ id: pattern, load }) => {
    const mine = ids.filter((id) => pattern.test(id));
    return mine.length > 0 ? [load(mine, token)] : [];
  });
}

/** Bài theo mã, từ lộ trình và Kho, từ Đội tuyển, hoặc do thầy cô soạn. Mã không còn dùng được thì không có trong kết quả. */
export async function loadItems(ids: readonly string[], token: string): Promise<Map<string, PlayableItem>> {
  return new Map((await Promise.all(loadBySource(ids, token))).flat());
}

/** Địa chỉ mở một bài để làm. Ải Boss nằm trong chặng của nó, bài khác mở riêng từng bài. */
export function playLink(id: string, back: string, title: string): string {
  const nodeId = itemPlace(id)?.nodeId ?? '';
  return BOSS_NODE_IDS.has(nodeId) ? `/lesson/${nodeId}` : `/play?${new URLSearchParams({ items: id, back, title })}`;
}
