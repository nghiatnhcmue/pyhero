export type CsvValue = string | number;

/**
 * Chữ do người dùng tự nhập (tên học sinh, tên lớp…). Excel coi ô bắt đầu bằng = + - @ là công thức và chạy nó,
 * nên thêm dấu nháy đơn ở đầu để ô đó chỉ là chữ.
 */
export function csvText(text: string): string {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function csvCell(value: CsvValue): string {
  const s = String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Kèm BOM để Excel đọc đúng tiếng Việt */
export function toCsv(rows: CsvValue[][]): string {
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function downloadCsv(filename: string, rows: CsvValue[][]): void {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  // Thu hồi ngay thì vài trình duyệt chưa kịp tải tệp
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
