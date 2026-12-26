import { withoutMarks } from '../text.ts';

/** Chỗ khác nhau đầu tiên giữa kết quả của đề và kết quả bài làm in ra */
export interface OutputDiff {
  /** Dòng khác nhau đầu tiên, tính từ 1 */
  line: number;
  /** Lời nhắc giúp tìm ra lỗi, không nhắc lại dữ liệu của test */
  note: string;
}

/** Dấu cách cuối dòng và dòng trống cuối bài không tính là sai nên bỏ đi trước khi so */
export function comparableLines(text: string): string[] {
  const lines = text.replace(/\r/g, '').split('\n').map((l) => l.trimEnd());
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

const NUMBER = /^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i;

function numberNote(want: string, got: string): string | null {
  const [a, b] = [want.trim(), got.trim()];
  if (!NUMBER.test(a) || !NUMBER.test(b)) return null;
  if (`${a}.0` === b) return 'Đúng giá trị nhưng đang là số thực. Dùng // thay cho /, hoặc đổi bằng int().';
  if (a === `${b}.0`) return 'Đúng giá trị nhưng đề cần số thực, có phần .0 ở cuối.';
  const [x, y] = [Number(a), Number(b)];
  if (x === -y) return 'Đúng độ lớn nhưng ngược dấu: kiểm tra lại thứ tự của phép trừ.';
  if (/[.e]/i.test(a) || /[.e]/i.test(b)) {
    return Math.abs(x - y) <= 0.01 * Math.max(1, Math.abs(x)) ? 'Gần đúng rồi: xem lại cách làm tròn mà đề yêu cầu.' : null;
  }
  return Math.abs(x - y) === 1 ? 'Chỉ lệch 1 đơn vị. Nếu có vòng lặp hay phép so sánh thì xem lại điểm đầu, điểm cuối và dấu <, <=.' : null;
}

/** `text` có `part` đứng riêng, không phải một khúc của số hay từ dài hơn (5 nằm trong 15 thì không tính) */
function standsAlone(text: string, part: string): boolean {
  for (let at = text.indexOf(part); at >= 0; at = text.indexOf(part, at + 1)) {
    const before = text.slice(0, at);
    const after = text.slice(at + part.length);
    if (!/[\p{L}\p{N}_.-]$/u.test(before) && !/^(?:[\p{L}\p{N}_]|\.\d)/u.test(after)) return true;
  }
  return false;
}

function describe(want: string[], got: string[], line: number): string {
  if (got.length === 0) return 'Chương trình chưa in ra gì: kiểm tra xem có quên print() không.';
  const wanted = want.join('\n');
  const printed = got.join('\n');
  if (wanted.replace(/\s/g, '') === printed.replace(/\s/g, '')) {
    if (want.length === got.length) return 'Đúng chữ rồi, chỉ khác dấu cách.';
    return want.length < got.length
      ? 'Đúng các giá trị nhưng xuống dòng nhiều quá. Muốn in tiếp trên cùng một dòng thì dùng print(x, end=" ").'
      : 'Đúng các giá trị nhưng thiếu chỗ xuống dòng. Mỗi lệnh print() in ra một dòng.';
  }
  if (wanted.toLowerCase() === printed.toLowerCase()) return 'Chỉ khác chữ hoa, chữ thường.';
  if (withoutMarks(wanted) === withoutMarks(printed)) return 'Chỉ khác dấu tiếng Việt.';
  const noPunctuation = (text: string) => text.replace(/[.,:;!?'"()[\]]/g, '').replace(/\s+/g, ' ').trim();
  if (noPunctuation(wanted) === noPunctuation(printed)) return 'Chỉ khác dấu câu, dấu nháy hoặc dấu ngoặc.';
  if (want.length === got.length && want.every((l, i) => l !== '' && standsAlone(got[i], l))) {
    return 'Có kết quả đúng nhưng in thêm phần khác: đề chỉ cần in kết quả.';
  }
  const number = numberNote(want[line - 1] ?? '', got[line - 1] ?? '');
  if (number) return number;
  if (want.length === got.length && [...want].sort().join('\n') === [...got].sort().join('\n')) {
    return 'Đủ các dòng nhưng sai thứ tự.';
  }
  if (line > got.length) return `In thiếu: ${got.length} dòng đầu đã đúng, còn ${want.length - got.length} dòng chưa in.`;
  if (line > want.length) return `In thừa: ${want.length} dòng đầu đã đúng, sau đó thừa ${got.length - want.length} dòng.`;
  return want.length === 1 && got.length === 1 ? 'Kết quả tính chưa đúng.' : `Dòng ${line} chưa đúng.`;
}

/** null nếu hai kết quả giống nhau */
export function compareOutput(expected: string, actual: string): OutputDiff | null {
  const want = comparableLines(expected);
  const got = comparableLines(actual);
  if (want.join('\n') === got.join('\n')) return null;
  let line = 1;
  while (want[line - 1] === got[line - 1]) line += 1;
  return { line, note: describe(want, got, line) };
}

const KINDS: Array<[RegExp, string]> = [
  [/^['"]/, 'chuỗi'],
  [/^(?:True|False)$/, 'True hoặc False'],
  [/^-?\d+$/, 'số nguyên'],
  [/^-?\d+\.\d+|^-?\d+(?:\.\d+)?e/i, 'số thực'],
  [/^\[/, 'danh sách'],
  [/^\(/, 'tuple'],
  [/^(?:\{\}|\{.*:)/s, 'từ điển'],
  [/^(?:set\(|\{)/, 'tập hợp'],
];
/** Chữ bên trong chuỗi bị bỏ đi trước, để dấu hai chấm của chuỗi không bị nhầm với dấu của từ điển */
const kindOf = (repr: string) => {
  const outline = repr.replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''");
  return KINDS.find(([pattern]) => pattern.test(outline))?.[1];
};

/** Lời nhắc khi hàm trả về khác đáp án; hai giá trị viết theo cú pháp Python */
export function returnNote(expected: string, actual: string): string {
  if (actual === 'None') {
    return 'Hàm chưa trả về giá trị nào: có thể đang dùng print() thay cho return, hoặc có nhánh quên return.';
  }
  const [want, got] = [kindOf(expected), kindOf(actual)];
  if (want && got && want !== got) return `Đề cần ${want}, hàm đang trả về ${got}.`;
  return numberNote(expected, actual) ?? 'Giá trị trả về chưa đúng.';
}
