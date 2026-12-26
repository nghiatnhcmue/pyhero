/** Giá trị để vẽ: chuỗi repr của Python, hoặc dữ liệu nhiều phần tử */
export type TraceValue =
  | string
  | { list: TraceValue[] }
  | { tuple: TraceValue[] }
  | { set: TraceValue[] }
  | { deque: TraceValue[] }
  | { dict: Array<[TraceValue, TraceValue]> }
  | { object: Array<[string, TraceValue]>; name: string };

/** Một bước trong tệp vết chạy, do scripts/trace_runner.py ghi. Chỉ có phần thay đổi so với bước trước. */
export interface TraceDelta {
  /** Dòng vừa chạy */
  l: number;
  /** Số khung hàm đang mở, kể cả chương trình chính */
  d?: number;
  /** Tên hàm vừa được gọi */
  n?: string;
  /** Biến đổi giá trị: [khung, tên, giá trị mới] */
  s?: Array<[number, string, TraceValue]>;
  /** Biến bị xóa: [khung, tên] */
  x?: Array<[number, string]>;
  /** Đã in tới ký tự thứ mấy của out */
  o?: number;
  /** Giá trị mà dòng return trả về */
  r?: TraceValue;
  /** Tên lỗi vừa xảy ra ở dòng này */
  e?: string;
}

export interface Trace {
  steps: TraceDelta[];
  /** Toàn bộ nội dung trên màn hình, có cả dữ liệu gõ vào */
  out: string;
  /** Những đoạn của out do người dùng gõ vào: [vị trí, độ dài] */
  typed?: Array<[number, number]>;
  /** Lỗi làm chương trình dừng hẳn */
  error?: { line: number | null; text: string };
  /** Nội dung tệp kết quả, khi chương trình ghi ra tệp */
  file?: string;
  /** Đã dừng vì chạy quá nhiều bước, chỉ có phần đầu */
  truncated?: boolean;
}

export interface TraceFrame {
  /** Tên hàm; chương trình chính thì để trống */
  name: string;
  vars: ReadonlyMap<string, TraceValue>;
}

/** Trạng thái đầy đủ ngay sau khi một dòng chạy xong */
export interface TraceState {
  line: number;
  frames: TraceFrame[];
  stdout: string;
  typed: ReadonlyArray<readonly [number, number]>;
  /** Các biến vừa đổi ở bước này, dạng "khung:tên" */
  changed: ReadonlySet<string>;
  returned?: TraceValue;
  raised?: string;
}

export const varKey = (depth: number, name: string): string => `${depth}:${name}`;

/** Dựng lại trạng thái đầy đủ của từng bước */
export function expandTrace(trace: Trace): TraceState[] {
  let frames: TraceFrame[] = [{ name: '', vars: new Map() }];
  let printed = 0;
  return trace.steps.map((step) => {
    if (step.d !== undefined) {
      frames = frames.slice(0, step.d);
      if (step.n !== undefined) frames.push({ name: step.n, vars: new Map() });
    }
    const touched = new Set([...(step.s ?? []), ...(step.x ?? [])].map(([depth]) => depth));
    if (touched.size > 0) {
      frames = frames.map((frame, depth) => (touched.has(depth) ? { ...frame, vars: new Map(frame.vars) } : frame));
      for (const [depth, name, value] of step.s ?? []) (frames[depth].vars as Map<string, TraceValue>).set(name, value);
      for (const [depth, name] of step.x ?? []) (frames[depth].vars as Map<string, TraceValue>).delete(name);
    }
    printed = step.o ?? printed;
    return {
      line: step.l,
      frames,
      stdout: trace.out.slice(0, printed),
      typed: trace.typed ?? [],
      changed: new Set((step.s ?? []).map(([depth, name]) => varKey(depth, name))),
      ...(step.r !== undefined && { returned: step.r }),
      ...(step.e !== undefined && { raised: step.e }),
    };
  });
}

/** Tách màn hình thành chữ chương trình in ra và chữ được gõ vào, tính từ ký tự thứ `from` */
export function screenParts({ stdout, typed }: Pick<TraceState, 'stdout' | 'typed'>, from = 0): Array<{ text: string; typed: boolean }> {
  const parts: Array<{ text: string; typed: boolean }> = [];
  let at = from;
  for (const [start, length] of typed) {
    if (start < from || start >= stdout.length) continue;
    if (start > at) parts.push({ text: stdout.slice(at, start), typed: false });
    at = start + length;
    parts.push({ text: stdout.slice(start, at), typed: true });
  }
  if (at < stdout.length) parts.push({ text: stdout.slice(at), typed: false });
  return parts;
}

/** Bước này đã làm xong cả dòng chưa. Dòng có gọi hàm thì phải đợi hàm chạy xong. */
export function finishesLine(states: readonly TraceState[], i: number): boolean {
  const here = states[i];
  const next = states[i + 1];
  if (here.frames.length > (states[i - 1]?.frames.length ?? 1)) return false;
  return !(next && next.frames.length > here.frames.length && next.line === here.line);
}

/** Viết giá trị thành chữ, giống như Python hiển thị */
export function valueText(value: TraceValue): string {
  if (typeof value === 'string') return value;
  if ('object' in value) return `${value.name}(${value.object.map(([k, v]) => `${k}=${valueText(v)}`).join(', ')})`;
  if ('dict' in value) return `{${value.dict.map(([k, v]) => `${valueText(k)}: ${valueText(v)}`).join(', ')}}`;
  if ('list' in value) return `[${value.list.map(valueText).join(', ')}]`;
  if ('deque' in value) return `deque([${value.deque.map(valueText).join(', ')}])`;
  if ('set' in value) return value.set.length > 0 ? `{${value.set.map(valueText).join(', ')}}` : 'set()';
  const items = value.tuple.map(valueText);
  return items.length === 1 ? `(${items[0]},)` : `(${items.join(', ')})`;
}
