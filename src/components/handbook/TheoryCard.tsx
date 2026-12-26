import React from 'react';
import { Lightbulb } from 'lucide-react';
import type { HandbookCard } from '../../types/curriculum.ts';
import { ReadAloudButton } from '../ui/ReadAloudButton.tsx';
import { RunnableCode } from './RunnableCode.tsx';

export const TipBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800/70 px-3.5 py-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
    <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
    <span>{children}</span>
  </div>
);

/** Phần thân của thẻ lý thuyết: giải thích, nghe đọc, ví dụ chạy và sửa được ngay, mẹo nhớ */
export const TheoryContent: React.FC<{ card: HandbookCard; children?: React.ReactNode }> = ({ card, children }) => (
  <div className="space-y-3">
    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">{card.explanation}</p>
    <ReadAloudButton text={`${card.explanation} Mẹo nhớ. ${card.tip}`} label="Nghe đọc" />
    <RunnableCode title={card.title} code={card.code} filename={card.codeFilename} expected={card.expectedOutput}>
      {children}
    </RunnableCode>
    <TipBox>{card.tip}</TipBox>
  </div>
);

/** Một thẻ lý thuyết */
export const TheoryCard: React.FC<{ card: HandbookCard; badgeClass: string }> = ({ card, badgeClass }) => (
  <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 space-y-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
    <div className="flex items-start justify-between gap-2 flex-wrap">
      <h3 className="text-base font-black text-slate-900 dark:text-white">{card.title}</h3>
      <span className={`rounded-xl px-2.5 py-1 text-2xs font-black uppercase tracking-wider ${badgeClass}`}>{card.badge}</span>
    </div>
    <TheoryContent card={card} />
  </div>
);
