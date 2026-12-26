import { tokenizePython, type PyToken } from './editor/pythonHighlight.ts';
import { finishesLine, screenParts, valueText, type TraceFrame, type TraceState, type TraceValue } from './trace.ts';

const MAX_VALUE_CHARS = 48;
const MAX_FILLED_CHARS = 16;

const short = (text: string): string => (text.length > MAX_VALUE_CHARS ? `${text.slice(0, MAX_VALUE_CHARS)}…` : text);
const show = (value: TraceValue): string => short(valueText(value));
const indentOf = (line: string): number => line.length - line.trimStart().length;
const isCode = (line: string): boolean => line.trim() !== '' && !line.trim().startsWith('#');

const withoutComment = (line: string): string =>
  (tokenizePython(line)[0] ?? []).flatMap((t) => (t.kind === 'comment' ? [] : t.text)).join('');

/** Dòng cuối của khối lệnh thụt vào bên dưới dòng `header` (tính từ 1) */
function blockEnd(lines: readonly string[], header: number): number {
  let end = header;
  for (let n = header + 1; n <= lines.length; n++) {
    if (!isCode(lines[n - 1])) continue;
    if (indentOf(lines[n - 1]) <= indentOf(lines[header - 1])) break;
    end = n;
  }
  return end;
}

const lookUp = (frames: readonly TraceFrame[], name: string): TraceValue | undefined =>
  frames[frames.length - 1]?.vars.get(name) ?? frames[0]?.vars.get(name);

