/** Làm sạch dữ liệu đến từ máy học sinh. Trình duyệt và máy chủ dùng chung. */

export const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

export function whole(value: unknown, min: number, max: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;
}

export const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (v: unknown): v is string => typeof v === 'string' && DATE.test(v);

/** Thời điểm dạng ISO, chuỗi rỗng nếu không đọc được */
export const isoTime = (v: unknown): string =>
  typeof v === 'string' && Number.isFinite(Date.parse(v)) ? new Date(v).toISOString() : '';

/** Mã của trò chơi, thẻ, ghi chú: "race", "boss:unit-3" */
export const KEY = /^[a-z][\w:-]{0,39}$/i;

export function cleanMap<T>(raw: unknown, key: RegExp, max: number, clean: (v: unknown) => T | null): Record<string, T> {
  const out: Record<string, T> = {};
  if (!isObject(raw)) return out;
  for (const [k, v] of Object.entries(raw).slice(0, max)) {
    if (!key.test(k)) continue;
    const value = clean(v);
    if (value !== null) out[k] = value;
  }
  return out;
}

export function mergeMaps<T>(a: Record<string, T>, b: Record<string, T>, pick: (x: T, y: T) => T): Record<string, T> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Object.hasOwn(out, k) ? pick(out[k], v) : v;
  return out;
}
