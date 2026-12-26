import React from 'react';
import { comparableLines, type OutputDiff } from '../../lib/engine/outputDiff.ts';

/** Kết quả dài thì chỉ hiện vài dòng quanh chỗ khác nhau */
const LINES_AROUND = 5;

const Column: React.FC<{ title: string; lines: string[]; from: number; diff: OutputDiff; tone: string }> = ({
  title,
  lines,
  from,
  diff,
  tone,
}) => {
  const shown = lines.slice(from - 1, diff.line + LINES_AROUND);
  const hiddenAfter = lines.length - (from - 1) - shown.length;
  return (
    <div className="min-w-0">
      <div className="font-bold">{title}</div>
      <div className="mt-1 max-h-60 overflow-auto rounded-xl bg-[#0F172A] py-2 font-mono text-xs leading-6 text-slate-100">
        {from > 1 && <div className="px-3 text-slate-400">({from - 1} dòng đầu giống nhau)</div>}
        {shown.map((text, i) => {
          const isDiff = from + i === diff.line;
          return (
            <div key={i} className={`flex w-max min-w-full px-3 ${isDiff ? tone : ''}`}>
              <span className="w-8 shrink-0 select-none text-slate-400">{from + i}</span>
              {/* Dấu cách ở dòng sai được hiện thành chấm, vì mắt thường khó thấy thừa hay thiếu */}
              <pre className="whitespace-pre">{isDiff ? text.replace(/ /g, '·') || '(dòng trống)' : text || ' '}</pre>
            </div>
          );
        })}
        {diff.line > lines.length && <div className={`px-3 ${tone}`}>(không có dòng {diff.line})</div>}
        {hiddenAfter > 0 && <div className="px-3 text-slate-400">(còn {hiddenAfter} dòng nữa)</div>}
      </div>
    </div>
  );
};

/** Hai kết quả đặt cạnh nhau, dòng khác nhau đầu tiên được tô màu */
export const OutputCompare: React.FC<{ expected: string; actual: string; diff: OutputDiff; actualTitle: string }> = ({
  expected,
  actual,
  diff,
  actualTitle,
}) => {
  const from = Math.max(1, diff.line - LINES_AROUND);
  return (
    <div className="space-y-2">
      <p className="font-bold">{diff.note}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Column title="Mong đợi:" lines={comparableLines(expected)} from={from} diff={diff} tone="bg-emerald-500/25 text-emerald-200" />
        <Column title={actualTitle} lines={comparableLines(actual)} from={from} diff={diff} tone="bg-rose-500/30 text-rose-100" />
      </div>
    </div>
  );
};
