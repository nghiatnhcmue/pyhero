import React, { useState } from 'react';
import { Pencil, Play, RotateCcw } from 'lucide-react';
import { runPythonCode, type PythonExecResult } from '../../lib/pyodide/pythonRunner.ts';
import { StepButton } from '../trace/StepButton.tsx';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

interface RunnableCodeProps {
  /** Tên hiện trong hộp xem từng dòng */
  title: string;
  code: string;
  filename?: string;
  stdin?: string;
  /** Kết quả mẫu, hiện khi chưa bấm chạy */
  expected?: string;
  /** Nút thêm, nằm sau các nút có sẵn */
  children?: React.ReactNode;
}

/** Đoạn code mẫu chạy, sửa và xem từng dòng được ngay tại chỗ */
export const RunnableCode: React.FC<RunnableCodeProps> = ({ title, code: original, filename, stdin = '', expected, children }) => {
  const [code, setCode] = useState(original);
  const [typed, setTyped] = useState(stdin);
  const [editing, setEditing] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PythonExecResult | null>(null);
  const reads = Boolean(stdin) || /\binput\(|\bstdin\b/.test(code);

  const handleRun = async () => {
    setRunning(true);
    setResult(await runPythonCode(code, { stdin: typed, echoPrompt: true }));
    setRunning(false);
  };

  const handleReset = () => {
    setCode(original);
    setTyped(stdin);
    setResult(null);
    setEditing(false);
  };

  return (
    <div className="space-y-3">
      {editing ? (
        <CodeEditorBox value={code} onChange={setCode} filename={filename} minHeightClass="min-h-[160px]" />
      ) : (
        <MacCodeWindow filename={filename} code={code} />
      )}
      {reads &&
        (editing ? (
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            Dữ liệu gõ vào
            <textarea
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              rows={Math.min(5, Math.max(2, typed.split('\n').length))}
              className="mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 font-mono text-sm"
            />
          </label>
        ) : (
          <div className="text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">Dữ liệu gõ vào:</span>
            <pre className="mt-1 font-mono font-bold whitespace-pre-wrap break-words text-slate-800 dark:text-slate-100">{typed}</pre>
          </div>
        ))}

      <div className="flex items-center gap-2.5 flex-wrap">
        <DuoButton type="button" size="sm" variant="blue" disabled={running} onClick={handleRun}>
          <Play className="h-3.5 w-3.5 fill-current" />
          {running ? 'Đang chạy…' : 'Chạy thử'}
        </DuoButton>
        <StepButton look="button" programs={() => [{ label: title, code, stdin: typed }]} />
        {editing ? (
          <DuoButton type="button" size="sm" variant="outline" disabled={running} onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" /> Khôi phục
          </DuoButton>
        ) : (
          <DuoButton type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="h-3.5 w-3.5" /> Sửa thử
          </DuoButton>
        )}
        {children}
      </div>

      {result ? (
        <div
          role="status"
          className={`rounded-xl px-3.5 py-2.5 text-xs border ${
            result.ok
              ? 'bg-slate-900 border-slate-700 text-emerald-300'
              : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="mb-1 font-bold">Kết quả vừa chạy:</div>
          {result.stdout.trimEnd() !== '' && (
            <pre className="font-mono whitespace-pre-wrap break-words">{result.stdout.trimEnd()}</pre>
          )}
          {result.ok && result.stdout.trimEnd() === '' && '(Chạy xong, không in ra gì)'}
          {!result.ok && (
            <>
              <div className="font-black">{result.translatedError?.titleVi ?? 'Lỗi khi chạy thử'}</div>
              <div className="font-semibold">{result.translatedError?.suggestionVi}</div>
              <pre className="font-mono whitespace-pre-wrap break-words mt-1">{result.errorRaw}</pre>
            </>
          )}
        </div>
      ) : (
        expected !== undefined && (
          <div className="text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">Kết quả mẫu:</span>
            <pre className="mt-1 font-mono font-bold whitespace-pre-wrap break-words text-emerald-700 dark:text-emerald-400">{expected}</pre>
          </div>
        )
      )}
    </div>
  );
};
