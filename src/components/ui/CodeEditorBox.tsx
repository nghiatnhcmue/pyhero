import React, { useRef } from 'react';

interface CodeEditorBoxProps {
  value: string;
  onChange: (next: string) => void;
  filename?: string;
  minHeightClass?: string;
  placeholder?: string;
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
  { label: '[', insert: '[' },
  { label: ']', insert: ']' },
  { label: '#', insert: '# ' },
];

export const CodeEditorBox: React.FC<CodeEditorBoxProps> = ({
  value,
  onChange,
  filename = 'solution.py',
  minHeightClass = 'min-h-[210px]',
  placeholder = '# Viết code Python của bạn tại đây...',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lineCount = Math.max(1, value.split('\n').length);

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;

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

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-slate-700 bg-[#0F172A] shadow-lg">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="ml-2 font-mono text-xs text-slate-400">{filename}</span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400">Python 3 • Tab = 4 cách</span>
      </div>

      {/* Thanh gõ nhanh ký tự cho điện thoại */}
      <div className="flex items-center gap-1.5 overflow-x-auto px-3 py-2 bg-slate-900/70 border-b border-slate-800">
        {QUICK_TOKENS.map((tok) => (
          <button
            key={tok.label}
            type="button"
            onClick={() => insertAtCursor(tok.insert)}
            className="shrink-0 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 font-mono text-xs font-bold text-slate-200 active:scale-95 cursor-pointer"
          >
            {tok.label}
          </button>
        ))}
      </div>

      <div className={`flex ${minHeightClass}`}>
        <div
          aria-hidden="true"
          className="select-none bg-slate-900/50 py-3 px-2.5 text-right font-mono text-xs leading-6 text-slate-500 border-r border-slate-800 min-w-[2.4rem]"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={placeholder}
          className="code-font w-full flex-1 resize-y bg-transparent p-3 font-mono text-[13.5px] sm:text-sm leading-6 text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
      </div>
    </div>
  );
};
