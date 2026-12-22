import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import { copyText } from '../../lib/clipboard.ts';
import {
  applyTextEdit,
  backspaceIndent,
  dedent,
  indent,
  insertText,
  newLine,
  toggleComment,
  type TextEdit,
} from '../../lib/editor/editorCommands.ts';
import { TOKEN_CLASSES, formatPythonLight, tokenizePython } from '../../lib/editor/pythonHighlight.ts';

interface CodeEditorBoxProps {
  value: string;
  onChange: (next: string) => void;
  filename?: string;
  minHeightClass?: string;
  maxHeightClass?: string;
  placeholder?: string;
  /** Dòng đang thực thi trong Visual Debugger (1-based) */
  highlightLine?: number | null;
  /** Dòng gặp lỗi (1-based) */
  errorLine?: number | null;
  /** Phím tắt Ctrl+Enter / Cmd+Enter */
  onRunShortcut?: () => void;
  /** Hiển thị nút Sao chép & Chuẩn hóa trên thanh tiêu đề */
  showActions?: boolean;
  /** Truyền ref ngoài để jump/focus vào dòng cụ thể */
  editorRef?: React.MutableRefObject<HTMLTextAreaElement | null>;
}

const TAB_TOKEN = '    ';

const QUICK_TOKENS = [
  { label: 'Tab ⇥', insert: TAB_TOKEN },
  { label: ':', insert: ':' },
  { label: '(', insert: '(' },
  { label: ')', insert: ')' },
  { label: '"', insert: '"' },
  { label: "'", insert: "'" },
  { label: '=', insert: ' = ' },
  { label: '==', insert: ' == ' },
  { label: '!=', insert: ' != ' },
  { label: '//', insert: ' // ' },
  { label: '%', insert: ' % ' },
  { label: '[', insert: '[' },
  { label: ']', insert: ']' },
  { label: '->', insert: ' -> ' },
  { label: '#', insert: '# ' },
];

