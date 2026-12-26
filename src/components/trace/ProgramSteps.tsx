import React, { useEffect } from 'react';
import type { Program } from '../../lib/engine/programs.ts';
import type { PythonSteps } from '../../lib/pyodide/pythonRunner.ts';
import { translateTracebackVi } from '../../lib/pyodide/translateTracebackVi.ts';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { CodePane } from './CodePane.tsx';
import { TracePlayer } from './TracePlayer.tsx';
import { useProgramSteps } from './useProgramSteps.ts';

const ErrorNote: React.FC<{ error: NonNullable<PythonSteps['error']>; code: string }> = ({ error, code }) => {
  const info = translateTracebackVi(error.text, error.line, error.line === null ? '' : code.split('\n')[error.line - 1]);
  return (
    <div className="rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 p-3.5 space-y-1 text-sm font-semibold text-rose-900 dark:text-rose-100">
      <p className="font-black">
        {info.titleVi}
        {error.line !== null && `, dòng ${error.line}`}
      </p>
      <p>{info.explanationVi}</p>
      <p>Cách sửa: {info.suggestionVi}</p>
    </div>
  );
};

const DataBox: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <div className="space-y-1">
    <p className="text-xs font-black text-slate-600 dark:text-slate-300">{label}</p>
    <pre className="max-h-28 overflow-auto rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-2 font-mono text-sm">
      {text.trimEnd() || 'Tệp trống'}
    </pre>
  </div>
);

interface ProgramStepsProps {
  program: Program;
  /** Code đã hiện sẵn ở khung bên cạnh, màn hình rộng thì không hiện lại */
  codeBeside?: boolean;
  /** Báo dòng của bước đang xem, để nơi khác tô sáng theo */
  onStep?: (line: number, failed: boolean) => void;
  arrowKeys?: boolean;
}

/** Chạy một chương trình rồi cho xem lại từng bước, kèm lời giải thích nếu bị lỗi. Chạy lại thì gắn key mới. */
export const ProgramSteps: React.FC<ProgramStepsProps> = ({ program, codeBeside = false, onStep, arrowKeys = false }) => {
  const { result, retry, waitingText } = useProgramSteps(program);
  const steps = result?.steps;
  // Sai cú pháp thì chưa chạy được dòng nào
  const brokenLine = steps && steps.steps.length === 0 ? steps.error?.line : null;
  useEffect(() => {
    if (brokenLine) onStep?.(brokenLine, true);
  }, [brokenLine, onStep]);

  if (!steps) return <BibiMascot mood="thinking" size={72} bubbleText={waitingText} />;
  if (steps.problem) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm font-bold">{steps.problem}</p>
        <DuoButton type="button" variant="outline" size="sm" onClick={retry}>
          Thử lại
        </DuoButton>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {program.stdin && (
        <DataBox label={program.ioFile ? `Nội dung tệp ${program.ioFile}.INP` : 'Dữ liệu vào'} text={program.stdin} />
      )}
      {steps.steps.length > 0 ? (
        <TracePlayer code={program.code} trace={steps} autoPlay={false} {...{ codeBeside, onStep, arrowKeys }} />
      ) : (
        <CodePane code={program.code} line={steps.error?.line} failed className={codeBeside ? 'lg:hidden' : ''} />
      )}
      {program.ioFile &&
        !steps.error &&
        !steps.truncated &&
        (steps.file === undefined ? (
          <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
            Chạy xong mà chưa có tệp {program.ioFile}.OUT. Xem lại lệnh mở tệp để ghi và tên tệp.
          </p>
        ) : (
          <DataBox label={`Nội dung tệp ${program.ioFile}.OUT khi chạy xong`} text={steps.file} />
        ))}
      {steps.truncated && (
        <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
          Chương trình còn chạy tiếp. Ở đây chỉ ghi lại {steps.steps.length} bước đầu: thử dữ liệu nhỏ hơn, hoặc kiểm tra xem
          vòng lặp có dừng được không.
        </p>
      )}
      {steps.error && <ErrorNote error={steps.error} code={program.code} />}
    </div>
  );
};
