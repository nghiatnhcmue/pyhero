export type PyTokenKind =
  | 'plain'
  | 'keyword'
  | 'builtin'
  | 'string'
  | 'comment'
  | 'number'
  | 'funcdef'
  | 'operator'
  | 'decorator';

export interface PyToken {
  kind: PyTokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class',
  'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global',
  'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
  'try', 'while', 'with', 'yield',
]);

const BUILTINS = new Set([
  'abs', 'all', 'any', 'bin', 'bool', 'chr', 'dict', 'divmod', 'enumerate', 'eval', 'filter',
  'float', 'frozenset', 'hex', 'input', 'int', 'isinstance', 'len', 'list', 'map', 'max', 'min',
  'oct', 'open', 'ord', 'pow', 'print', 'range', 'repr', 'reversed', 'round', 'set', 'sorted',
  'str', 'sum', 'tuple', 'type', 'zip',
]);

export const TOKEN_CLASSES: Record<PyTokenKind, string> = {
  plain: 'text-slate-100',
  keyword: 'text-fuchsia-400 font-semibold',
  builtin: 'text-sky-300',
  string: 'text-emerald-300',
  comment: 'text-slate-500 italic',
  number: 'text-amber-300',
  funcdef: 'text-cyan-300 font-semibold',
  operator: 'text-rose-300',
  decorator: 'text-yellow-300',
};

/** Tô sáng cú pháp Python 3 gọn nhẹ, hỗ trợ chuỗi nhiều dòng, f-string, comment và từ khóa. */
export function tokenizePython(source: string): PyToken[][] {
  const lines: PyToken[][] = [[]];
  let i = 0;
  let expectDefName = false;
  let lineStart = true;

  const push = (kind: PyTokenKind, text: string) => {
    if (!text) return;
    const parts = text.split('\n');
    for (let p = 0; p < parts.length; p++) {
      if (p > 0) {
        lines.push([]);
        lineStart = true;
      }
      if (parts[p]) {
        lines[lines.length - 1].push({ kind, text: parts[p] });
        if (parts[p].trim().length > 0) lineStart = false;
      }
    }
  };

  while (i < source.length) {
    const ch = source[i];

    if (ch === '\n') {
      lines.push([]);
      lineStart = true;
      expectDefName = false;
      i++;
      continue;
    }

    // Comment
    if (ch === '#') {
      const end = source.indexOf('\n', i);
      const slice = end === -1 ? source.slice(i) : source.slice(i, end);
      push('comment', slice);
      i += slice.length;
      continue;
    }

    // Decorator
    if (lineStart && ch === '@') {
      const m = source.slice(i).match(/^@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/);
      if (m) {
        push('decorator', m[0]);
        i += m[0].length;
        continue;
      }
    }

    // String prefix (f, r, b, u) + quote
    const strMatch = source.slice(i).match(/^(?:[rRbBuUfF]{1,2})?("""|'''|"|')/);
    if (strMatch) {
      const prefixLen = strMatch[0].length - strMatch[1].length;
      const quote = strMatch[1];
      let j = i + strMatch[0].length;
      while (j < source.length) {
        if (source[j] === '\\') {
          j += 2;
          continue;
        }
        if (source.startsWith(quote, j)) {
          j += quote.length;
          break;
        }
        if (quote.length === 1 && source[j] === '\n') {
          break;
        }
        j++;
      }
      if (prefixLen > 0) push('keyword', source.slice(i, i + prefixLen));
      push('string', source.slice(i + prefixLen, j));
      i = j;
      expectDefName = false;
      continue;
    }

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      push('plain', ch);
      i++;
      continue;
    }

    // Numbers
    const numMatch = source.slice(i).match(/^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.[\d_]*)?(?:[eE][+-]?\d+)?)/);
    if (numMatch) {
      push('number', numMatch[0]);
      i += numMatch[0].length;
      expectDefName = false;
      continue;
    }

    // Identifiers / keywords / builtins
    const idMatch = source.slice(i).match(/^[A-Za-z_]\w*/);
    if (idMatch) {
      const word = idMatch[0];
      if (expectDefName) {
        push('funcdef', word);
        expectDefName = false;
      } else if (KEYWORDS.has(word)) {
        push('keyword', word);
        if (word === 'def' || word === 'class') expectDefName = true;
      } else if (BUILTINS.has(word)) {
        push('builtin', word);
      } else {
        push('plain', word);
      }
      i += word.length;
      continue;
    }

    // Multi-char operators
    const opMatch = source.slice(i).match(/^(?:\*\*=?|\/\/=?|<<=?|>>=?|<=|>=|==|!=|:=|->|[+\-*/%&|^~<>!=])/);
    if (opMatch) {
      push('operator', opMatch[0]);
      i += opMatch[0].length;
      continue;
    }

    push('plain', ch);
    i++;
  }

  return lines;
}

/** Chuẩn hóa nhẹ định dạng code Python (bỏ khoảng trắng thừa cuối dòng, giữ tối đa 2 dòng trống liên tiếp). */
export function formatPythonLight(source: string): string {
  const rawLines = source.replace(/\r\n/g, '\n').replace(/\t/g, '    ').split('\n');
  const out: string[] = [];
  let blanks = 0;
  for (const line of rawLines) {
    const trimmed = line.replace(/\s+$/, '');
    if (trimmed === '') {
      blanks++;
      if (blanks <= 2) out.push('');
    } else {
      blanks = 0;
      out.push(trimmed);
    }
  }
  return out.join('\n').replace(/\n+$/, '') + '\n';
}
