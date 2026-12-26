import type { TraceTable } from '../../data/practice/traceTables.ts';
import { expandTrace, finishesLine, valueText, type Trace, type TraceState, type TraceValue } from '../trace.ts';

export interface TraceCell {
  name: string;
  /** Giá trị đúng; null nếu biến chưa có ở bước này */
  value: TraceValue | null;
}

export interface TraceRow {
  line: number;
  /** Lần thứ mấy dòng này chạy; 0 nếu cả chương trình chỉ chạy một lần */
  hit: number;
  /** Tên hàm đang chạy, để trống nếu ở chương trình chính */
  inFunction: string;
  /** Vị trí trong vết chạy, dùng để tua tới đúng bước */
  step: number;
  cells: TraceCell[];
}

function cellOf(state: TraceState, name: string): TraceCell {
  if (name === 'return') return { name, value: state.returned ?? null };
  const frames = [state.frames[state.frames.length - 1], state.frames[0]];
  return { name, value: frames.find((f) => f.vars.has(name))?.vars.get(name) ?? null };
}

export function traceRows(table: TraceTable, trace: Trace): TraceRow[] {
  const states = expandTrace(trace);
  const hits = new Map<number, number>();
  const rows = states.flatMap((state, step): TraceRow[] => {
    if (!table.at.includes(state.line) || !finishesLine(states, step)) return [];
    const hit = (hits.get(state.line) ?? 0) + 1;
    hits.set(state.line, hit);
    // Lần gọi đệ quy nào trả về thì hàng đó thuộc về lần gọi ấy
    const cells = table.watch.map((name) => cellOf(state, name));
    return [{ line: state.line, hit, inFunction: state.frames[state.frames.length - 1].name, step, cells }];
  });
  return rows.map((row) => (hits.get(row.line) === 1 ? { ...row, hit: 0 } : row));
}

/** Tách các phần tử ở lớp ngoài cùng: "1, (2, 3)" thành ["1", "(2,3)"] */
function topLevelParts(text: string): string[] {
  const parts: string[] = [''];
  let depth = 0;
  for (const ch of text) {
    if ('([{'.includes(ch)) depth += 1;
    if (')]}'.includes(ch)) depth -= 1;
    if (ch === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += ch;
  }
  return parts.filter((p) => p !== '');
}

/** Bỏ khác biệt không quan trọng: loại dấu nháy, dấu cách ngoài xâu */
function tidy(text: string): string {
  const quoted = text.normalize('NFC').trim().replace(/[‘’“”]/g, "'").replace(/"/g, "'");
  return quoted
    .split("'")
    .map((part, i) => (i % 2 === 0 ? part.replace(/\s/g, '') : part))
    .join("'");
}

const sortedParts = (text: string): string => topLevelParts(text.slice(1, -1)).sort().join();

/** null nếu ô điền đúng, còn sai thì là lời nhắc ngắn */
export function cellMistake(value: TraceValue, typed: string): string | null {
  const want = tidy(valueText(value));
  const got = tidy(typed);
  if (got === '') return 'Còn ô trống.';
  if (got === want) return null;
  const isText = typeof value === 'string' && /^'.*'$/.test(want);
  // Gõ xâu mà quên dấu nháy vẫn hiểu được
  if (isText && got.replace(/'/g, '') === want.slice(1, -1).replace(/\s/g, '')) return null;
  if (isText && typed.normalize('NFC').trim() === want.slice(1, -1)) return null;
  if (typeof value !== 'string' && ('set' in value || 'dict' in value) && /^\{.*\}$/.test(got)) {
    if (sortedParts(got) === sortedParts(want)) return null;
  }
  if (/^(true|false|none)$/i.test(got) && got.toLowerCase() === want.toLowerCase()) return 'Python viết hoa chữ đầu: True, False, None.';
  if (want === `${got}.0`) return 'Đây là số thực nên có phần .0 ở cuối.';
  if (got === `${want}.0`) return 'Đây là số nguyên, không có phần thập phân.';
  if (typeof value !== 'string' && 'list' in value && !/^\[.*\]$/.test(got)) return 'Danh sách viết trong dấu ngoặc vuông, ví dụ [1, 2].';
  return 'Chưa đúng.';
}

/** Số ô người học phải điền: hàng đầu cho sẵn, ô của biến chưa có thì không hỏi */
export const cellsToFill = (rows: readonly TraceRow[]): number =>
  rows.slice(1).reduce((sum, row) => sum + row.cells.filter((c) => c.value !== null).length, 0);