export const CodeEditorBox: React.FC<CodeEditorBoxProps> = ({
  value,
  onChange,
  filename = 'solution.py',
  minHeightClass = 'min-h-[210px]',
  maxHeightClass = '',
  placeholder = '# Viết code Python của bạn tại đây...',
  highlightLine = null,
  errorLine = null,
  onRunShortcut,
  showActions = false,
  editorRef,
}) => {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const setTextareaRef = (el: HTMLTextAreaElement | null) => {
    internalRef.current = el;
    if (editorRef) editorRef.current = el;
  };

  const tokenLines = useMemo(() => tokenizePython(value), [value]);
  const lineCount = Math.max(1, tokenLines.length);

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = el.scrollTop;
      preRef.current.scrollLeft = el.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = el.scrollTop;
    }
  };

  /**
   * Sửa qua lệnh soạn thảo của trình duyệt để Ctrl+Z hoàn tác được.
   * Gán thẳng nội dung mới sẽ xóa sạch lịch sử hoàn tác, nên chỉ dùng khi trình duyệt không hỗ trợ.
   */
  const applyEdit = (edit: TextEdit | null) => {
    if (!edit) return;
    const el = internalRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(edit.from, edit.to);
    const done = edit.insert
      ? document.execCommand('insertText', false, edit.insert)
      : document.execCommand('delete');
    if (done) {
      el.setSelectionRange(edit.selStart, edit.selEnd);
      return;
    }
    onChange(applyTextEdit(el.value, edit));
    window.requestAnimationFrame(() => el.setSelectionRange(edit.selStart, edit.selEnd));
  };

  const insertToken = (token: string) => {
    const el = internalRef.current;
    if (!el) return;
    const { value: text, selectionStart: start, selectionEnd: end } = el;
    applyEdit(token === TAB_TOKEN ? indent(text, start, end) : insertText(start, end, token));
  };

  const formatAll = () => {
    const el = internalRef.current;
    if (!el) return;
    const next = formatPythonLight(el.value);
    if (next === el.value) return;
    const pos = Math.min(el.selectionStart, next.length);
    applyEdit({ from: 0, to: el.value.length, insert: next, selStart: pos, selEnd: pos });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Đang gõ dở một chữ có dấu bằng bộ gõ: để trình duyệt tự xử lí
    if (e.nativeEvent.isComposing) return;
    // Lấy chữ ngay trong khung: khung tự đổi xuống dòng kiểu Windows, nên vị trí con trỏ chỉ khớp với bản này
    const { value: text, selectionStart: start, selectionEnd: end } = e.currentTarget;
    const withCtrl = e.ctrlKey || e.metaKey;

    if (withCtrl && e.key === 'Enter' && onRunShortcut) {
      e.preventDefault();
      onRunShortcut();
      return;
    }

    if (withCtrl && e.key === '/') {
      e.preventDefault();
      applyEdit(toggleComment(text, start, end));
      return;
    }

    if (e.key === 'Tab' && !withCtrl && !e.altKey) {
      e.preventDefault();
      applyEdit(e.shiftKey ? dedent(text, start, end) : indent(text, start, end));
      return;
    }

    if (e.key === 'Backspace' && !withCtrl && !e.altKey) {
      const edit = backspaceIndent(text, start, end);
      if (edit) {
        e.preventDefault();
        applyEdit(edit);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      applyEdit(newLine(text, start, end));
    }
  };

  const handleCopy = async () => {
    setCopyState((await copyText(value)) ? 'copied' : 'failed');
    window.setTimeout(() => setCopyState('idle'), 1600);
  };

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-700 bg-[#0F172A] shadow-lg flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shrink-0" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shrink-0" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="ml-2 font-mono text-xs text-slate-300 truncate">{filename}</span>
        </div>

        <div className="flex items-center gap-2">
          {showActions && (
            <>
              <button
                type="button"
                onClick={formatAll}
                title="Chuẩn hóa khoảng trắng"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[10px] font-black text-slate-200 cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-amber-300" /> Format
              </button>
              <button
                type="button"
                onClick={() => void handleCopy()}
                title="Sao chép code"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2 py-1 text-[10px] font-black text-slate-200 cursor-pointer"
              >
                {copyState === 'copied' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : copyState === 'failed' ? (
                  <X className="h-3 w-3 text-rose-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copyState === 'copied' ? 'Đã chép' : copyState === 'failed' ? 'Không chép được' : 'Copy'}
              </button>
            </>
          )}
          <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
            {onRunShortcut ? 'Ctrl+Enter: Chạy • Ctrl+/: Chú thích' : 'Python 3 • Tab = 4 cách'}
          </span>
        </div>
      </div>

      {/* Thanh gõ nhanh ký tự */}
      <div className="flex items-center gap-1.5 overflow-x-auto px-3 py-1.5 bg-slate-900/70 border-b border-slate-800">
        {QUICK_TOKENS.map((tok) => (
          <button
            key={tok.label}
            type="button"
            // Giữ con trỏ trong khung code khi bấm nút
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertToken(tok.insert)}
            className="shrink-0 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-200 active:scale-95 cursor-pointer"
          >
            {tok.label}
          </button>
        ))}
      </div>

      <div className={`relative flex ${minHeightClass} ${maxHeightClass} flex-1 overflow-hidden`}>
        {/* Cột số dòng */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none overflow-hidden bg-slate-900/60 py-3 px-2 text-right font-mono text-xs leading-6 text-slate-500 border-r border-slate-800 min-w-[2.6rem]"
        >
          {Array.from({ length: lineCount }, (_, idx) => {
            const lineNo = idx + 1;
            const isErr = errorLine === lineNo;
            const isActive = highlightLine === lineNo;
            return (
              <div
                key={idx}
                className={`px-1 rounded-sm ${
                  isErr
                    ? 'bg-rose-500/25 text-rose-300 font-black'
                    : isActive
                      ? 'bg-amber-400/25 text-amber-200 font-black'
                      : ''
                }`}
              >
                {lineNo}
              </div>
            );
          })}
        </div>

        {/* Vùng overlay syntax-highlight + textarea trong suốt */}
        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="code-font pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3 font-mono text-[13.5px] sm:text-sm leading-6"
            style={{ tabSize: 4 }}
          >
            {tokenLines.map((tokens, idx) => {
              const lineNo = idx + 1;
              const isErr = errorLine === lineNo;
              const isActive = highlightLine === lineNo;
              return (
                <div
                  key={idx}
                  className={`min-h-[1.5rem] -mx-3 px-3 ${
                    isErr
                      ? 'bg-rose-500/20 shadow-[inset_3px_0_0_#FB7185]'
                      : isActive
                        ? 'bg-amber-400/20 shadow-[inset_3px_0_0_#FBBF24]'
                        : ''
                  }`}
                >
                  {tokens.length === 0 ? (
                    ' '
                  ) : (
                    tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                        {tok.text}
                      </span>
                    ))
                  )}
                </div>
              );
            })}
          </pre>

          <textarea
            ref={setTextareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onScroll={syncScroll}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            placeholder={placeholder}
            className="code-font relative z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-[13.5px] sm:text-sm leading-6 text-transparent caret-emerald-300 selection:!bg-sky-500/35 selection:!text-transparent placeholder:text-slate-500 focus:outline-none"
            style={{ tabSize: 4 }}
          />
        </div>
      </div>
    </div>
  );
};
