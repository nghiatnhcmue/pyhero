/** Phần tính toán của biểu đồ So tài */
export const formatCount = (n: number): string => n.toLocaleString('vi-VN');

/** Các vạch chia tròn số: 0, 50, 100... */
export function niceTicks(max: number, about: number): number[] {
  const rough = Math.max(1, max / about);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((k) => k * power).find((s) => s >= rough)!;
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
}

/** Đẩy các nhãn ra xa nhau để không chồng chữ, vẫn giữ thứ tự trên dưới */
export function spreadLabels(ys: number[], gap: number, bottom: number): number[] {
  const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b]);
  const out = [...ys];
  for (let k = 1; k < order.length; k += 1) out[order[k]] = Math.max(out[order[k]], out[order[k - 1]] + gap);
  for (let k = order.length - 1, limit = bottom; k >= 0; k -= 1, limit -= gap) out[order[k]] = Math.min(out[order[k]], limit);
  return out;
}
