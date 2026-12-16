import React from 'react';

const PYTHON_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'break', 'continue', 'pass', 'try', 'except', 'finally', 'True', 'False', 'None',
  'import', 'from', 'as',
]);

const PYTHON_BUILTINS = new Set([
  'print', 'input', 'range', 'len', 'int', 'float', 'str', 'bool', 'list', 'sum', 'max', 'min', 'round', 'sorted', 'type', 'repr',
]);

function highlightPythonSegment(text: string): React.ReactNode[] {
  // Tách chú thích #
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(#.*$|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/gm;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('#')) {
      nodes.push(
        <span key={`t-${keyIdx++}`} className="text-slate-400 italic">
          {tok}
        </span>,
      );
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('f"') || tok.startsWith("f'")) {
      nodes.push(
        <span key={`t-${keyIdx++}`} className="text-emerald-300">
          {tok}
        </span>,
      );
    } else if (/^\d/.test(tok)) {
      nodes.push(
        <span key={`t-${keyIdx++}`} className="text-amber-300">
          {tok}
        </span>,
      );
    } else if (PYTHON_KEYWORDS.has(tok)) {
      nodes.push(
        <span key={`t-${keyIdx++}`} className="text-pink-400 font-semibold">
          {tok}
        </span>,
      );
    } else if (PYTHON_BUILTINS.has(tok)) {
      nodes.push(
        <span key={`t-${keyIdx++}`} className="text-sky-300">
          {tok}
        </span>,
      );
    } else {
      nodes.push(tok);
    }
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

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

  const renderLineContent = (line: string) => {
    const parts = line.split(/(\{\{\d+\}\})/g);
    return parts.map((part, idx) => {
      const m = part.match(/^\{\{(\d+)\}\}$/);
      if (!m) {
        return <React.Fragment key={idx}>{highlightPythonSegment(part)}</React.Fragment>;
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
              ? 'bg-sky-500 text-white border-sky-300 shadow-sm'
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
      <div className="overflow-x-auto px-3 py-3.5 font-mono text-[13.5px] sm:text-sm leading-7">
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
              <span className="w-7 shrink-0 select-none text-right pr-3 text-xs text-slate-500">
                {lineNum}
              </span>
              <pre className="whitespace-pre text-slate-100">{renderLineContent(line)}</pre>
            </div>
          );
        })}
      </div>
    </div>
  );
};
