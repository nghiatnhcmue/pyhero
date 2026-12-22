import { requiredNodeIds } from '../../data/curriculum/unitIds.ts';
import { toDateStr } from './progress.ts';

/** Phần của bài giao quyết định học sinh phải làm những gì */
export interface AssignmentTarget {
  unitIds: string[];
  itemIds: string[];
  /** Tắt thì Ải Boss của các Unit được giao không tính vào phần phải làm */
  requireBoss: boolean;
}

export interface AssignmentProgress {
  doneNodes: number;
  totalNodes: number;
  doneItems: number;
  totalItems: number;
  /** Làm tròn xuống, nên 100 nghĩa là đã xong hết */
  pct: number;
  finished: boolean;
}

export function assignmentNodeIds(asg: AssignmentTarget): string[] {
  return asg.unitIds.flatMap((id) => requiredNodeIds(id, asg.requireBoss));
}

/** Một bài giao có thể gồm cả Unit lẫn bài trong Kho: xong cả hai phần mới là xong */
export function assignmentProgress(
  asg: AssignmentTarget,
  isNodeDone: (nodeId: string) => boolean,
  isItemDone: (itemId: string) => boolean,
): AssignmentProgress {
  const nodeIds = assignmentNodeIds(asg);
  const doneNodes = nodeIds.filter(isNodeDone).length;
  const doneItems = asg.itemIds.filter(isItemDone).length;
  const total = nodeIds.length + asg.itemIds.length;
  const done = doneNodes + doneItems;
  return {
    doneNodes,
    totalNodes: nodeIds.length,
    doneItems,
    totalItems: asg.itemIds.length,
    pct: total > 0 ? Math.floor((done / total) * 100) : 0,
    finished: total > 0 && done === total,
  };
}

/** Thời điểm xong phần cuối cùng của bài giao, null nếu còn thiếu phần nào */
export function assignmentDoneAt(
  asg: AssignmentTarget,
  nodeDoneAt: (nodeId: string) => string | null | undefined,
  itemDoneAt: (itemId: string) => string | null | undefined,
): string | null {
  const times = [...assignmentNodeIds(asg).map(nodeDoneAt), ...asg.itemIds.map(itemDoneAt)].map((t) =>
    t ? Date.parse(t) : NaN,
  );
  if (times.length === 0 || times.some(Number.isNaN)) return null;
  return new Date(Math.max(...times)).toISOString();
}

/** Xong sau ngày hạn nộp. Cả ngày hạn vẫn tính là đúng hạn. */
export function isDoneLate(doneAt: string | null, dueAt: string | null): boolean {
  return Boolean(doneAt && dueAt) && toDateStr(new Date(doneAt!)) > dueAt!.slice(0, 10);
}

/** Bài chưa xong đứng trước, trong đó bài gần hạn trước, bài không có hạn sau. Còn lại giữ thứ tự cũ (mới giao trước). */
export function orderAssignments<T extends AssignmentTarget & { dueAt: string | null }>(
  list: T[],
  isNodeDone: (nodeId: string) => boolean,
  isItemDone: (itemId: string) => boolean,
): T[] {
  const sortKey = (asg: T) =>
    assignmentProgress(asg, isNodeDone, isItemDone).finished ? '2' : asg.dueAt ? `0${asg.dueAt}` : '1';
  return list
    .map((asg) => ({ asg, key: sortKey(asg) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map((x) => x.asg);
}

/** Unit đầu tiên của bài giao còn chặng chưa xong */
export function nextUnitId(asg: AssignmentTarget, isNodeDone: (nodeId: string) => boolean): string | undefined {
  return asg.unitIds.find((id) => !requiredNodeIds(id, asg.requireBoss).every(isNodeDone));
}

export function unitLabel(unitId: string): string {
  return unitId.replace('unit-', 'Unit ');
}

/** Phần phải làm viết gọn: "Unit 1, Unit 2 • 3 bài Kho" */
export function describeAssignment(asg: AssignmentTarget): string {
  return [
    asg.unitIds.map(unitLabel).join(', '),
    asg.itemIds.length > 0 ? `${asg.itemIds.length} bài Kho` : '',
  ]
    .filter(Boolean)
    .join(' • ');
}
