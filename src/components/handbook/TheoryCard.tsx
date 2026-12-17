import React, { useState } from 'react';
import { Lightbulb, Pencil, Play, RotateCcw } from 'lucide-react';
import type { HandbookCard } from '../../types/curriculum.ts';
import { runPythonCode, type PythonExecResult } from '../../lib/pyodide/pythonRunner.ts';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

/** Một thẻ lý thuyết: giải thích, ví dụ chạy và sửa được ngay, mẹo nhớ */
export const TheoryCard: React.FC<{ card: HandbookCard; badgeClass: string }> = ({ card, badgeClass }) => {
  const [code, setCode] = useState(card.code);
  const [editing, setEditing] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PythonExecResult | null>(null);

  const handleRun = async () => {
    setRunning(true);
    setResult(await runPythonCode(code, { echoPrompt: true }));
    setRunning(false);
  };

  const handleReset = () => {
    setCode(card.code);
    setResult(null);
    setEditing(false);
  };

  return (
    <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 space-y-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <h3 className="text-base font-black text-slate-900 dark:text-white">{card.title}</h3>
        <span className={`rounded-xl px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${badgeClass}`}>
          {card.badge}
        </span>
      </div>

      <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">{card.explanation}</p>

      {editing ? (
        <CodeEditorBox value={code} onChange={setCode} filename={card.codeFilename} minHeightClass="min-h-[160px]" />
      ) : (
        <MacCodeWindow filename={card.codeFilename} code={code} />
      )}

      <div className="flex items-center gap-2.5 flex-wrap">
        <DuoButton type="button" size="sm" variant="blue" disabled={running} onClick={handleRun}>
          <Play className="h-3.5 w-3.5 fill-current" />
          {running ? 'Đang chạy...' : 'Chạy thử ví dụ'}
        </DuoButton>
        {editing ? (
          <DuoButton type="button" size="sm" variant="outline" disabled={running} onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Khôi phục ví dụ
          </DuoButton>
        ) : (
          <DuoButton type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" /> Sửa thử
          </DuoButton>
        )}
      </div>

      {result ? (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs border ${
            result.ok
              ? 'bg-slate-900 border-slate-700 text-emerald-300'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="text-[10px] uppercase tracking-wider opacity-70 mb-1">Kết quả vừa chạy:</div>
          {result.ok ? (
            <pre className="font-mono whitespace-pre-wrap break-words">
              {result.stdout.trimEnd() || '(Chạy xong, không in ra gì)'}
            </pre>
          ) : (
            <>
              <div className="font-black">{result.translatedError?.titleVi ?? 'Lỗi khi chạy thử'}</div>
              <div className="font-semibold">{result.translatedError?.suggestionVi}</div>
              <pre className="font-mono whitespace-pre-wrap break-words mt-1 opacity-80">{result.errorRaw}</pre>
            </>
          )}
        </div>
      ) : (
        <div className="text-xs">
          <span className="font-bold text-slate-500 dark:text-slate-400">Kết quả mẫu:</span>
          <pre className="mt-1 font-mono font-bold whitespace-pre-wrap break-words text-emerald-700 dark:text-emerald-400">
            {card.expectedOutput}
          </pre>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800/70 px-3.5 py-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
        <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
        <span>{card.tip}</span>
      </div>
    </div>
  );
};
