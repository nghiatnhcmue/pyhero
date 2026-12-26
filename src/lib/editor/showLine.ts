/** Cuộn khung viết code tới dòng này, dòng đang thấy sẵn thì giữ nguyên */
export function showLine(box: HTMLTextAreaElement, line: number): void {
  const height = parseFloat(getComputedStyle(box).lineHeight);
  const top = (line - 1) * height;
  if (top < box.scrollTop || top + 2 * height > box.scrollTop + box.clientHeight) {
    box.scrollTop = Math.max(0, top - 3 * height);
  }
}
