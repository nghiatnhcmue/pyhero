// Cổng vào dữ liệu mục Đội tuyển. Danh mục bộ đề nhẹ nên nạp cùng trang;
// test của các bài nằm ở nhiều tệp, mở bộ đề nào thì chỉ tải tệp của bộ đề đó.
import { loadChunk } from '../../lib/chunks.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import type { ExamItemData } from './examItem.ts';
import { ITEM_FILES } from './items/index.ts';
import { CITY_PRACTICE_SETS, ORIGINAL_CONTEST_SETS, SELF_PRACTICE_SETS } from './originalCatalog.ts';
import { REAL_CONTEST_SETS, REAL_SETS_COLLECTED_AT } from './realCatalog.ts';
import type { ContestProblemRef, ContestSet } from './types.ts';

export { CONTEST_KIND_LABEL, CONTEST_ITEM_ID } from './types.ts';
export type { ContestKind, ContestProblemRef, ContestScoring, ContestSet } from './types.ts';
export { CITY_PRACTICE_SETS, ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS, REAL_SETS_COLLECTED_AT, SELF_PRACTICE_SETS };

const ALL_SETS: ContestSet[] = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS];

export function findContestSet(id: string): ContestSet | undefined {
  return ALL_SETS.find((s) => s.id === id);
}

/** Bài của đề thi thật: có mã VNOI, hoặc mã bài dt-<mã bộ đề>-a thuộc một đề thi thật không có trên VNOI */
export function isRealExamProblem(ref: ContestProblemRef): boolean {
  const setId = ref.itemId?.split('-')[1] ?? '';
  return Boolean(ref.vnoiCode) || findContestSet(setId)?.origin === 'real';
}

/** Số bài PyHero chấm được trong bộ đề */
export function gradedCount(set: ContestSet): number {
  return set.problems.filter((p) => p.itemId).length;
}

/** Bài nằm chung trong một gói: các đề soạn trước khi có thư mục items */
async function loadSharedItems(): Promise<CodeBossExercise[]> {
  const [vnoi, real, o1, o2, o3] = await Promise.all([
    import('../vnoi/graded.ts'),
    import('./realGraded.ts'),
    import('./originalSets.ts'),
    import('./originalSets2.ts'),
    import('./originalSets3.ts'),
  ]);
  return [
    // Vài bài trong đề thật trùng bài đã có trong kho: bộ đề trỏ thẳng vào mã của kho
    ...vnoi.VNOI_GRADED.map((v) => v.item),
    ...real.REAL_GRADED.map((r) => r.item),
    ...o1.ORIGINAL_ITEMS,
    ...o2.ORIGINAL_ITEMS_2,
    ...o3.ORIGINAL_ITEMS_3,
  ];
}

/** Bài của một bộ đề có tệp riêng trong thư mục items */
async function loadExamItems(setId: string): Promise<CodeBossExercise[]> {
  const [{ examItem }, file] = await Promise.all([import('./examItem.ts'), ITEM_FILES[setId][1]()]);
  const set = findContestSet(setId);
  return (file.default as ExamItemData[]).map((data) => {
    const problem = set?.problems.find((p) => p.itemId === data.id);
    return examItem(data, problem ? `${set!.title} - ${problem.name}` : data.id);
  });
}

const SHARED = '';
const loaded = new Map<string, Promise<CodeBossExercise[]>>();

/** Tên gói chứa bài. dt-voi05-a nằm trong items/voi05.json nếu tệp đó có bài a. */
function groupOf(itemId: string): string {
  const [, setId, letter] = itemId.split('-');
  return ITEM_FILES[setId]?.[0].includes(letter) ? setId : SHARED;
}

function loadGroup(name: string): Promise<CodeBossExercise[]> {
  let items = loaded.get(name);
  if (!items) {
    items = loadChunk(() => (name === SHARED ? loadSharedItems() : loadExamItems(name))).catch((err) => {
      // Cho phép thử lại khi mạng chập chờn, thay vì giữ mãi một lời hứa đã hỏng
      loaded.delete(name);
      throw err;
    });
    loaded.set(name, items);
  }
  return items;
}

async function loadGroups(names: string[]): Promise<Map<string, CodeBossExercise>> {
  const groups = await Promise.all(names.map(loadGroup));
  return new Map(groups.flat().map((item) => [item.id, item]));
}

/** Tải các bài chấm được có mã trong danh sách */
export function loadContestItems(itemIds: string[]): Promise<Map<string, CodeBossExercise>> {
  return loadGroups([...new Set(itemIds.map(groupOf))]);
}

/** Tải mọi bài chấm được, dùng cho các bước kiểm tra học liệu */
export function loadAllContestItems(): Promise<Map<string, CodeBossExercise>> {
  return loadGroups([SHARED, ...Object.keys(ITEM_FILES)]);
}
