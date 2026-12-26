import React from 'react';
import type { WordEntry } from '../../data/reference/types.ts';
import { PANEL } from '../games/GameFrame.tsx';
import { ReadAloudButton } from '../ui/ReadAloudButton.tsx';

const CODE = 'rounded-xl bg-slate-100 dark:bg-[#0E1726] px-3 py-2 font-mono text-xs sm:text-sm font-semibold whitespace-pre-wrap break-words';

/** Chỗ gặp từ này: code gây lỗi rồi tới dòng báo lỗi, một câu trong đề bài, hoặc một đoạn code */
const Seen: React.FC<{ entry: WordEntry }> = ({ entry }) => {
  if (entry.group === 'command' || entry.group === 'data') return <pre className={CODE}>{entry.seen}</pre>;
  return (
    <div className="space-y-2">
      {entry.code && <pre className={CODE}>{entry.code}</pre>}
      {entry.group === 'error' ? (
        <p className="font-mono text-xs font-bold break-words text-rose-700 dark:text-rose-300">{entry.seen}</p>
      ) : (
        <p lang="en" className="text-sm font-semibold italic text-slate-700 dark:text-slate-200">
          {entry.seen}
        </p>
      )}
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Nghĩa là: {entry.say}</p>
    </div>
  );
};

/** Một từ tiếng Anh: cách đọc, nghĩa, chỗ hay gặp */
export const WordCard: React.FC<{ entry: WordEntry; marked: boolean }> = ({ entry, marked }) => (
  <li id={`muc-${entry.id}`} className={`scroll-mt-20 p-4 space-y-2 ${PANEL} ${marked ? 'ring-2 ring-sky-500' : ''}`}>
    <div className="flex items-start justify-between gap-3">
      <h3 className="min-w-0 break-words">
        <span lang="en" className="text-lg font-black">
          {entry.word}
        </span>
        {entry.short && <code className="ml-2 text-sm font-bold text-slate-600 dark:text-slate-300">{entry.short}</code>}
        {/* Nunito không có đủ ký hiệu phiên âm */}
        <span className="ml-2 inline-block font-[system-ui,sans-serif] text-sm text-slate-600 dark:text-slate-300">/{entry.ipa}/</span>
      </h3>
      <ReadAloudButton
        text={entry.group === 'judge' ? `${entry.word}. ${entry.seen}` : entry.word}
        lang="en"
        label={`Nghe đọc ${entry.word}`}
        iconOnly
      />
    </div>
    <p className="text-sm font-extrabold">{entry.meaning}</p>
    <Seen entry={entry} />
    {entry.note && <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{entry.note}</p>}
  </li>
);
