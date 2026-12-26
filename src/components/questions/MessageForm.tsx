import React, { useRef, useState } from 'react';
import { Code2, Send } from 'lucide-react';
import { QUESTION_LIMITS, withCodeBlock } from '../../lib/questions.ts';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

interface MessageFormProps {
  label: string;
  placeholder: string;
  sendLabel: string;
  /** Bấm Chèn code thì đưa sẵn đoạn này vào để sửa */
  code?: string;
  /** Câu mở đầu có sẵn, bấm là điền vào */
  starters?: readonly string[];
  autoFocus?: boolean;
  /** Gửi đi, báo lỗi bằng cách ném ra: chữ đã gõ được giữ lại */
  onSend: (text: string) => Promise<void>;
  /** Nằm giữa ô gõ và nút gửi */
  children?: React.ReactNode;
  /** Nút phụ bên cạnh nút gửi */
  extra?: React.ReactNode;
}

/** Ô gõ câu hỏi hoặc câu trả lời, dùng cho cả học sinh lẫn thầy cô */
export const MessageForm: React.FC<MessageFormProps> = ({
  label,
  placeholder,
  sendLabel,
  code = '',
  starters = [],
  autoFocus,
  onSend,
  children,
  extra,
}) => {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLTextAreaElement | null>(null);

  const change = (next: string, cursor = next.length) => {
    setText(next);
    // Chờ React vẽ chữ mới rồi mới đặt được con trỏ
    window.setTimeout(() => {
      box.current?.focus();
      box.current?.setSelectionRange(cursor, cursor);
    });
  };

  const insertCode = () => {
    const next = withCodeBlock(text, text.includes(code.trim()) ? '' : code);
    if (next.text.length <= QUESTION_LIMITS.text) change(next.text, next.cursor);
    else setError('Đoạn code này dài quá nên không chèn cả bài được. Bạn chép riêng phần cần nói tới nhé.');
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setError('');
    try {
      await onSend(text);
      setText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa gửi được, bạn thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={send} className="space-y-3">
      {starters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {starters.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => change(`${text.trim() ? `${text.trimEnd()} ` : ''}${starter} `)}
              className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3 py-1.5 text-xs font-bold cursor-pointer hover:border-sky-400"
            >
              {starter}
            </button>
          ))}
        </div>
      )}
      <label className="block space-y-1.5">
        <span className="text-sm font-black">{label}</span>
        <textarea
          ref={box}
          data-autofocus={autoFocus || undefined}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError('');
          }}
          rows={4}
          maxLength={QUESTION_LIMITS.text}
          placeholder={placeholder}
          className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-2 text-sm font-semibold leading-relaxed focus:outline-none focus:border-sky-400"
        />
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <DuoButton type="submit" variant="green" size="sm" disabled={busy || !text.trim()}>
          <Send className="h-4 w-4" /> {busy ? 'Đang gửi...' : sendLabel}
        </DuoButton>
        {extra}
        <button type="button" onClick={insertCode} className={STEP_LINK}>
          <Code2 className="h-4 w-4" /> Chèn code
        </button>
      </div>
    </form>
  );
};
