import React from 'react';
import { valueText, varKey, type TraceState, type TraceValue } from '../../lib/trace.ts';
import { GraphView, type GraphLook } from './GraphView.tsx';

/** Cách vẽ riêng cho từng đoạn code; không ghi gì thì mỗi biến một ô */
export interface MemoryLook {
  /** Biến chỉ vị trí trong một danh sách hoặc xâu: { a: ['i', 'j'] }. Xâu có tên ở đây được tách thành từng ký tự. */
  pointers?: Record<string, string[]>;
  /** Các biến không cần vẽ */
  hide?: string[];
  /** Danh sách số vẽ thành các cột cao thấp */
  bars?: string[];
  /** Danh sách vẽ thành ngăn xếp dựng đứng */
  stacks?: string[];
  graph?: GraphLook;
}

const PLAIN = 'border-slate-300 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';
const CHANGED =
  'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-500/30 dark:text-amber-50 animate-pop';

const Cell: React.FC<{ text: string; changed?: boolean; className?: string }> = ({ text, changed = false, className = '' }) => (
  <span
    className={`inline-flex min-w-9 max-w-full items-center justify-center rounded-lg border-2 px-2 py-1 font-mono text-sm font-bold leading-5 whitespace-pre-wrap break-all ${
      changed ? CHANGED : PLAIN
    } ${className}`}
  >
    {text}
  </span>
);

const EmptyBox: React.FC<{ text: string }> = ({ text }) => (
  <span className="inline-flex items-center rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 px-2.5 py-1 text-xs font-bold text-slate-500 dark:text-slate-400">
    {text}
  </span>
);

/** Các phần tử của danh sách, tuple hoặc hàng đợi; null nếu là kiểu khác */
function itemsOf(value: TraceValue | undefined): TraceValue[] | null {
  if (value === undefined || typeof value === 'string') return null;
  if ('list' in value) return value.list;
  if ('tuple' in value) return value.tuple;
  if ('deque' in value) return value.deque;
  return null;
}

