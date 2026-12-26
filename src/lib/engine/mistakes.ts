/** Sổ lỗi sai: các câu từng trả lời sai và lịch ôn lại. Trình duyệt và máy chủ dùng chung. */
import { SYSTEM_ITEM_ID, itemPlace } from '../../data/curriculum/unitIds.ts';
import { isMastered } from './progress.ts';

export interface MistakeRecord {
  exerciseId: string;
  unitId: string;
  /** Chuỗi rỗng nếu câu nằm trong Kho, không thuộc chặng nào */
  nodeId: string;
  conceptTag: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: string;
  lastCorrectDate?: string | null;
}

export type Mistakes = Record<string, MistakeRecord>;

/** Cả sổ được gửi lên mỗi lần đồng bộ nên phải có giới hạn */
export const MAX_MISTAKES = 500;

/** Quá dài thì bỏ câu đã nhớ trước, rồi tới câu sai từ lâu nhất */
export function trimMistakes(mistakes: Mistakes): Mistakes {
  const all = Object.values(mistakes);
  if (all.length <= MAX_MISTAKES) return mistakes;
  const kept = all
    .sort((a, b) => Number(isMastered(a)) - Number(isMastered(b)) || (a.lastWrongAt < b.lastWrongAt ? 1 : -1))
    .slice(0, MAX_MISTAKES);
  return Object.fromEntries(kept.map((m) => [m.exerciseId, m]));
}

/** Ghi thêm một lần sai. Câu thầy cô tự soạn không có trong sổ, vì bài có thể bị sửa hoặc xóa. */
export function addMistake(mistakes: Mistakes, exercise: { id: string; conceptTag: string }, at: string): Mistakes {
  const place = itemPlace(exercise.id);
  if (!place) return mistakes;
  return trimMistakes({
    ...mistakes,
    [exercise.id]: {
      exerciseId: exercise.id,
      ...place,
      conceptTag: exercise.conceptTag,
      wrongCount: (mistakes[exercise.id]?.wrongCount ?? 0) + 1,
      consecutiveCorrect: 0,
      lastWrongAt: at,
      lastCorrectDate: null,
    },
  });
}

function count(value: unknown, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.floor(Number(value)) || min));
}

const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.slice(0, max) : '');

/** Dữ liệu này đến từ máy học sinh nên phải làm sạch trước khi lưu */
export function sanitizeMistakes(raw: unknown): Mistakes {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Mistakes = {};
  for (const [id, value] of Object.entries(raw).slice(0, 2 * MAX_MISTAKES)) {
    const place = itemPlace(id);
    if (!place || !value || typeof value !== 'object') continue;
    const rec = value as Record<string, unknown>;
    out[id] = {
      exerciseId: id,
      ...place,
      conceptTag: text(rec.conceptTag, 80),
      wrongCount: count(rec.wrongCount, 1, 10_000),
      consecutiveCorrect: count(rec.consecutiveCorrect, 0, 100),
      lastWrongAt: Number.isFinite(Date.parse(text(rec.lastWrongAt, 40))) ? text(rec.lastWrongAt, 40) : new Date().toISOString(),
      lastCorrectDate: /^\d{4}-\d{2}-\d{2}$/.test(text(rec.lastCorrectDate, 20)) ? text(rec.lastCorrectDate, 20) : null,
    };
  }
  return trimMistakes(out);
}

/** Gộp hai máy của cùng một người: lấy bên sai nhiều lần hơn, bằng nhau thì lấy bên đã ôn được nhiều hơn */
export function mergeMistakes(saved: Mistakes, incoming: Mistakes): Mistakes {
  const out = { ...saved };
  for (const [id, m] of Object.entries(incoming)) {
    const old = out[id];
    const isNewer =
      !old ||
      m.wrongCount > old.wrongCount ||
      (m.wrongCount === old.wrongCount &&
        (m.consecutiveCorrect > old.consecutiveCorrect || (m.lastCorrectDate ?? '') > (old.lastCorrectDate ?? '')));
    if (isNewer) out[id] = m;
  }
  return trimMistakes(out);
}

/** Số lần sai của từng câu, chỉ nhận mã câu có thật để dữ liệu lạ không làm phình kho lưu */
export function sanitizeMistakeStats(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, n]) => (SYSTEM_ITEM_ID.test(id) && Number(n) > 0 ? [[id, count(n, 1, 10_000)]] : [])),
  );
}
