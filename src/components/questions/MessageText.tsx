import React from 'react';
import { splitMessage } from '../../lib/questions.ts';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

/** Chữ nằm giữa hai dấu ` là tên lệnh, tên biến */
const Line: React.FC<{ text: string }> = ({ text }) =>
  text.split(/`([^`\n]+)`/).map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="rounded-md bg-slate-200/80 dark:bg-slate-700/80 px-1 py-0.5 font-mono text-[0.92em]">
        {part}
      </code>
    ) : (
      part
    ),
  );

/** Nội dung một tin nhắn: chữ giữ nguyên chỗ xuống dòng, code có khung riêng */
export const MessageText: React.FC<{ text: string }> = ({ text }) => (
  <div className="space-y-2.5">
    {splitMessage(text).map((part, i) =>
      part.code ? (
        <MacCodeWindow key={i} code={part.text} filename="code.py" />
      ) : (
        <p key={i} className="whitespace-pre-wrap break-words text-sm font-semibold leading-relaxed">
          <Line text={part.text} />
        </p>
      ),
    )}
  </div>
);
