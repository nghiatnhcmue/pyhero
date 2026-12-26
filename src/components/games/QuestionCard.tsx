import React from 'react';
import type { GameQuestion } from '../../lib/games/questions.ts';
import { TOKEN_CLASSES, tokenizePython } from '../../lib/editor/pythonHighlight.ts';
import { CodeOptionText, SpaceLegend } from '../lesson/ExerciseViews.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

/** Đề và đoạn code. Trả lời xong thì chỗ trống được điền đáp án; fill là phương án đang chọn khi chưa chấm. */
export const QuestionBody: React.FC<{ question: GameQuestion; revealed?: boolean; fill?: string }> = ({
  question,
  revealed = false,
  fill,
}) => (
  <div className="space-y-3.5">
    <p className="text-base sm:text-lg font-extrabold leading-relaxed whitespace-pre-line">{question.prompt}</p>
    {question.code && (
      <MacCodeWindow
        code={question.code}
        blankValues={revealed ? [question.options[question.correctIndex]] : fill === undefined ? [] : [fill]}
        highlightedLine={question.bugLine}
      />
    )}
  </div>
);

/** Đề thu gọn cho nửa màn hình điện thoại */
export const CompactQuestion: React.FC<{ question: GameQuestion; revealed: boolean }> = ({ question, revealed }) => {
  const blank = revealed ? question.options[question.correctIndex] : '____';
  return (
    <div className="space-y-2">
      <p className="text-[0.8125rem] font-extrabold leading-snug">{question.prompt}</p>
      {question.code && (
        <pre className="overflow-x-auto rounded-xl bg-[#0F172A] px-3 py-2 font-mono text-xs leading-5 text-slate-100">
          {tokenizePython(question.code.replace(/\{\{\d+\}\}/g, blank)).map((line, i) => (
            <div key={i} className={question.bugLine === i + 1 ? 'bg-rose-500/25 -mx-3 px-3' : ''}>
              {line.length === 0 ? ' ' : line.map((t, k) => (
                <span key={k} className={TOKEN_CLASSES[t.kind]}>
                  {t.text}
                </span>
              ))}
            </div>
          ))}
        </pre>
      )}
    </div>
  );
};

interface AnswerGridProps {
  options: string[];
  mono: boolean;
  picked: number | null;
  /** Vị trí đáp án đúng, chỉ truyền khi đã trả lời xong */
  correct?: number | null;
  hidden?: readonly number[];
  /** Phương án Bibi gợi ý */
  hinted?: number | null;
  /** Phương án đang chọn khi chưa chấm (thi thử) */
  chosen?: number | null;
  locked?: boolean;
  /** Chữ trên phím của từng phương án */
  keys?: readonly string[];
  dense?: boolean;
  onPick: (index: number) => void;
}

const TONE = {
  idle: 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 shadow-[0_4px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:shadow-[0_4px_0_#090F1A]',
  chosen:
    'bg-sky-50 border-sky-500 text-sky-900 shadow-[0_4px_0_#0284C7] dark:bg-sky-950/60 dark:border-sky-400 dark:text-sky-100 dark:shadow-[0_4px_0_#0369A1]',
  hinted:
    'bg-amber-50 border-amber-400 text-amber-900 shadow-[0_4px_0_#D97706] dark:bg-amber-950/50 dark:border-amber-500 dark:text-amber-100 dark:shadow-[0_4px_0_#78350F]',
  correct:
    'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-[0_4px_0_#059669] dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100 dark:shadow-[0_4px_0_#065F46]',
  wrong:
    'bg-rose-50 border-rose-500 text-rose-900 shadow-[0_4px_0_#E11D48] dark:bg-rose-950/60 dark:border-rose-500 dark:text-rose-100 dark:shadow-[0_4px_0_#881337]',
};

const KEY_TONE = {
  idle: 'bg-slate-50 border-slate-300 text-slate-500 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300',
  chosen: 'bg-sky-700 border-sky-800 text-white',
  hinted: 'bg-amber-400 border-amber-500 text-amber-950',
  correct: 'bg-emerald-700 border-emerald-800 text-white',
  wrong: 'bg-rose-600 border-rose-700 text-white',
};

/** Bốn phương án của câu hỏi trong trò chơi */
export const AnswerGrid: React.FC<AnswerGridProps> = ({
  options,
  mono,
  picked,
  correct = null,
  hidden = [],
  hinted = null,
  chosen = null,
  locked = false,
  keys,
  dense = false,
  onPick,
}) => (
  <div className="space-y-2.5">
    {mono && <SpaceLegend options={options} />}
    <div className={`grid ${dense ? 'grid-cols-2 gap-2 sm:gap-2.5' : 'grid-cols-1 sm:grid-cols-2 gap-3.5'}`}>
      {options.map((option, i) => {
        const tone =
          correct === i
            ? 'correct'
            : picked === i
              ? 'wrong'
              : chosen === i
                ? 'chosen'
                : correct === null && hinted === i
                  ? 'hinted'
                  : 'idle';
        const gone = hidden.includes(i);
        const faded = gone || (correct !== null && correct !== i && picked !== i);
        return (
          <button
            key={i}
            type="button"
            disabled={locked || gone}
            onClick={() => onPick(i)}
            className={`flex items-start rounded-2xl border-2 text-left font-bold transition-all duration-100 ${
              dense ? 'gap-2 px-2.5 py-2 text-xs sm:gap-3 sm:px-3 sm:py-2.5 sm:text-[0.8125rem]' : 'gap-3 px-3.5 py-3 text-sm'
            } ${mono ? 'font-mono' : ''} ${TONE[tone]} ${faded ? 'opacity-40' : ''} ${
              locked || gone ? 'cursor-default' : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px]'
            }`}
          >
            <span
              className={`h-7 w-7 shrink-0 rounded-xl border-2 flex items-center justify-center font-sans text-xs font-black ${KEY_TONE[tone]}`}
            >
              {keys?.[i] ?? i + 1}
            </span>
            {mono ? (
              <CodeOptionText text={option} />
            ) : (
              <span className="min-w-0 break-words leading-6 pt-0.5">{option}</span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);
