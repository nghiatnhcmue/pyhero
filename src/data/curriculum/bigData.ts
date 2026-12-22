/** Hàm sinh dữ liệu cho test lớn. Kết quả luôn cố định để test lần nào cũng như nhau. */

/** n giá trị trên một dòng, cách nhau dấu cách */
export const seq = (n: number, f: (i: number) => number | string) => Array.from({ length: n }, (_, i) => f(i)).join(' ');

/** n dòng */
export const lines = (n: number, f: (i: number) => number | string) =>
  Array.from({ length: n }, (_, i) => f(i)).join('\n');

/** Sinh số giả ngẫu nhiên cố định (Park–Miller) */
export function rng(seed: number) {
  let x = seed;
  return (n: number) => {
    x = (x * 48271) % 2147483647;
    return x % n;
  };
}
