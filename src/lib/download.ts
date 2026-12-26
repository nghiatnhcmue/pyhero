/** Đưa một tệp về máy người dùng */
export function downloadFile(filename: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  // Thu hồi ngay thì vài trình duyệt chưa kịp tải tệp
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
