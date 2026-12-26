/**
 * Công thức dựng dữ liệu lớn của các bộ đề trong thư mục items, để tệp tải về nhỏ. Dữ liệu là danh sách các mảnh:
 * chữ giữ nguyên, hoặc [tên cách dựng, tham số...]. scripts/contest/recipe.py dựng lại giống hệt.
 */
import { lines, rng } from '../curriculum/bigData.ts';

type Draw = (n: number) => number;
type Range = [number, number];
export type RecipePart = string | [string, ...unknown[]];

/** Một lần lấy của rng() cho số nhỏ hơn mức này */
const DRAW = 2147483647;

/** Số ngẫu nhiên trong [lo, hi]. Khoảng rộng hơn một lần lấy thì ghép ba lần lấy. Số lớn tính bằng bigint để không bị làm tròn. */
function pick(r: Draw, lo: number, hi: number): number | bigint {
  const span = hi - lo + 1;
  if (span <= DRAW) {
    const x = r(span);
    return Number.isSafeInteger(lo + x) ? lo + x : BigInt(lo) + BigInt(x);
  }
  const base = BigInt(DRAW);
  const wide = (BigInt(r(DRAW)) * base + BigInt(r(DRAW))) * base + BigInt(r(DRAW));
  return BigInt(lo) + (wide % (BigInt(hi) - BigInt(lo) + 1n));
}

const columns = (r: Draw, ranges: Range[]) => ranges.map(([lo, hi]) => pick(r, lo, hi));
const list = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

const MAKERS = {
  /** n số ngẫu nhiên trong [lo, hi] */
  r: (seed: number, n: number, lo: number, hi: number, sep = ' ') => {
    const r = rng(seed);
    return list(n, () => pick(r, lo, hi)).join(sep);
  },
  /** cấp số cộng */
  a: (n: number, first: number, step: number, sep = ' ') => list(n, (i) => first + i * step).join(sep),
  /** lặp lại một đoạn chữ */
  x: (n: number, text: string, sep = '') => list(n, () => text).join(sep),
  /** hoán vị của 1..n */
  p: (seed: number, n: number, sep = ' ') => {
    const r = rng(seed);
    const a = list(n, (i) => i + 1);
    for (let i = n - 1; i > 0; i--) {
      const j = r(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.join(sep);
  },
  /** xâu ngẫu nhiên */
  s: (seed: number, n: number, abc: string) => {
    const r = rng(seed);
    return list(n, () => abc[r(abc.length)]).join('');
  },
  /** n từ lấy trong các lựa chọn ngăn bởi dấu | */
  w: (seed: number, n: number, choices: string, sep = ' ') => {
    const r = rng(seed);
    const words = choices.split('|');
    return list(n, () => words[r(words.length)]).join(sep);
  },
  /** n dòng, mỗi cột nằm trong một khoảng */
  l: (seed: number, n: number, ...ranges: Range[]) => {
    const r = rng(seed);
    return lines(n, () => columns(r, ranges).join(' '));
  },
  /** n dòng, cột đầu là cấp số cộng, mỗi cột sau nằm trong một khoảng */
  i: (seed: number, n: number, first: number, step: number, ...ranges: Range[]) => {
    const r = rng(seed);
    return lines(n, (i) => [first + i * step, ...columns(r, ranges)].join(' '));
  },
  /** n dòng, mỗi dòng thuộc một trong các loại [tên loại, các cột] hoặc [tên loại, top, các cột] với đoạn trong 1..top */
  m: (seed: number, n: number, ...kinds: [string, ...(number | Range)[]][]) => {
    const r = rng(seed);
    return lines(n, () => {
      const [kind, ...rest] = kinds[r(kinds.length)];
      if (typeof rest[0] !== 'number') return [kind, ...columns(r, rest as Range[])].join(' ');
      const a = r(rest[0]) + 1;
      const b = r(rest[0]) + 1;
      return [kind, Math.min(a, b), Math.max(a, b), ...columns(r, rest.slice(1) as Range[])].join(' ');
    });
  },
  /** dãy tăng, hai số liền nhau cách nhau low tới high */
  u: (seed: number, n: number, first: number, low: number, high: number, sep = ' ') => {
    const r = rng(seed);
    const a = [first];
    while (a.length < n) a.push(a[a.length - 1] + low + r(high - low + 1));
    return a.slice(0, n).join(sep);
  },
  /** các cạnh của một cây n đỉnh. near > 0 thì cha chỉ cách con tối đa near nên cây cao */
  t: (seed: number, n: number, near: number, ...ranges: Range[]) => {
    const r = rng(seed);
    return lines(n - 1, (k) => {
      const i = k + 2;
      const low = near ? Math.max(1, i - near) : 1;
      const parent = low + r(i - low);
      return [parent, i, ...columns(r, ranges)].join(' ');
    });
  },
  /** m cạnh khác nhau của đồ thị n đỉnh, không có khuyên */
  e: (seed: number, n: number, m: number, ...ranges: Range[]) => {
    const r = rng(seed);
    const used = new Set<number>();
    const rows: string[] = [];
    while (rows.length < m) {
      const u = r(n) + 1;
      const v = r(n) + 1;
      const key = Math.min(u, v) * (n + 1) + Math.max(u, v);
      if (u === v || used.has(key)) continue;
      used.add(key);
      rows.push([u, v, ...columns(r, ranges)].join(' '));
    }
    return rows.join('\n');
  },
  /** n đoạn [trái, phải] trong 1..top */
  q: (seed: number, n: number, top: number, ...ranges: Range[]) => {
    const r = rng(seed);
    return lines(n, () => {
      const a = r(top) + 1;
      const b = r(top) + 1;
      return [Math.min(a, b), Math.max(a, b), ...columns(r, ranges)].join(' ');
    });
  },
  /** bảng ký tự */
  g: (seed: number, rows: number, cols: number, abc: string, sep = '') => {
    const r = rng(seed);
    return lines(rows, () => list(cols, () => abc[r(abc.length)]).join(sep));
  },
  /** bảng số */
  b: (seed: number, rows: number, cols: number, lo: number, hi: number) => {
    const r = rng(seed);
    return lines(rows, () => list(cols, () => pick(r, lo, hi)).join(' '));
  },
  /** n số khác nhau trong [lo, hi] */
  d: (seed: number, n: number, lo: number, hi: number, sep = ' ') => {
    const r = rng(seed);
    const a = new Set<number | bigint>();
    while (a.size < n) a.add(pick(r, lo, hi));
    return [...a].join(sep);
  },
};

export function makeInput(parts: RecipePart[]): string {
  return parts
    .map((part) => {
      if (typeof part === 'string') return part;
      const [name, ...args] = part;
      return (MAKERS[name as keyof typeof MAKERS] as (...a: unknown[]) => string)(...args);
    })
    .join('');
}
