import React from 'react';
import { CheckCircle2, ListOrdered, XCircle } from 'lucide-react';
import { compareOutput, returnNote } from '../../lib/engine/outputDiff.ts';
import { neverStarted, sharedFailure, type BossTestResult } from '../../lib/pyodide/pythonRunner.ts';
import type { BossTestCase } from '../../types/curriculum.ts';
import { DuoButton } from '../ui/DuoButton.tsx';
import { FoldedList } from '../ui/FoldedList.tsx';
import { OutputCompare } from './OutputCompare.tsx';

/** Vì sao bài làm chưa đạt test này */
export const TestFailure: React.FC<{ result: BossTestResult; ioFile?: string }> = ({ result: r, ioFile }) => {
  const { testCase: tc } = r;
  if (r.tooSlow) {
    return (
      <p className="font-bold">
        Chương trình chưa xử lí kịp dữ liệu lớn. Kết quả ở các trường hợp nhỏ có thể đã đúng, hãy tìm cách tính ít bước
        hơn. {tc.hintVi}
      </p>
    );
  }
  if (r.translatedError) {
    return (
      <p className="font-bold">
        {r.translatedError.titleVi}
        {r.translatedError.lineNumber !== null && ` • Dòng ${r.translatedError.lineNumber}`}.{' '}
        {r.translatedError.suggestionVi}
      </p>
    );
  }
  const diff = tc.expectedStdout === undefined ? null : compareOutput(tc.expectedStdout, r.actualStdout);
  const returned = r.actualReturnRepr ?? 'None';
  const note = diff?.note ?? (tc.expectedReturnRepr === undefined ? '' : returnNote(tc.expectedReturnRepr, returned));
  if (tc.isHidden) {
    return (
      <p className="font-bold">
        {note} {tc.hintVi ?? 'Hãy tự thử thêm các giá trị đặc biệt.'}
      </p>
    );
  }
  return (
    <>
      {diff && (
        <OutputCompare
          expected={tc.expectedStdout ?? ''}
          actual={r.actualStdout}
          diff={diff}
          actualTitle={ioFile ? `Trong tệp ${ioFile}.OUT:` : 'Bài làm in ra:'}
        />
      )}
      {tc.expectedReturnRepr !== undefined && (
        <div className="break-words space-y-1">
          {!diff && <p className="font-bold">{note}</p>}
          <p>
            Mong đợi trả về <span className="font-mono font-bold">{tc.expectedReturnRepr}</span>, bài làm trả về{' '}
            <span className="font-mono font-bold">{returned}</span>
          </p>
        </div>
      )}
    </>
  );
};

interface FailedTestProps {
  result: BossTestResult;
  title: string;
  ioFile?: string;
  /** Mở phần chạy từng dòng với dữ liệu của test này */
  onWatch: (test: BossTestCase) => void;
}

export const WatchButton: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <DuoButton type="button" variant="outline" size="sm" onClick={onClick}>
    <ListOrdered className="h-4 w-4" /> {label}
  </DuoButton>
);

const FailedTest: React.FC<FailedTestProps> = ({ result, title, ioFile, onWatch }) => (
  <div className="rounded-xl border-2 p-3 text-xs sm:text-sm bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/40 dark:border-rose-700 dark:text-rose-200">
    <div className="flex items-center gap-2 font-extrabold">
      <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
      <span className="min-w-0 break-words">
        {title}
        {result.testCase.isLarge && ' (dữ liệu lớn)'}
      </span>
    </div>
    <div className="mt-2 sm:pl-6 text-xs space-y-3">
      <TestFailure result={result} ioFile={ioFile} />
      {!result.testCase.isHidden && !result.testCase.isLarge && !neverStarted(result.translatedError) && (
        <WatchButton
          label={title === result.testCase.label ? 'Xem chạy từng dòng với dữ liệu này' : 'Xem chạy từng dòng'}
          onClick={() => onWatch(result.testCase)}
        />
      )}
    </div>
  </div>
);

/** Một bài có thể có vài chục test: chỗ chưa đạt hiện đầy đủ và nằm trên cùng, chỗ đã đạt chỉ cần số thứ tự */
export const GradeResults: React.FC<{ results: BossTestResult[] } & Pick<FailedTestProps, 'ioFile' | 'onWatch'>> = ({
  results,
  ioFile,
  onWatch,
}) => {
  const passed = results.flatMap((r, i) => (r.passed ? [i + 1] : []));
  const skipped = results.filter((r) => r.skipped).length;
  const shared = sharedFailure(results);
  const failed = shared
    ? [
        <FailedTest
          key="shared"
          result={shared}
          title={neverStarted(shared.translatedError) ? 'Code chưa chạy được' : 'Trường hợp nào cũng dừng vì cùng một lỗi'}
          ioFile={ioFile}
          onWatch={onWatch}
        />,
      ]
    : results.flatMap((r, i) =>
        r.passed || r.skipped
          ? []
          : [
              <FailedTest
                key={r.testCase.id}
                result={r}
                title={r.testCase.isHidden ? `Trường hợp ẩn ${i + 1}` : r.testCase.label}
                ioFile={ioFile}
                onWatch={onWatch}
              />,
            ],
      );
  return (
    <div className="space-y-2">
      <FoldedList items={failed} open={3} more={(n) => `Xem thêm ${n} trường hợp chưa đạt`} />
      {skipped > 0 && (
        <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
          Chưa chạy {skipped} trường hợp còn lại vì chương trình đã bị dừng ở trường hợp trước.
        </p>
      )}
      {passed.length > 0 && (
        <div className="rounded-xl border-2 p-3 text-xs sm:text-sm bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200">
          <div className="flex items-center gap-2 font-extrabold">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            {passed.length === results.length ? 'Đạt mọi trường hợp' : 'Các trường hợp đã đạt'}
          </div>
          <ul className="mt-2 sm:pl-6 flex flex-wrap gap-1.5">
            {passed.map((n) => (
              <li
                key={n}
                className="min-w-7 rounded-lg px-1.5 py-0.5 text-center text-xs font-black tabular-nums bg-emerald-200/70 dark:bg-emerald-800/70"
              >
                {n}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
