import React, { useEffect, useRef, useState } from 'react';
import { formatCount, niceTicks, spreadLabels } from '../../lib/lab/chart.ts';

const HEIGHT = 280;
const TOP = 14;
const BOTTOM = 40;
/** Rộng từ chừng này thì có chỗ ghi tên ngay cuối mỗi đường */
const LABELS_FROM = 520;

/** Tối đa ba đường. Bộ màu đã thử với người mù màu, trên cả nền sáng và nền tối. */
const COLORS = [
  { stroke: 'stroke-[#257de0] dark:stroke-[#338ced]', fill: 'fill-[#257de0] dark:fill-[#338ced]', swatch: 'bg-[#257de0] dark:bg-[#338ced]' },
  { stroke: 'stroke-[#f47230] dark:stroke-[#e76624]', fill: 'fill-[#f47230] dark:fill-[#e76624]', swatch: 'bg-[#f47230] dark:bg-[#e76624]' },
  { stroke: 'stroke-[#00b894] dark:stroke-[#00a888]', fill: 'fill-[#00b894] dark:fill-[#00a888]', swatch: 'bg-[#00b894] dark:bg-[#00a888]' },
];

interface RaceChartProps {
  names: string[];
  /** Mỗi hàng: n, rồi số đếm của từng bên */
  rows: number[][];
  measure: string;
  /** Trục ngang là gì */
  size: string;
}

/** Biểu đồ đường: số việc phải làm khi n lớn dần. Rê chuột, chạm hoặc kéo thanh trượt để đọc từng điểm. */
export const RaceChart: React.FC<RaceChartProps> = ({ names, rows, measure, size }) => {
  const box = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState(rows.length - 1);
  const at = Math.min(picked, rows.length - 1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const maxN = rows[rows.length - 1][0];
  const maxCount = Math.max(...rows.flatMap((r) => r.slice(1)));
  const yTicks = niceTicks(maxCount, 4);
  const xTicks = niceTicks(maxN, width < LABELS_FROM ? 4 : 6);
  const left = 14 + 7.5 * formatCount(yTicks[yTicks.length - 1]).length;
  const labelled = width >= LABELS_FROM;
  // Chừa đủ chỗ cho tên ở cuối đường, hoặc cho nửa con số cuối trên trục ngang
  const right = labelled ? 24 + 7.4 * Math.max(...names.map((n) => n.length)) : 6 + 4 * formatCount(maxN).length;
  const x = (n: number) => left + ((width - left - right) * n) / maxN;
  const y = (count: number) => HEIGHT - BOTTOM - ((HEIGHT - BOTTOM - TOP) * count) / (maxCount || 1);
  const ends = spreadLabels(names.map((_, i) => y(rows[rows.length - 1][i + 1])), 17, HEIGHT - BOTTOM);

  const pickNearest = (e: React.PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const gaps = rows.map((r) => Math.abs(x(r[0]) - px));
    setPicked(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <figure className="space-y-3">
      <figcaption className="space-y-2">
        <span className="block text-sm font-black">
          {measure} <span className="font-bold text-slate-600 dark:text-slate-300">khi n = {formatCount(rows[at][0])}</span>
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          {names.map((name, i) => (
            <span key={name} className="inline-flex items-center gap-2 font-bold">
              <span className={`h-1 w-5 rounded-full ${COLORS[i].swatch}`} />
              {name}
              <span className="font-black tabular-nums">{formatCount(rows[at][i + 1])}</span>
            </span>
          ))}
        </span>
      </figcaption>

      <div ref={box} className="w-full" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`Biểu đồ ${measure.toLowerCase()} theo ${size}. Số liệu đầy đủ ở bảng bên dưới.`}
            onPointerMove={pickNearest}
            onPointerDown={pickNearest}
            className="block touch-pan-y select-none text-xs font-bold"
          >
            {yTicks.map((t) => (
              <g key={t}>
                <line x1={left} x2={width - right} y1={y(t)} y2={y(t)} className={t === 0 ? 'stroke-slate-400 dark:stroke-slate-500' : 'stroke-slate-200 dark:stroke-slate-700/70'} />
                <text x={left - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-600 dark:fill-slate-300 tabular-nums">
                  {formatCount(t)}
                </text>
              </g>
            ))}
            {xTicks.map((t) => (
              <text key={t} x={x(t)} y={HEIGHT - BOTTOM + 17} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 tabular-nums">
                {formatCount(t)}
              </text>
            ))}
            <text x={left + (width - left - right) / 2} y={HEIGHT - 4} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300">
              n: {size}
            </text>
            <line x1={x(rows[at][0])} x2={x(rows[at][0])} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-slate-400 dark:stroke-slate-500" strokeDasharray="4 4" />
            {names.map((name, i) => (
              <g key={name}>
                <polyline
                  points={rows.map((r) => `${x(r[0])},${y(r[i + 1])}`).join(' ')}
                  fill="none"
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className={COLORS[i].stroke}
                />
                <circle cx={x(rows[at][0])} cy={y(rows[at][i + 1])} r={5} strokeWidth={2} className={`${COLORS[i].fill} stroke-white dark:stroke-[#131F2E]`} />
                {labelled && (
                  <text x={width - right + 10} y={ends[i] + 4} className="fill-slate-800 dark:fill-slate-100">
                    {name}
                  </text>
                )}
              </g>
            ))}
          </svg>
        )}
      </div>

      <label className="flex items-center gap-3 text-xs font-bold text-slate-600 dark:text-slate-300">
        Chọn n
        <input
          type="range"
          min={0}
          max={rows.length - 1}
          value={at}
          onChange={(e) => setPicked(Number(e.target.value))}
          aria-valuetext={`n = ${rows[at][0]}: ${names.map((name, i) => `${name} ${rows[at][i + 1]}`).join(', ')}`}
          className="min-w-0 flex-1 accent-sky-600"
        />
      </label>

      <details>
        <summary className="w-fit cursor-pointer text-sm font-bold underline underline-offset-4">Xem dạng bảng</summary>
        <div className="mt-2 max-h-72 overflow-auto">
          <table className="text-sm tabular-nums">
            <thead className="sticky top-0 bg-white dark:bg-[#131F2E]">
              <tr>
                <th className="py-1.5 pr-6 text-right font-black">n</th>
                {names.map((name) => (
                  <th key={name} className="py-1.5 pr-6 text-right font-black">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-t border-slate-200 dark:border-slate-700">
                  {r.map((v, i) => (
                    <td key={i} className={`py-1 pr-6 text-right ${i === 0 ? 'font-black' : 'font-semibold'}`}>
                      {formatCount(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};
