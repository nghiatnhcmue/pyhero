import React, { useEffect, useMemo, useRef } from 'react';
import { TOKEN_CLASSES, tokenizePython } from '../../lib/editor/pythonHighlight.ts';

interface CodePaneProps {
  code: string;
  /** Dòng vừa chạy */
  line?: number | null;
  /** Dòng vừa gây lỗi thì tô đỏ */
  failed?: boolean;
  /** Các dòng đang được nói tới, những dòng khác mờ đi */
  focus?: readonly [number, number] | null;
  /** Số ký tự đã gõ; bỏ trống là hiện cả đoạn */
  typed?: number;
  large?: boolean;
  className?: string;
}

/** Khung code có dòng đang chạy, dùng cho bảng theo dõi biến và video */
export const CodePane: React.FC<CodePaneProps> = ({
  code,
  line = null,
  failed = false,
  focus = null,
  typed,
  large = false,
  className = '',
}) => {
  const lines = useMemo(() => tokenizePython(code), [code]);
  const box = useRef<HTMLDivElement | null>(null);
  const marked = line ?? focus?.[0] ?? null;

  // Đoạn code dài hơn khung thì cuộn theo dòng đang chạy
  useEffect(() => {
    const pane = box.current;
    const row = marked === null ? null : pane?.querySelector<HTMLElement>(`[data-line="${marked}"]`);
    if (!pane || !row) return;
    const top = row.offsetTop - pane.offsetTop;
    if (top < pane.scrollTop || top + row.offsetHeight > pane.scrollTop + pane.clientHeight) {
      pane.scrollTo({ top: top - pane.clientHeight / 2 });
    }
  }, [marked]);

  let at = 0;
  return (
    <div
      ref={box}
      className={`overflow-auto rounded-2xl border border-slate-700/80 bg-[#0F172A] py-3 font-mono text-slate-100 ${
        large
          ? 'text-[0.8125rem] leading-6 @2xl:text-sm @2xl:leading-7 @4xl:text-lg @4xl:leading-9'
          : 'text-[0.84375rem] sm:text-sm leading-7'
      } ${className}`}
    >
      {lines.map((tokens, i) => {
        const number = i + 1;
        const running = line === number;
        const dimmed = focus !== null && (number < focus[0] || number > focus[1]);
        const row = (
          <div
            key={number}
            data-line={number}
            className={`flex items-baseline w-max min-w-full border-l-4 pr-4 transition-[opacity,background-color] duration-200 ${
              running
                ? failed
                  ? 'border-rose-500 bg-rose-500/25'
                  : 'border-amber-400 bg-amber-400/20'
                : 'border-transparent'
            } ${dimmed ? 'opacity-35' : ''}`}
          >
            <span
              className={`w-9 shrink-0 select-none pr-3 text-right text-xs ${running ? 'text-amber-300 font-bold' : 'text-slate-400'}`}
            >
              {number}
            </span>
            <pre className="whitespace-pre">
              {tokens.length === 0 && ' '}
              {tokens.map((token, k) => {
                const shown = typed === undefined ? token.text.length : Math.max(0, Math.min(token.text.length, typed - at));
                at += token.text.length;
                return (
                  <span key={k} className={TOKEN_CLASSES[token.kind]}>
                    {token.text.slice(0, shown)}
                    {/* Phần chưa gõ vẫn giữ chỗ để khung không giật */}
                    {shown < token.text.length && <span className="invisible">{token.text.slice(shown)}</span>}
                  </span>
                );
              })}
            </pre>
          </div>
        );
        at += 1;
        return row;
      })}
    </div>
  );
};
