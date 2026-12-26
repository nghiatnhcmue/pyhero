import React, { useMemo } from 'react';
import { TOKEN_CLASSES, tokenizePython, type PyToken } from '../../lib/editor/pythonHighlight.ts';

const Tokens: React.FC<{ tokens: PyToken[] | undefined }> = ({ tokens }) =>
  tokens?.map((t, i) => (
    <span key={i} className={TOKEN_CLASSES[t.kind]}>
      {t.text}
    </span>
  ));

interface MacCodeWindowProps {
  filename?: string;
  code: string;
  blankValues?: string[];
  activeBlankIndex?: number;
  onBlankClick?: (blankIndex: number) => void;
  highlightedLine?: number | null;
  className?: string;
}

export const MacCodeWindow: React.FC<MacCodeWindowProps> = ({
  filename = 'main.py',
  code,
  blankValues = [],
  activeBlankIndex = 0,
  onBlankClick,
  highlightedLine = null,
  className = '',
}) => {
  const lines = code.split('\n');
  // Có ô trống thì tô màu từng đoạn giữa các ô, không thì tô cả bài một lượt để chuỗi nhiều dòng cũng đúng màu
  const tokenLines = useMemo(() => (/\{\{\d+\}\}/.test(code) ? null : tokenizePython(code)), [code]);

  const renderLineContent = (line: string, index: number) => {
    if (tokenLines) return <Tokens tokens={tokenLines[index]} />;
    const parts = line.split(/(\{\{\d+\}\})/g);
    return parts.map((part, idx) => {
      const m = part.match(/^\{\{(\d+)\}\}$/);
      if (!m) {
        return <Tokens key={idx} tokens={tokenizePython(part)[0]} />;
      }
      const slotIdx = Number(m[1]);
      const val = blankValues[slotIdx];
      const isActive = slotIdx === activeBlankIndex;
      return (
        <button
          key={`slot-${slotIdx}-${idx}`}
          type="button"
          onClick={() => onBlankClick?.(slotIdx)}
          className={`inline-flex items-center justify-center min-w-[54px] px-2.5 py-0.5 mx-1 rounded-lg font-mono text-sm font-bold transition-all border-2 ${
            val
              ? 'bg-sky-700 text-white border-sky-300 shadow-sm'
              : isActive
                ? 'bg-sky-500/25 text-sky-200 border-sky-400 animate-pulse'
                : 'bg-slate-700/80 text-slate-300 border-slate-500 border-dashed'
          }`}
        >
          {val || '?'}
        </button>
      );
    });
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0F172A] text-slate-100 shadow-lg ${className}`}
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-500" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-500" />
        </div>
        <span className="font-mono text-xs text-slate-400 font-medium">{filename}</span>
      </div>
      <div className="overflow-x-auto px-3 py-3.5 font-mono text-[0.84375rem] sm:text-sm leading-7">
        {lines.map((line, i) => {
          const lineNum = i + 1;
          const isBugLine = highlightedLine === lineNum;
          return (
            <div
              key={lineNum}
              className={`flex items-baseline rounded px-2 ${
                isBugLine ? 'bg-rose-500/20 border-l-4 border-rose-500' : ''
              }`}
            >
              <span className="w-7 shrink-0 select-none text-right pr-3 text-xs text-slate-400">
                {lineNum}
              </span>
              <pre className="whitespace-pre text-slate-100">{renderLineContent(line, i)}</pre>
            </div>
          );
        })}
      </div>
    </div>
  );
};
