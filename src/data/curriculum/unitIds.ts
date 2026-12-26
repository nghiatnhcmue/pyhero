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
  'unit-11',
  'unit-12',
  'unit-13',
  'unit-14',
  'unit-15',
  'unit-16',
  'unit-17',
  'unit-18',
  'unit-19',
  'unit-20',
  'unit-21',
  'unit-22',
  'unit-23',
] as const;

export const TOTAL_UNITS_COUNT = UNIT_IDS.length;

/**
 * Mã chặng cố định theo vai trò, không theo vị trí trên bản đồ: 1–4 là chặng học chính,
 * 5 là Boss, 6 là Thực hành, 7 là Luyện thêm. Nhờ vậy thêm chặng không làm mất tiến độ cũ.
 */
export const BOSS_NODE_IDS: ReadonlySet<string> = new Set(UNIT_IDS.map((id) => `${id}-node-5`));

/** Chặng phải xong để coi là đã học xong Unit; Thực hành và Luyện thêm là phần cộng thêm */
export function requiredNodeIds(unitId: string, withBoss = true): string[] {
  return (withBoss ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((n) => `${unitId}-node-${n}`);
}

/** Câu có sẵn của PyHero: trong lộ trình (u6-n2-e1, u6-n6-c1, u6-n5-boss) hoặc trong kho riêng (b6-07) */
export const SYSTEM_ITEM_ID = /^(?:u(?:[1-9]|1\d|2[0-3])-n[1-7]-(?:e\d{1,2}|c\d|boss)|b(?:[1-9]|1\d|2[0-3])-\d{2})$/;

/** Unit và chặng của một câu có sẵn, đọc thẳng từ mã câu. Câu trong Kho không thuộc chặng nào. */
export function itemPlace(itemId: string): { unitId: string; nodeId: string } | null {
  if (!SYSTEM_ITEM_ID.test(itemId)) return null;
  const [, unit, node] = itemId.match(/^[ub](\d+)-(?:n(\d)-)?/)!;
  return { unitId: `unit-${unit}`, nodeId: node ? `unit-${unit}-node-${node}` : '' };
}

/** Bài do giáo viên soạn */
export const TEACHER_ITEM_ID = /^tb_[a-f0-9]{16}$/;
