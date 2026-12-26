import React from 'react';
import { valueText, type TraceValue } from '../../lib/trace.ts';

export interface GraphLook {
  /** Vị trí các đỉnh trên khung 100 × 60 */
  nodes: Record<string, readonly [number, number]>;
  edges: ReadonlyArray<readonly [string, string, number?]>;
  directed?: boolean;
  /** Tên biến giữ đỉnh đang xét */
  current?: string;
  /** Tên biến giữ các đỉnh đã thăm: danh sách, tập hợp hoặc từ điển */
  visited?: string;
  /** Tên biến giữ các đỉnh đang chờ */
  waiting?: string;
  /** Tên biến giữ con số ghi cạnh từng đỉnh, ví dụ khoảng cách */
  labels?: string;
}

/** Tên đỉnh bỏ dấu nháy. Phần tử dạng (khoảng cách, đỉnh) thì lấy đỉnh. */
function nodeName(value: TraceValue): string {
  if (typeof value === 'object' && 'tuple' in value) return nodeName(value.tuple[value.tuple.length - 1]);
  return valueText(value).replace(/['"]/g, '');
}

function nodesIn(value: TraceValue | undefined): Set<string> {
  if (value === undefined || typeof value === 'string') return new Set(value ? [nodeName(value)] : []);
  if ('dict' in value) return new Set(value.dict.map(([k]) => nodeName(k)));
  const items = 'list' in value ? value.list : 'set' in value ? value.set : 'deque' in value ? value.deque : [];
  return new Set(items.map(nodeName));
}

function labelsIn(value: TraceValue | undefined): Map<string, string> {
  if (value === undefined || typeof value === 'string') return new Map();
  if ('dict' in value) return new Map(value.dict.map(([k, v]) => [nodeName(k), valueText(v)]));
  if ('list' in value) return new Map(value.list.map((v, i) => [String(i), valueText(v)]));
  return new Map();
}

const TONES = {
  current: 'fill-amber-400 stroke-amber-600',
  visited: 'fill-emerald-400 stroke-emerald-600',
  waiting: 'fill-sky-300 stroke-sky-600',
  idle: 'fill-white stroke-slate-400 dark:fill-slate-700 dark:stroke-slate-500',
};

const Legend: React.FC<{ tone: string; children: React.ReactNode }> = ({ tone, children }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className={`h-3 w-3 rounded-full ${tone}`} />
    {children}
  </span>
);

export const GraphView: React.FC<{ look: GraphLook; vars: ReadonlyMap<string, TraceValue> }> = ({ look, vars }) => {
  const read = (name: string | undefined) => (name ? vars.get(name) : undefined);
  const current = nodesIn(read(look.current));
  const visited = nodesIn(read(look.visited));
  const waiting = nodesIn(read(look.waiting));
  const labels = labelsIn(read(look.labels));
  const toneOf = (id: string) =>
    current.has(id) ? 'current' : waiting.has(id) ? 'waiting' : visited.has(id) ? 'visited' : 'idle';

  // Có ghi số cạnh đỉnh thì chừa thêm chỗ ở trên và dưới khung
  return (
    <figure className="space-y-1.5">
      <svg viewBox={look.labels ? '0 -4 100 68' : '0 0 100 60'} className="w-full max-h-56" role="img" aria-label="Sơ đồ các đỉnh và cạnh">
        <defs>
          <marker id="trace-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" className="fill-slate-500" />
          </marker>
        </defs>
        {look.edges.map(([a, b, weight]) => {
          const [x1, y1] = look.nodes[a];
          const [x2, y2] = look.nodes[b];
          const length = Math.hypot(x2 - x1, y2 - y1) || 1;
          const [dx, dy] = [((x2 - x1) / length) * 6.4, ((y2 - y1) / length) * 6.4];
          return (
            <g key={`${a}-${b}`}>
              <line
                x1={x1 + dx}
                y1={y1 + dy}
                x2={x2 - dx}
                y2={y2 - dy}
                strokeWidth={0.9}
                className="stroke-slate-400 dark:stroke-slate-500"
                markerEnd={look.directed ? 'url(#trace-arrow)' : undefined}
              />
              {weight !== undefined && (
                <text
                  x={(x1 + x2) / 2 - dy * 0.5}
                  y={(y1 + y2) / 2 + dx * 0.5 + 1.6}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-200 text-[4.6px] font-extrabold"
                >
                  {weight}
                </text>
              )}
            </g>
          );
        })}
        {Object.entries(look.nodes).map(([id, [x, y]]) => {
          const tone = toneOf(id);
          return (
            <g key={id}>
              <circle cx={x} cy={y} r={5.6} strokeWidth={1} className={`transition-colors duration-200 ${TONES[tone]}`} />
              <text
                x={x}
                y={y + 1.8}
                textAnchor="middle"
                className={`text-[5px] font-black ${tone === 'idle' ? 'fill-slate-800 dark:fill-slate-100' : 'fill-slate-900'}`}
              >
                {id}
              </text>
              {labels.has(id) && (
                // Đỉnh ở nửa dưới thì ghi số bên dưới để không đè lên cạnh đi lên
                <text
                  x={x}
                  y={y > 40 ? y + 10.8 : y - 7.4}
                  textAnchor="middle"
                  className="fill-violet-700 dark:fill-violet-300 text-[4.6px] font-black"
                >
                  {labels.get(id)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-2xs font-bold text-slate-600 dark:text-slate-300">
        {look.current && <Legend tone="bg-amber-400">đang xét</Legend>}
        {look.waiting && <Legend tone="bg-sky-400">đang chờ</Legend>}
        {look.visited && <Legend tone="bg-emerald-400">đã thăm</Legend>}
      </figcaption>
    </figure>
  );
};
