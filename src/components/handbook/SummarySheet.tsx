import React from 'react';
import { createPortal } from 'react-dom';

export interface SummaryItem {
  title: string;
  note: string;
  code: string;
  output: string;
  tip?: string;
}

/** Tờ tóm tắt để in ra giấy. Trên màn hình thì ẩn, chỉ hiện khi in (xem .print-sheet trong index.css). */
export const SummarySheet: React.FC<{ title: string; items: SummaryItem[] }> = ({ title, items }) =>
  createPortal(
    <article className="print-sheet bg-white text-2xs leading-snug text-black">
      <header className="mb-3 flex items-end justify-between border-b border-black pb-1.5">
        <h1 className="text-lg font-black">{title}</h1>
        <span>PyHero</span>
      </header>
      <div className="columns-2 gap-6">
        {items.map((item) => (
          <section key={item.title} className="mb-3 break-inside-avoid">
            <h2 className="text-xs font-black">{item.title}</h2>
            <p>{item.note}</p>
            <pre className="mt-1 border border-slate-400 p-1.5 font-mono text-[0.625rem] whitespace-pre-wrap">{item.code}</pre>
            <pre className="border border-t-0 border-slate-400 p-1.5 font-mono text-[0.625rem] font-bold whitespace-pre-wrap">{item.output}</pre>
            {item.tip && <p className="mt-0.5 italic">{item.tip}</p>}
          </section>
        ))}
      </div>
    </article>,
    document.body,
  );
