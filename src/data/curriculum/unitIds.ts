/**
 * Danh sách ID Unit dùng chung cho giao diện và máy chủ.
 * Tách riêng để máy chủ không phải nạp toàn bộ học liệu.
 */
export const UNIT_IDS = [
  'unit-1',
  'unit-2',
  'unit-3',
  'unit-4',
  'unit-5',
  'unit-6',
  'unit-7',
  'unit-8',
  'unit-9',
  'unit-10',
] as const;

export const TOTAL_UNITS_COUNT = UNIT_IDS.length;

/** Chặng Boss luôn là chặng thứ 5 của mỗi Unit */
export const BOSS_NODE_IDS: ReadonlySet<string> = new Set(UNIT_IDS.map((id) => `${id}-node-5`));