/** Các ký tự của một xâu Python viết dạng 'abc' */
const charsOf = (value: TraceValue | undefined): string[] | null =>
  typeof value === 'string' && /^(['"]).*\1$/s.test(value) ? [...value.slice(1, -1)] : null;

const sameValue = (a: TraceValue | undefined, b: TraceValue | undefined): boolean =>
  a !== undefined && b !== undefined && valueText(a) === valueText(b);

interface ValueProps {
  value: TraceValue;
  /** Giá trị ở bước trước, để biết phần tử nào vừa đổi */
  before?: TraceValue;
  changed: boolean;
}

const Row: React.FC<ValueProps & { marks: Map<number, string[]>; items: TraceValue[]; old: TraceValue[] | null }> = ({
  items,
  old,
  changed,
  marks,
}) => (
  <span className="flex flex-wrap gap-1">
    {items.map((item, i) => (
      <span key={i} className="inline-flex max-w-full flex-col items-center">
        <Cell
          text={valueText(item)}
          changed={changed && (!old || !sameValue(item, old[i]))}
          className={marks.has(i) ? '!border-sky-500 ring-2 ring-sky-400/60' : ''}
        />
        <span className="text-2xs font-bold leading-4 text-slate-500 dark:text-slate-400 tabular-nums">{i}</span>
        {marks.size > 0 && (
          <span className="h-4 text-2xs font-black leading-4 text-sky-700 dark:text-sky-300">
            {marks.has(i) && `↑${marks.get(i)!.join(',')}`}
          </span>
        )}
      </span>
    ))}
  </span>
);

const Grid: React.FC<ValueProps & { rows: TraceValue[][]; old: Array<TraceValue[] | null> }> = ({ rows, old, changed }) => (
  <span className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(...rows.map((r) => r.length))}, auto)` }}>
    {rows.flatMap((row, i) =>
      row.map((item, j) => (
        <span key={`${i}-${j}`} style={{ gridRow: i + 1, gridColumn: j + 1 }}>
          <Cell text={valueText(item)} changed={changed && !sameValue(item, old[i]?.[j])} className="w-full" />
        </span>
      )),
    )}
  </span>
);

const Bars: React.FC<{ items: TraceValue[]; old: TraceValue[] | null; changed: boolean; marks: Map<number, string[]> }> = ({
  items,
  old,
  changed,
  marks,
}) => {
  const numbers = items.map((v) => Number(valueText(v)));
  const top = Math.max(...numbers, 1);
  return (
    <span className="flex items-end gap-1.5">
      {numbers.map((n, i) => (
        <span key={i} className="flex w-9 flex-col items-center gap-1">
          <span className="text-xs font-black tabular-nums">{n}</span>
          <span
            className={`w-full rounded-t-lg border-2 transition-[height] duration-300 ${
              changed && !sameValue(items[i], old?.[i])
                ? 'border-amber-500 bg-amber-400'
                : marks.has(i)
                  ? 'border-sky-600 bg-sky-400'
                  : 'border-emerald-600 bg-emerald-400 dark:bg-emerald-500'
            }`}
            style={{ height: `${14 + (66 * Math.max(0, n)) / top}px` }}
          />
          <span className="h-4 text-2xs font-black leading-4 text-sky-700 dark:text-sky-300">
            {marks.has(i) ? `↑${marks.get(i)!.join(',')}` : ''}
          </span>
        </span>
      ))}
    </span>
  );
};

const Stack: React.FC<{ items: TraceValue[]; old: TraceValue[] | null; changed: boolean }> = ({ items, old, changed }) => (
  <span className="inline-flex min-w-24 flex-col-reverse gap-1 rounded-b-xl border-2 border-t-0 border-slate-400 dark:border-slate-500 p-1.5 min-h-14">
    {items.length === 0 && <span className="text-center text-xs font-bold text-slate-500 dark:text-slate-400">trống</span>}
    {items.map((item, i) => (
      <span key={i} className="flex items-center gap-2">
        <Cell text={valueText(item)} changed={changed && !sameValue(item, old?.[i])} className="flex-1" />
        {i === items.length - 1 && <span className="text-2xs font-black text-sky-700 dark:text-sky-300">đỉnh</span>}
      </span>
    ))}
  </span>
);

const Value: React.FC<ValueProps & { marks: Map<number, string[]>; split: boolean; look?: 'bars' | 'stack' }> = (props) => {
  const { value, before, changed, marks, split, look } = props;
  if (typeof value === 'string') {
    const chars = split ? charsOf(value) : null;
    return chars ? (
      <Row {...props} items={chars} old={charsOf(before)} marks={marks} />
    ) : (
      <Cell text={value} changed={changed} />
    );
  }
  if ('dict' in value) {
    const old = new Map(typeof before === 'object' && 'dict' in before ? before.dict.map(([k, v]) => [valueText(k), v]) : []);
    if (value.dict.length === 0) return <EmptyBox text="từ điển rỗng" />;
    return (
      <span className="flex flex-wrap gap-1.5">
        {value.dict.map(([k, v]) => (
          <span key={valueText(k)} className="inline-flex items-stretch">
            <span className="inline-flex items-center rounded-l-lg border-2 border-r-0 border-violet-400 bg-violet-100 px-2 font-mono text-sm font-bold text-violet-900 dark:border-violet-500 dark:bg-violet-900/60 dark:text-violet-100">
              {valueText(k)}
            </span>
            <Cell text={valueText(v)} changed={changed && !sameValue(v, old.get(valueText(k)))} className="rounded-l-none" />
          </span>
        ))}
      </span>
    );
  }
  if ('set' in value) {
    const old = new Set(typeof before === 'object' && 'set' in before ? before.set.map(valueText) : []);
    if (value.set.length === 0) return <EmptyBox text="tập hợp rỗng" />;
    return (
      <span className="inline-flex flex-wrap gap-1.5 rounded-2xl border-2 border-dashed border-teal-500 px-2 py-1.5">
        {value.set.map((v) => (
          <Cell key={valueText(v)} text={valueText(v)} changed={changed && !old.has(valueText(v))} className="rounded-full" />
        ))}
      </span>
    );
  }
  if ('object' in value) {
    const old = new Map(typeof before === 'object' && 'object' in before ? before.object : []);
    return (
      <span className="inline-flex flex-col gap-1.5 rounded-xl border-2 border-pink-400 dark:border-pink-500 p-2">
        <span className="text-2xs font-black text-pink-700 dark:text-pink-300">{value.name}</span>
        {value.object.map(([name, v]) => (
          <span key={name} className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold">.{name}</span>
            <Cell text={valueText(v)} changed={changed && !sameValue(v, old.get(name))} />
          </span>
        ))}
      </span>
    );
  }
  const items = itemsOf(value)!;
  const old = itemsOf(before);
  if (look === 'stack') return <Stack items={items} old={old} changed={changed} />;
  if (items.length === 0) return <EmptyBox text="danh sách rỗng" />;
  if (look === 'bars') return <Bars items={items} old={old} changed={changed} marks={marks} />;
  const rows = items.map((item) => (typeof item === 'object' && 'list' in item ? item.list : null));
  if (rows.length > 1 && rows.every((r) => r !== null && r.length > 0)) {
    return <Grid {...props} rows={rows as TraceValue[][]} old={(old ?? []).map((r) => itemsOf(r))} />;
  }
  return <Row {...props} items={items} old={old} marks={marks} />;
};

const isWide = (value: TraceValue, marked: boolean): boolean => marked || typeof value === 'object';

interface MemoryViewProps {
  state: TraceState | null;
  /** Trạng thái ngay trước đó */
  previous?: TraceState | null;
  look?: MemoryLook;
}

/** Các biến đang có trong máy, phần vừa đổi được tô vàng */
export const MemoryView: React.FC<MemoryViewProps> = ({ state, previous = null, look = {} }) => {
  if (!state) return null;
  const top = state.frames.length - 1;
  return (
    <div className="space-y-2.5">
      {look.graph && <GraphView look={look.graph} vars={state.frames[0].vars} />}
      {state.frames.map((frame, depth) => {
        const before = previous?.frames[depth]?.name === frame.name ? previous.frames[depth].vars : undefined;
        const vars = [...frame.vars].filter(([name]) => !look.hide?.includes(name));
        const marksOf = (list: string): Map<number, string[]> => {
          const marks = new Map<number, string[]>();
          for (const name of look.pointers?.[list] ?? []) {
            const at = Number(frame.vars.get(name) ?? state.frames[0].vars.get(name) ?? NaN);
            if (Number.isInteger(at)) marks.set(at, [...(marks.get(at) ?? []), name]);
          }
          return marks;
        };
        const drawn = vars.map(([name, value]) => {
          const pointed = Boolean(look.pointers?.[name]);
          const shape = look.bars?.includes(name) ? 'bars' : look.stacks?.includes(name) ? 'stack' : undefined;
          return {
            name,
            wide: isWide(value, pointed),
            node: (
              <div key={name} className="flex max-w-full items-start gap-2">
                <span className="shrink-0 pt-1.5 font-mono text-sm font-bold text-sky-700 dark:text-sky-300">{name}</span>
                <div className="min-w-0">
                  <Value
                    key={state.changed.has(varKey(depth, name)) ? valueText(value) : 'same'}
                    value={value}
                    before={before?.get(name)}
                    changed={state.changed.has(varKey(depth, name))}
                    marks={marksOf(name)}
                    split={pointed}
                    look={shape}
                  />
                </div>
              </div>
            ),
          };
        });
        const body = (
          <>
            {drawn.some((d) => !d.wide) && (
              <div className="flex flex-wrap gap-x-4 gap-y-2">{drawn.filter((d) => !d.wide).map((d) => d.node)}</div>
            )}
            {drawn.filter((d) => d.wide).map((d) => d.node)}
            {depth === top && state.returned !== undefined && (
              <div className="flex items-center gap-2 text-sm font-black text-emerald-700 dark:text-emerald-300">
                trả về <Cell text={valueText(state.returned)} />
              </div>
            )}
          </>
        );
        if (state.frames.length === 1 || depth === 0) {
          return (
            <div key={depth} className={`space-y-2 ${depth < top ? 'opacity-60' : ''}`}>
              {body}
            </div>
          );
        }
        // Khung chỉ có vài giá trị nhỏ thì nằm gọn trên một dòng, để thấy được nhiều khung khi hàm gọi chính nó
        const slim = !drawn.some((d) => d.wide);
        return (
          <div
            key={depth}
            className={`rounded-2xl border-2 px-3 py-2 ${slim ? 'flex flex-wrap items-center gap-x-4 gap-y-2' : 'space-y-2'} ${
              depth === top
                ? 'border-violet-400 bg-violet-50 dark:border-violet-500 dark:bg-violet-950/50'
                : 'border-slate-200 dark:border-slate-700 opacity-70'
            }`}
          >
            <div className="font-mono text-xs font-black text-violet-800 dark:text-violet-200">{frame.name}()</div>
            {body}
          </div>
        );
      })}
      {state.raised && (
        <div className="inline-flex rounded-xl border-2 border-rose-400 bg-rose-50 dark:bg-rose-950/60 px-3 py-1.5 font-mono text-sm font-bold text-rose-800 dark:text-rose-200">
          {state.raised}
        </div>
      )}
    </div>
  );
};
