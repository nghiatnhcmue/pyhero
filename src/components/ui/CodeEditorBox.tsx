import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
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

const QUICK_TOKENS = [
  { label: 'Tab ⇥', insert: '    ' },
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
  const [copied, setCopied] = useState(false);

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

  const insertAtCursor = (snippet: string) => {
    const el = internalRef.current;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const toggleCommentSelection = (el: HTMLTextAreaElement) => {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const blockStart = value.lastIndexOf('\n', start - 1) + 1;
    const blockEndIdx = value.indexOf('\n', end);
    const blockEnd = blockEndIdx === -1 ? value.length : blockEndIdx;
    const lines = value.slice(blockStart, blockEnd).split('\n');
    const allCommented = lines.every((l) => l.trim() === '' || l.trimStart().startsWith('#'));
    const nextLines = lines.map((l) => {
      if (l.trim() === '') return l;
      if (allCommented) return l.replace(/^(\s*)#\s?/, '$1');
      return l.replace(/^(\s*)/, '$1# ');
    });
    const replaced = nextLines.join('\n');
    onChange(value.slice(0, blockStart) + replaced + value.slice(blockEnd));
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(blockStart, blockStart + replaced.length);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRunShortcut) {
      e.preventDefault();
      onRunShortcut();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      toggleCommentSelection(el);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        if (value.slice(lineStart, lineStart + 4) === '    ') {
          const next = value.slice(0, lineStart) + value.slice(lineStart + 4);
          onChange(next);
          window.requestAnimationFrame(() => {
            el.setSelectionRange(Math.max(lineStart, start - 4), Math.max(lineStart, end - 4));
          });
        }
      } else {
        insertAtCursor('    ');
      }
      return;
    }

    if (e.key === 'Backspace' && start === end && start >= 4) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const before = value.slice(lineStart, start);
      if (before.length > 0 && before.length % 4 === 0 && /^[ ]+$/.test(before)) {
        e.preventDefault();
        const next = value.slice(0, start - 4) + value.slice(end);
        onChange(next);
        window.requestAnimationFrame(() => el.setSelectionRange(start - 4, start - 4));
        return;
      }
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const indentMatch = currentLine.match(/^(\s*)/);
      let indent = indentMatch ? indentMatch[1] : '';
      if (currentLine.trimEnd().endsWith(':')) {
        indent += '    ';
      }
      insertAtCursor('\n' + indent);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(value).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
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
                onClick={() => onChange(formatPythonLight(value))}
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
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Đã chép' : 'Copy'}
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
            onClick={() => insertAtCursor(tok.insert)}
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
            className="code-font relative z-10 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-[13.5px] sm:text-sm leading-6 text-transparent caret-emerald-300 selection:bg-sky-500/35 placeholder:text-slate-500 focus:outline-none"
            style={{ tabSize: 4 }}
          />
        </div>
      </div>
    </div>
  );
};
