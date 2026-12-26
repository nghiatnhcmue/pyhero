// Các phím tắt của khung soạn code, viết thành hàm thuần để kiểm thử được.
// Mỗi hàm trả về một chỗ cần thay trong văn bản và vùng chọn sau khi thay.

export interface TextEdit {
  from: number;
  to: number;
  insert: string;
  selStart: number;
  selEnd: number;
}

const INDENT = '    ';

function lineStartAt(text: string, pos: number): number {
  return pos === 0 ? 0 : text.lastIndexOf('\n', pos - 1) + 1;
}

/** Các dòng mà vùng chọn chạm tới. Chọn trọn dòng thì con trỏ nằm ở đầu dòng kế tiếp, dòng đó không tính */
function touchedLines(text: string, start: number, end: number) {
  const from = lineStartAt(text, start);
  const lastPos = end > start && lineStartAt(text, end) === end ? end - 1 : end;
  const lineEnd = text.indexOf('\n', lastPos);
  const to = lineEnd === -1 ? text.length : lineEnd;
  return { from, to, lines: text.slice(from, to).split('\n') };
}

/** Sửa từng dòng của vùng chọn, giữ nguyên phần chữ đang được chọn */
function editLines(text: string, start: number, end: number, change: (line: string) => string): TextEdit | null {
  const { from, to, lines } = touchedLines(text, start, end);
  const next = lines.map(change);
  const insert = next.join('\n');
  if (insert === text.slice(from, to)) return null;
  const firstDelta = next[0].length - lines[0].length;
  const totalDelta = insert.length - (to - from);
  const selStart = Math.max(from, start + firstDelta);
  return { from, to, insert, selStart, selEnd: Math.max(selStart, end + totalDelta) };
}

export function insertText(start: number, end: number, insert: string): TextEdit {
  const pos = start + insert.length;
  return { from: start, to: end, insert, selStart: pos, selEnd: pos };
}

/** Phím Tab: thụt cả khối khi chọn nhiều dòng, còn lại thì chèn 4 dấu cách */
export function indent(text: string, start: number, end: number): TextEdit | null {
  if (!text.slice(start, end).includes('\n')) return insertText(start, end, INDENT);
  return editLines(text, start, end, (line) => (line.trim() ? INDENT + line : line));
}

/** Phím Shift+Tab: lùi mọi dòng đang chọn, mỗi dòng nhiều nhất 4 dấu cách */
export function dedent(text: string, start: number, end: number): TextEdit | null {
  return editLines(text, start, end, (line) => line.replace(/^(\t| {1,4})/, ''));
}

/** Phím Enter: dòng mới thụt bằng dòng cũ, sau dấu hai chấm thì thụt thêm một mức */
export function newLine(text: string, start: number, end: number): TextEdit {
  const line = text.slice(lineStartAt(text, start), start);
  const deeper = line.trimEnd().endsWith(':') ? INDENT : '';
  return insertText(start, end, `\n${/^\s*/.exec(line)![0]}${deeper}`);
}

/** Phím Backspace khi trước con trỏ chỉ toàn dấu cách: xóa trọn một mức thụt lề */
export function backspaceIndent(text: string, start: number, end: number): TextEdit | null {
  const before = text.slice(lineStartAt(text, start), start);
  if (start !== end || before.length === 0 || before.length % 4 !== 0 || !/^ +$/.test(before)) return null;
  return { from: start - 4, to: start, insert: '', selStart: start - 4, selEnd: start - 4 };
}

/** Ctrl+/ : thêm hoặc bỏ dấu # ở các dòng đang chọn */
export function toggleComment(text: string, start: number, end: number): TextEdit | null {
  const { lines } = touchedLines(text, start, end);
  const allCommented = lines.every((l) => l.trim() === '' || l.trimStart().startsWith('#'));
  return editLines(text, start, end, (line) => {
    if (line.trim() === '') return line;
    return allCommented ? line.replace(/^(\s*)#\s?/, '$1') : line.replace(/^(\s*)/, '$1# ');
  });
}

export function applyTextEdit(text: string, edit: TextEdit): string {
  return text.slice(0, edit.from) + edit.insert + text.slice(edit.to);
}

/**
 * Sửa qua lệnh soạn thảo của trình duyệt để Ctrl+Z hoàn tác được.
 * Gán thẳng nội dung mới sẽ xóa sạch lịch sử hoàn tác, nên chỉ dùng khi trình duyệt không hỗ trợ.
 */
export function editTextarea(el: HTMLTextAreaElement, edit: TextEdit, onChange: (next: string) => void): void {
  el.focus();
  el.setSelectionRange(edit.from, edit.to);
  const done = edit.insert ? document.execCommand('insertText', false, edit.insert) : document.execCommand('delete');
  if (done) {
    el.setSelectionRange(edit.selStart, edit.selEnd);
    return;
  }
  onChange(applyTextEdit(el.value, edit));
  window.requestAnimationFrame(() => el.setSelectionRange(edit.selStart, edit.selEnd));
}

const indentOf = (line: string): number => /^ */.exec(line)![0].length;

/**
 * Chèn cả một câu lệnh vào chỗ con trỏ: thành dòng mới ngay dưới dòng đang đứng, tự thụt lề theo khối.
 * Lệnh else, elif thụt lề ngang với if gần nhất phía trên.
 */
export function insertStatement(text: string, pos: number, statement: string): TextEdit {
  const { from, to } = touchedLines(text, pos, pos);
  const line = text.slice(from, to);
  const isBlank = !line.trim();
  let pad = indentOf(line) + (line.trimEnd().endsWith(':') ? INDENT.length : 0);
  if (/^(else|elif)\b/.test(statement)) {
    const above = text.slice(0, isBlank ? from : to).split('\n').reverse();
    const opener = above.find((l) => /^\s*(if|elif)\b/.test(l) && indentOf(l) <= pad);
    if (opener !== undefined) pad = indentOf(opener);
  }
  const body = statement
    .split('\n')
    .map((l) => ' '.repeat(pad) + l)
    .join('\n');
  const insert = isBlank ? body : `\n${body}`;
  const start = isBlank ? from : to;
  return { from: start, to, insert, selStart: start + insert.length, selEnd: start + insert.length };
}

/** Xóa trọn dòng đang đứng, con trỏ về cuối dòng trước */
export function deleteLine(text: string, pos: number): TextEdit | null {
  const { from, to } = touchedLines(text, pos, pos);
  const start = from > 0 ? from - 1 : 0;
  const end = from > 0 ? to : Math.min(text.length, to + 1);
  return start === end ? null : { from: start, to: end, insert: '', selStart: start, selEnd: start };
}