/** Các phần tử đếm được của một giá trị; null nếu không đếm được hoặc danh sách đã bị cắt bớt */
function itemsOf(value: TraceValue): TraceValue[] | null {
  if (typeof value === 'string') {
    // Xâu có dấu \ thì một ký tự có thể viết thành nhiều ký tự
    return /^(['"])[^\\]*\1$/.test(value) ? [...value.slice(1, -1)].map((ch) => `'${ch}'`) : null;
  }
  const items = 'list' in value ? value.list : 'tuple' in value ? value.tuple : 'deque' in value ? value.deque : null;
  return items && !items.includes('…') ? items : null;
}

function itemAt(value: TraceValue, index: string): TraceValue | undefined {
  if (typeof value === 'object' && 'dict' in value) return value.dict.find(([key]) => valueText(key) === index)?.[1];
  const items = /^-?\d+$/.test(index) ? itemsOf(value) : null;
  return items?.at(Number(index));
}

/** Tính chỉ số kiểu `i`, `3`, `i - 1`, `'tên'`; không tính được thì trả về null */
function indexOf(tokens: readonly PyToken[], frames: readonly TraceFrame[]): string | null {
  const words = tokens.filter((t) => t.text.trim() !== '');
  if (words.length === 1 && words[0].kind === 'string') return `'${words[0].text.slice(1, -1)}'`;
  let total = 0;
  let sign = 1;
  let needNumber = true;
  for (const { text, kind } of words) {
    if (text === '+' || text === '-') {
      sign = text === '-' ? -1 : 1;
      needNumber = true;
      continue;
    }
    const value = kind === 'number' ? text : lookUp(frames, text);
    if (!needNumber || typeof value !== 'string') return null;
    if (!/^-?\d+$/.test(value)) return words.length === 1 ? value : null;
    total += sign * Number(value);
    needNumber = false;
  }
  return needNumber ? null : String(total);
}

/** Bỏ các tên chỉ có nghĩa bên trong biểu thức: `x` trong `sum(x for x in a)`, `p` trong `lambda p: p[1]` */
function outerNames(expression: string, frames: readonly TraceFrame[]): readonly TraceFrame[] {
  const inner = [...expression.matchAll(/\bfor\s+(.+?)\s+in\b|\blambda\s+([^:]*):/g)].flatMap(
    ([, loop, given]) => (loop ?? given).match(/[A-Za-z_]\w*/g) ?? [],
  );
  if (inner.length === 0) return frames;
  return frames.map((frame) => ({ ...frame, vars: new Map([...frame.vars].filter(([name]) => !inner.includes(name))) }));
}

/**
 * Thay tên bằng giá trị đang có: `a[i] % 2 == 0` thành `5 % 2 == 0`, `i < len(a)` thành `0 < 4`.
 * Chỗ nào không thay được bằng một giá trị ngắn thì giữ nguyên.
 */
export function withValues(expression: string, allFrames: readonly TraceFrame[]): string {
  const frames = outerNames(expression, allFrames);
  const tokens = tokenizePython(expression).flat();
  const textAt = (i: number) => tokens[i]?.text ?? '';
  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const { kind, text } = tokens[i];
    if (text === 'len' && textAt(i + 1) === '(' && textAt(i + 3) === ')') {
      const value = lookUp(frames, textAt(i + 2));
      const items = value === undefined ? null : itemsOf(value);
      if (items) {
        out += items.length;
        i += 3;
        continue;
      }
    }
    if (kind !== 'plain' || !/^[A-Za-z_]\w*$/.test(text) || textAt(i - 1) === '.') {
      out += text;
      continue;
    }
    let value = lookUp(frames, text);
    let end = i;
    while (value !== undefined && textAt(end + 1) === '[') {
      const close = tokens.findIndex((t, k) => k > end + 1 && t.text === ']');
      const index = close < 0 ? null : indexOf(tokens.slice(end + 2, close), frames);
      const item = index === null ? undefined : itemAt(value, index);
      if (item === undefined) break;
      value = item;
      end = close;
    }
    const fits = typeof value === 'string' && value.length <= MAX_FILLED_CHARS && !/^[.([]/.test(textAt(end + 1));
    out += fits ? value : text;
    if (fits) i = end;
  }
  return out;
}

/** `tong = tong + x` hoặc `tong += x`: tên biến và phép tính với các số đã thay vào */
function calculation(line: string, frames: readonly TraceFrame[]): { name: string; sum: string } | null {
  const m = line.match(/^([A-Za-z_]\w*)\s*(\*\*|\/\/|[-+*/%])?=(?!=)\s*(.+)$/);
  if (!m) return null;
  const [, name, operator, right] = m;
  const expression = operator ? `${name} ${operator} ${/[-+*/%]/.test(right) ? `(${right})` : right}` : right;
  if (!/[-+*/%]/.test(expression)) return null;
  const sum = withValues(expression, frames);
  return sum === expression || /[A-Za-z_[\]{},]/.test(sum.replace(/'[^']*'/g, '')) ? null : { name, sum };
}

interface OpenedFile {
  file: string;
  purpose: string;
  /** Biến giữ tệp */
  name?: string;
}

/** Các tệp được mở ở dòng này */
function openedFiles(line: string): OpenedFile[] {
  const assigned = line.match(/^([A-Za-z_]\w*)\s*=\s*open\([^()]*\)$/)?.[1];
  const calls = line.matchAll(
    /\bopen\(\s*(['"])([^'"]+)\1(?:\s*,\s*(?:mode\s*=\s*)?(['"])(\w+)\3)?[^)]*\)(?:\s+as\s+(\w+))?/g,
  );
  return [...calls].map(([, , file, , mode = 'r', name = assigned]) => ({
    file,
    purpose: mode.includes('a') ? 'ghi thêm' : /[wx]/.test(mode) ? 'ghi' : 'đọc',
    name,
  }));
}

const fileHeldBy = (frames: readonly TraceFrame[], name: string): string => {
  const value = lookUp(frames, name);
  return typeof value === 'string' && value.startsWith('tệp ') ? value : 'tệp';
};

/** `print(x, file=f)`, `f.write(x)` hoặc `open("a.txt", "w").write(x)`: ghi cái gì vào tệp nào */
function describeWrite(line: string, frames: readonly TraceFrame[]): string | null {
  const parts =
    line.match(/^print\((?<what>.*?),?\s*\bfile\s*=\s*(?<name>\w+)\s*\)$/) ??
    line.match(/^(?:(?<name>\w+)|open\([^()]*\))\.write\((?<what>.*)\)$/);
  if (!parts?.groups) return null;
  const { what, name } = parts.groups;
  const target = `vào ${name ? fileHeldBy(frames, name) : 'tệp'}`;
  if (what === '') return `ghi một dòng trống ${target}`;
  if (what.length > MAX_VALUE_CHARS || /\b(?:end|sep)\s*=/.test(what)) return `ghi ${target}`;
  const filled = withValues(what, frames);
  return `ghi ${what}${filled === what ? '' : `, tức là ${filled},`} ${target}`;
}

function describeChanges(state: TraceState, before: TraceState | undefined, told: readonly OpenedFile[]): string[] {
  const depth = state.frames.length - 1;
  return [...state.changed].flatMap((key) => {
    const [at, name] = [Number(key.slice(0, key.indexOf(':'))), key.slice(key.indexOf(':') + 1)];
    const value = state.frames[at]?.vars.get(name);
    if (value === undefined || (at === depth && told.some((f) => f.name === name))) return [];
    const old = before?.frames[at]?.vars.get(name);
    const label = `biến ${name}${at === depth ? '' : ' ở ngoài hàm'}`;
    if (old === undefined) return [`tạo ${label} = ${show(value)}`];
    return typeof old === 'string' && typeof value === 'string'
      ? [`${label} đổi từ ${show(old)} thành ${show(value)}`]
      : [`${label} giờ là ${show(value)}`];
  });
}

const printedText = (text: string): string => short(text.replace(/\n$/, '').replace(/\n/g, ' ⏎ '));

/** Các lệnh không làm biến nào đổi giá trị nhưng vẫn có việc để kể */
function describeQuietLine(line: string, returnedFrom: string | null): string | null {
  const defined = line.match(/^(def|class)\s+(\w+)/);
  if (defined) {
    return defined[1] === 'def'
      ? `Ghi nhớ hàm ${defined[2]}. Phần bên trong chỉ chạy khi hàm được gọi.`
      : `Tạo lớp ${defined[2]}.`;
  }
  const library = line.match(/^(?:import|from)\s+([\w.]+)/);
  if (library) return `Nạp thư viện ${library[1]}.`;
  if (/^try\s*:/.test(line)) return 'Bắt đầu khối try: nếu có lỗi thì chuyển sang phần except.';
  if (/^except\b/.test(line)) return 'Lỗi được xử lí ở phần except này.';
  if (line === 'break') return 'Thoát khỏi vòng lặp ngay.';
  if (line === 'continue') return 'Bỏ phần còn lại, sang lần lặp tiếp theo.';
  if (line === 'pass') return 'Không làm gì cả.';
  if (/^return\b/.test(line)) return 'Tính xong giá trị trả về.';
  if (/^\w+\.add\(/.test(line)) return 'Giá trị này đã có trong tập hợp nên không thêm nữa.';
  return returnedFrom === null ? null : `Hàm ${returnedFrom} chạy xong, chương trình quay về dòng này.`;
}

const sentence = (parts: string[]): string => {
  const text = parts.join('; ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
};

/** Kể bằng lời điều vừa xảy ra ở bước thứ i */
export function stepStory(code: string, states: readonly TraceState[], i: number): string {
  const lines = code.split('\n');
  const state = states[i];
  const before = states[i - 1];
  const next = states[i + 1];
  const line = withoutComment(lines[state.line - 1] ?? '').trim();
  const depth = state.frames.length;
  const top = state.frames[depth - 1];
  // Trước khi dòng này chạy, các biến có giá trị gì
  const known = before?.frames.length === depth ? before.frames : state.frames;

  if (state.raised) {
    return `Dòng này gây lỗi ${state.raised}. ${next ? 'Chương trình tìm phần except để xử lí.' : 'Chương trình dừng tại đây.'}`;
  }
  if (depth > (before?.frames.length ?? 1)) {
    const given = [...top.vars].map(([name, value]) => `${name} = ${show(value)}`);
    return given.length > 0 ? `Gọi hàm ${top.name} với ${given.join(', ')}.` : `Gọi hàm ${top.name}().`;
  }
  const files = openedFiles(line);
  // Làm hết khối with thì máy quay lại dòng with để đóng tệp
  const leavesWith =
    /^with\b/.test(line) &&
    before?.frames.length === depth &&
    before.line > state.line &&
    before.line <= blockEnd(lines, state.line);
  const closed = leavesWith ? files.map((f) => `đóng tệp ${f.file}`) : [];
  if (state.returned !== undefined) {
    return sentence([
      ...closed,
      state.returned === 'None'
        ? `hàm ${top.name} kết thúc, không trả về giá trị nào`
        : `hàm ${top.name} trả về ${show(state.returned)}`,
    ]);
  }
  if (leavesWith) return closed.length > 0 ? sentence(closed) : 'Làm xong khối with.';

  const entersBlock =
    next?.frames.length === depth && next.line > state.line && next.line <= blockEnd(lines, state.line);
  // Dòng chỉ có điều kiện thì lấy tới dấu hai chấm cuối, vì a[1:3] cũng có dấu hai chấm
  const header = line.match(line.endsWith(':') ? /^(if|elif|while)\b\s*(.+?)\s*:$/ : /^(if|elif|while)\b\s*(.+?)\s*:/);
  if (header) {
    const [, word, condition] = header;
    const filled = withValues(condition, known);
    const check = filled === condition ? `Kiểm tra ${condition}` : `Kiểm tra ${condition}, tức là ${filled}`;
    // Viết cả khối trên một dòng thì không biết được máy có vào khối hay không
    if (!line.endsWith(':')) return `${check}.`;
    const [yes, no] =
      word === 'while' ? ['nên lặp tiếp', 'nên ra khỏi vòng lặp'] : ['nên làm phần bên trong', 'nên bỏ qua phần bên trong'];
    return entersBlock ? `${check}: đúng, ${yes}.` : `${check}: sai, ${no}.`;
  }
  const loop = line.match(/^for\s+(.+?)\s+in\b/);
  if (loop && line.endsWith(':')) {
    if (!entersBlock) return 'Không còn giá trị nào để lặp, ra khỏi vòng lặp.';
    const values = loop[1]
      .split(/[\s,()]+/)
      .filter(Boolean)
      .flatMap((name) => {
        const value = top.vars.get(name);
        return value === undefined || name === '_' ? [] : [`${name} = ${show(value)}`];
      });
    return values.length > 0 ? `Lần lặp mới với ${values.join(', ')}.` : 'Lần lặp mới.';
  }

  const maths = calculation(line, known);
  const result = maths ? top.vars.get(maths.name) : undefined;
  const changes =
    maths && result !== undefined
      ? [`tính ${maths.sum} rồi gán ${maths.name} = ${show(result)}`]
      : describeChanges(state, before, files);
  const shown = screenParts(state, before?.stdout.length);
  const reads =
    shown.some((part) => part.typed) ||
    /^input\(/.test(line) ||
    (/\binput\s*\(|\.read(?:lines?)?\(/.test(line) && changes.length > 0);
  const printed = shown.flatMap((part) => (part.typed ? [] : part.text)).join('');
  // input("Nhập n: ") hiện câu nhắc trước rồi mới đợi gõ
  const asks = reads && printed.trim() !== '' && !/\bprint\s*\(/.test(line);
  const write = finishesLine(states, i) ? describeWrite(line, known) : null;
  const parts = [
    ...files.map((f) => `mở tệp ${f.file} để ${f.purpose}${f.name ? `, gọi là ${f.name}` : ''}`),
    ...(asks ? [`hiện câu nhắc "${printedText(printed.trim())}"`] : []),
    ...(reads ? ['đọc dữ liệu vào'] : []),
    ...changes,
    ...(asks || !printed ? [] : [printed.trim() ? `in ra ${printedText(printed)}` : 'in một dòng trống']),
    ...(write ? [write] : []),
  ];
  if (parts.length > 0) return sentence(parts);

  // Gán lại đúng giá trị cũ thì không có gì đổi, nhưng vẫn nên nói rõ
  const name = line.match(/^([A-Za-z_]\w*)\s*(?:\*\*|\/\/|[-+*/%])?=(?!=)/)?.[1];
  const kept = name && top.vars.get(name);
  if (kept) return `Biến ${name} vẫn là ${show(kept)}.`;
  const [, held, action] = line.match(/^(\w+)\.(close|readline)\(\)$/) ?? [];
  if (action === 'close') return `Đóng ${fileHeldBy(known, held)}.`;
  if (action === 'readline') return `Đọc một dòng của ${fileHeldBy(known, held)} rồi bỏ qua.`;
  // sys.stdout = open("BAI1.OUT", "w") thì print không in ra màn hình nữa
  const redirected = /^print\s*\(/.test(line) && code.match(/\bsys\.stdout\s*=\s*open\(\s*['"]([^'"]+)['"]/)?.[1];
  if (redirected) return `Ghi vào tệp ${redirected}, không hiện trên màn hình.`;
  const returnedFrom = before && before.frames.length > depth ? before.frames[depth].name : null;
  return describeQuietLine(line, returnedFrom) ?? 'Chạy xong dòng này, không biến nào đổi giá trị.';
}
