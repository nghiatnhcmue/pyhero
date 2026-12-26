import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { formatDateTime } from '../../lib/dates.ts';
import { playgroundLink } from '../../lib/playground/shareLink.ts';
import type { Question, QuestionStatus } from '../../lib/questions.ts';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import { MessageText } from './MessageText.tsx';

const STATUS: Record<QuestionStatus, { label: string; tone: string }> = {
  waiting: { label: 'Chờ trả lời', tone: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  answered: { label: 'Đã trả lời', tone: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200' },
  done: { label: 'Đã xong', tone: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' },
};

export const QuestionStatusChip: React.FC<{ question: Question; forStudent?: boolean }> = ({ question, forStudent }) => {
  const fresh = forStudent && question.status === 'answered' && !question.seen;
  const { label, tone } = STATUS[question.status];
  return (
    <span className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-black ${fresh ? 'bg-rose-600 text-white' : tone}`}>
      {fresh ? 'Có trả lời mới' : label}
    </span>
  );
};

interface QuestionThreadProps {
  question: Question;
  /** Cách gọi hai bên theo người đang đọc */
  names: Record<'student' | 'teacher', string>;
  /** Gập code gửi kèm lại để thấy ngay câu trả lời */
  foldCode?: boolean;
}

const SentCode: React.FC<{ code: string }> = ({ code }) => (
  <div className="space-y-2">
    <MacCodeWindow code={code} filename="code_gui_kem.py" />
    <Link to={playgroundLink(code)} target="_blank" className={STEP_LINK}>
      <Play className="h-4 w-4" /> Chạy thử code này
    </Link>
  </div>
);

/** Code kèm theo và toàn bộ tin nhắn của một câu hỏi */
export const QuestionThread: React.FC<QuestionThreadProps> = ({ question, names, foldCode = false }) => (
  <div className="space-y-3">
    {question.code &&
      (foldCode ? (
        <details className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 px-3.5 py-3">
          <summary className="cursor-pointer text-sm font-black">Code đã gửi kèm</summary>
          <div className="mt-3">
            <SentCode code={question.code} />
          </div>
        </details>
      ) : (
        <SentCode code={question.code} />
      ))}
    <ol className="space-y-2.5">
      {question.messages.map((message, i) => (
        <li
          key={i}
          className={`rounded-2xl border-2 p-3.5 space-y-1.5 ${
            message.from === 'teacher'
              ? 'border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40'
              : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#0E1726]'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-sm font-black">{names[message.from]}</span>
            <time dateTime={message.at} className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {formatDateTime(message.at)}
            </time>
          </div>
          <MessageText text={message.text} />
        </li>
      ))}
    </ol>
  </div>
);
