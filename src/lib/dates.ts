/** Hạn nộp lưu dạng "2026-09-30", hiện kiểu Việt Nam "30/09/2026" */
export function formatDueDate(dueAt: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dueAt);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : dueAt;
}

/** Ngày giờ ngắn gọn theo máy người xem: "14:05 26/12/26" */
export function formatDateTime(at: string | number): string {
  return new Date(at).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
}

/** Quá hạn khi đã sang ngày hôm sau của ngày hạn nộp; cả hai ngày dạng "2026-09-30" */
export function isPastDue(dueAt: string, today: string): boolean {
  return /^\d{4}-\d{2}-\d{2}/.test(dueAt) && dueAt.slice(0, 10) < today;
}
