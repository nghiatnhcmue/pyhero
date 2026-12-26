/** Cắt lời giải mẫu thành các mảnh để học sinh xếp lại, dùng khi bí bài viết code */
import { shuffledAvoiding, type Rng } from '../engine/shuffle.ts';

/** Nộp chưa đạt mấy lần thì được xếp code. Ải Boss để kiểm tra nên phải tự thử nhiều hơn. */
export const PUZZLE_AFTER = { task: 2, boss: 5 };

export const MAX_PIECES = 12;
/** Ít mảnh hơn thì xếp quá dễ, coi như đưa luôn lời giải */
export const MIN_PIECES = 3;

/** Với mỗi dòng: dòng sau có phải đi liền không, vì còn ngoặc hoặc chuỗi nhiều dòng chưa đóng */
function openLines(code: string): boolean[] {
  const open: boolean[] = [];
  let depth = 0;
  let quote = '';
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === '\n') {
      if (quote.length === 1) quote = '';
      open.push(depth > 0 || quote !== '' || code[i - 1] === '\\');
    } else if (quote) {
      if (ch === '\\' && code[i + 1] !== '\n') i++;
      else if (code.startsWith(quote, i)) {
        i += quote.length - 1;
        quote = '';
      }
    } else if (ch === '#') {
      while (i + 1 < code.length && code[i + 1] !== '\n') i++;
    } else if (ch === '"' || ch === "'") {
      quote = code.startsWith(ch.repeat(3), i) ? ch.repeat(3) : ch;
      i += quote.length - 1;
    } else if ('([{'.includes(ch)) depth++;
    else if (')]}'.includes(ch)) depth--;
  }
  return open;
}

const indentOf = (line: string): number => line.length - line.trimStart().length;

/** Cắt code thành các mảnh theo đúng thứ tự, bỏ dòng trống. Ghép lại bằng joinPieces thì chạy y như bản đầu. */
export function cutCode(code: string): string[] {
  const open = openLines(code);
  const pieces: string[][] = [];
  let afterComment = false;
  code.split('\n').forEach((line, i) => {
    if (!open[i - 1] && !line.trim()) return;
    // Lời chú thích đi cùng dòng code ngay dưới nó
    if (open[i - 1] || afterComment) pieces.at(-1)!.push(line);
    else pieces.push([line]);
    afterComment = !open[i - 1] && line.trimStart().startsWith('#');
  });

  // Dài quá thì gộp dần hai mảnh ngắn liền nhau, tránh gộp qua chỗ ra khỏi một khối lệnh
  while (pieces.length > MAX_PIECES) {
    const cost = (at: number): number =>
      pieces[at].length + pieces[at + 1].length + (indentOf(pieces[at + 1][0]) < indentOf(pieces[at].at(-1)!) ? 3 : 0);
    let best = 0;
    for (let at = 1; at < pieces.length - 1; at++) if (cost(at) < cost(best)) best = at;
    pieces.splice(best, 2, [...pieces[best], ...pieces[best + 1]]);
  }
  return pieces.map((lines) => lines.join('\n'));
}

export const joinPieces = (pieces: readonly string[]): string => pieces.join('\n');

/** Các mảnh theo đúng thứ tự, null nếu lời giải ngắn quá không đáng để xếp */
export function puzzleOf(solutionCode: string): string[] | null {
  const pieces = cutCode(solutionCode);
  return pieces.length < MIN_PIECES ? null : pieces;
}

/** Thứ tự đưa các mảnh ra cho học sinh: vị trí của từng mảnh trong lời giải mẫu, không bao giờ xếp sẵn đúng */
export function shuffledPieces(pieces: readonly string[], rng: Rng = Math.random): number[] {
  const solution = joinPieces(pieces);
  return shuffledAvoiding(
    pieces.map((_, i) => i),
    (order) => joinPieces(order.map((i) => pieces[i])) === solution,
    rng,
  );
}

/** Mấy mảnh đầu đã khớp với lời giải mẫu */
export function matchingStart(arranged: readonly string[], pieces: readonly string[]): number {
  const miss = arranged.findIndex((text, i) => text !== pieces[i]);
  return miss < 0 ? arranged.length : miss;
}
