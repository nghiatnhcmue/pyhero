import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Swords,
  XCircle,
} from 'lucide-react';
import type { BossTestCase, CodeBossExercise, RequiredConstruct } from '../../types/curriculum.ts';
import {
  gradeBossCode,
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type BossGradeReport,
  type BossTestResult,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../../lib/pyodide/pythonRunner.ts';
import { NodeCrownSword3DIcon } from '../icons/PyHeroIcons.tsx';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { FoldedList } from '../ui/FoldedList.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

const CONSTRUCT_LABEL: Record<RequiredConstruct, string> = {
  for: 'vòng lặp for',
  while: 'vòng lặp while',
  if: 'câu lệnh if',
  try: 'khối try ... except',
  return: 'lệnh return',
  import: 'lệnh import',
};

/** Nộp chưa đạt đủ số lần này thì được xem lời giải (ở nơi cho phép) */
const FAILS_TO_SHOW_SOLUTION = 3;

const STATUS_META: Record<PyodideRuntimeStatus, { dot: string; label: string }> = {
  ready: { dot: 'bg-emerald-500', label: 'Python sẵn sàng' },
  loading: { dot: 'bg-amber-400 animate-pulse', label: 'Đang tải Python...' },
  error: { dot: 'bg-rose-500', label: 'Chưa tải được Python' },
  idle: { dot: 'bg-slate-400', label: 'Chờ chạy' },
};

export interface CodeSubmission {
  code: string;
  passedTests: number;
  totalTests: number;
}

interface CodeBossViewProps {
  exercise: CodeBossExercise;
  /** boss: giao diện Ải Boss. task: bài viết code ở chặng Thực hành, Kho và bài giao */
  variant: 'boss' | 'task';
  filename: string;
  /** Code của lần nộp trước, để làm tiếp thay vì bắt đầu lại */
  initialCode?: string;
  /** Đã đạt: khóa nút nộp */
  solved: boolean;
  allowSolution: boolean;
  onPassed: (submission: CodeSubmission) => void;
  onFailed: (submission: CodeSubmission) => void;
}

const Pre: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => (
  <pre className={`font-mono text-xs whitespace-pre overflow-auto max-h-48 ${className}`}>{text || '(trống)'}</pre>
);

/** Test không ẩn được hiện thành ví dụ trong đề */
const ExampleTests: React.FC<{ tests: BossTestCase[]; ioFile?: string }> = ({ tests, ioFile }) => {
  const calls = tests.filter((t) => t.callExpr);
  const programs = tests.filter((t) => !t.callExpr);
  const hasInput = programs.some((t) => t.stdin);
  return (
    <div className="space-y-2.5">
      {calls.length > 0 && (
        <ul className="rounded-xl bg-slate-900 p-3 space-y-1 overflow-x-auto">
          {calls.map((t) => (
            <li key={t.id} className="font-mono text-xs whitespace-pre text-slate-100">
              {t.callExpr}{' '}
              <span className="text-emerald-300">
                → {t.expectedReturnRepr ?? JSON.stringify(t.expectedStdout ?? '')}
              </span>
            </li>
          ))}
        </ul>
      )}
      {programs.map((t, i) => (
        <div key={t.id} className={`grid gap-2 ${hasInput ? 'sm:grid-cols-2' : ''}`}>
          {hasInput && (
            <div className="min-w-0 rounded-xl bg-slate-900 p-3 text-slate-100">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                {ioFile ? `${ioFile}.INP` : 'Dữ liệu vào'} {programs.length > 1 && `(ví dụ ${i + 1})`}
              </div>
              <Pre text={t.stdin ?? ''} />
            </div>
          )}
          <div className="min-w-0 rounded-xl bg-slate-900 p-3 text-emerald-300">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
              {ioFile ? `${ioFile}.OUT` : 'Kết quả in ra'}
            </div>
            <Pre text={t.expectedStdout ?? ''} />
          </div>
        </div>
      ))}
    </div>
  );
};

const TestFailure: React.FC<{ result: BossTestResult; ioFile?: string }> = ({ result: r, ioFile }) => {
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
  if (tc.isHidden) {
    return <p className="font-bold">Kết quả chưa đúng. {tc.hintVi ?? 'Hãy tự thử thêm các giá trị đặc biệt.'}</p>;
  }
  return (
    <>
      {tc.expectedStdout !== undefined && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="min-w-0">
            <div className="font-bold">Mong đợi:</div>
            <Pre text={tc.expectedStdout} />
          </div>
          <div className="min-w-0">
            <div className="font-bold">{ioFile ? `Trong tệp ${ioFile}.OUT:` : 'Bài làm in ra:'}</div>
            <Pre text={r.actualStdout} />
          </div>
        </div>
      )}
      {tc.expectedReturnRepr !== undefined && (
        <div className="break-words">
          Mong đợi trả về <span className="font-mono font-bold">{tc.expectedReturnRepr}</span>, bài làm trả về{' '}
          <span className="font-mono font-bold">{r.actualReturnRepr ?? 'None'}</span>
        </div>
      )}
    </>
  );
};

const FailedTest: React.FC<{ result: BossTestResult; n: number; ioFile?: string }> = ({ result, n, ioFile }) => (
  <div className="rounded-xl border-2 p-3 text-xs sm:text-sm bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/40 dark:border-rose-700 dark:text-rose-200">
    <div className="flex items-center gap-2 font-extrabold">
      <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
      <span className="min-w-0 break-words">
        {result.testCase.isHidden ? `Trường hợp ẩn ${n}` : result.testCase.label}
        {result.testCase.isLarge && ' (dữ liệu lớn)'}
      </span>
    </div>
    <div className="mt-2 sm:pl-6 text-xs">
      <TestFailure result={result} ioFile={ioFile} />
    </div>
  </div>
);

/** Một bài có thể có vài chục test: chỗ chưa đạt hiện đầy đủ và nằm trên cùng, chỗ đã đạt chỉ cần số thứ tự */
const GradeResults: React.FC<{ results: BossTestResult[]; ioFile?: string }> = ({ results, ioFile }) => {
  const passed = results.flatMap((r, i) => (r.passed ? [i + 1] : []));
  const failed = results.flatMap((r, i) =>
    r.passed || r.skipped ? [] : [<FailedTest key={r.testCase.id} result={r} n={i + 1} ioFile={ioFile} />],
  );
  const skipped = results.length - passed.length - failed.length;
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

/** Viết code, chạy thử với dữ liệu tự chọn và nộp để chấm bằng bộ test */
export const CodeBossView: React.FC<CodeBossViewProps> = ({
  exercise,
  variant,
  filename,
  initialCode,
  solved,
  allowSolution,
  onPassed,
  onFailed,
}) => {
  const isBoss = variant === 'boss';
  const examples = exercise.testCases.filter((tc) => !tc.isHidden);
  const firstTest = examples[0] ?? exercise.testCases[0];
  const isFunction = Boolean(firstTest?.callExpr);
  const needsInput = exercise.testCases.some((tc) => tc.stdin);

  const [code, setCode] = useState(initialCode ?? exercise.starterCode);
  const [trialInput, setTrialInput] = useState((isFunction ? firstTest?.callExpr : firstTest?.stdin) ?? '');
  const [pyStatus, setPyStatus] = useState<PyodideRuntimeStatus>('idle');
  const [running, setRunning] = useState(false);
  const [fails, setFails] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [trialResult, setTrialResult] = useState<PythonExecResult | null>(null);
  const [gradeReport, setGradeReport] = useState<BossGradeReport | null>(null);

  useEffect(() => {
    const unsub = subscribePyodideStatus(setPyStatus);
    warmupPyodide();
    return unsub;
  }, []);

  const handleTrial = async () => {
    setRunning(true);
    setGradeReport(null);
    setTrialResult(
      await runPythonCode(code, {
        stdin: isFunction ? firstTest?.stdin : trialInput,
        callExpr: isFunction ? trialInput.trim() || undefined : undefined,
        ioFile: exercise.ioFile,
      }),
    );
    setRunning(false);
  };

  const handleSubmit = async () => {
    setRunning(true);
    setTrialResult(null);
    const report = await gradeBossCode(code, exercise);
    setGradeReport(report);
    setRunning(false);
    // Chưa chấm được vì bộ chạy Python hỏng: không tính là một lần làm sai
    if (report.systemError) return;
    const submission = { code, passedTests: report.passedCount, totalTests: exercise.testCases.length };
    if (report.allPassed) {
      onPassed(submission);
    } else {
      setFails((n) => n + 1);
      onFailed(submission);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`rounded-3xl border-2 p-4 sm:p-5 space-y-3 ${
          isBoss
            ? 'border-purple-300 dark:border-purple-800 bg-purple-50/80 dark:bg-purple-950/30 shadow-[0_4px_0_#DDD6FE] dark:shadow-[0_4px_0_#3B0764]'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {isBoss ? (
            <span className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-3 py-1 text-xs font-black text-white shadow-[0_2px_0_#4C1D95]">
              <NodeCrownSword3DIcon size={18} />
              <span>ẢI BOSS PYTHON THẬT</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-3 py-1 text-xs font-black text-white">
              <Code2 className="h-4 w-4" /> VIẾT CODE
            </span>
          )}
          <span className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#131F2E] border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[pyStatus].dot}`} />
            <span>{STATUS_META[pyStatus].label}</span>
          </span>
        </div>

        <h3 className="text-lg font-black text-slate-900 dark:text-white">{exercise.title}</h3>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
          {exercise.prompt}
        </p>

        {exercise.requirements.length > 0 && (
          <ul className="space-y-1 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 list-disc pl-5">
            {exercise.requirements.map((req, idx) => (
              <li key={idx}>{req}</li>
            ))}
          </ul>
        )}

        {exercise.ioFile && (
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs font-bold text-amber-900 dark:text-amber-200">
            <FileText className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Đọc dữ liệu từ tệp {exercise.ioFile}.INP, ghi kết quả ra tệp {exercise.ioFile}.OUT. Máy tự tạo tệp INP khi
              chạy.
            </span>
          </p>
        )}

        {examples.length > 0 && <ExampleTests tests={examples} ioFile={exercise.ioFile} />}

        {exercise.mustUse && exercise.mustUse.length > 0 && (
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Bài làm cần có: {exercise.mustUse.map((c) => CONSTRUCT_LABEL[c]).join(', ')}.
          </p>
        )}
      </div>

      <CodeEditorBox value={code} onChange={setCode} filename={filename} minHeightClass="min-h-[220px]" />

      {(isFunction || needsInput) && (
        <label className="block space-y-1.5">
          <span className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {isFunction
              ? 'Lời gọi hàm để chạy thử (sửa được):'
              : exercise.ioFile
                ? `Nội dung ${exercise.ioFile}.INP để chạy thử (sửa được):`
                : 'Dữ liệu nhập để chạy thử (sửa được, mỗi dòng ứng với một lần input()):'}
          </span>
          <textarea
            value={trialInput}
            onChange={(e) => setTrialInput(e.target.value)}
            rows={isFunction ? 1 : Math.min(5, Math.max(2, trialInput.split('\n').length))}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-2 font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-400"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <DuoButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCode(exercise.starterCode)}
            disabled={running}
          >
            <RotateCcw className="h-4 w-4" /> Khôi phục mẫu
          </DuoButton>
          {revealedHints < exercise.hints.length && (
            <DuoButton type="button" variant="amber" size="sm" onClick={() => setRevealedHints((h) => h + 1)}>
              <HelpCircle className="h-4 w-4" /> Gợi ý ({revealedHints}/{exercise.hints.length})
            </DuoButton>
          )}
          {allowSolution && !solved && fails >= FAILS_TO_SHOW_SOLUTION && (
            <DuoButton type="button" variant="outline" size="sm" onClick={() => setShowSolution((s) => !s)}>
              {showSolution ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
            </DuoButton>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <DuoButton type="button" variant="blue" disabled={running} onClick={handleTrial}>
            <Play className="h-4 w-4 fill-current" />
            {running ? 'Đang chạy...' : 'Chạy thử'}
          </DuoButton>
          <DuoButton
            type="button"
            variant={isBoss ? 'purple' : 'green'}
            disabled={running || solved}
            onClick={handleSubmit}
          >
            {isBoss ? <Swords className="h-4 w-4" /> : <Send className="h-4 w-4" />}
            {running ? 'Đang chấm...' : isBoss ? 'NỘP BÀI ĐẤU BOSS' : 'NỘP BÀI'}
          </DuoButton>
        </div>
      </div>

      {revealedHints > 0 && (
        <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-2">
          {exercise.hints.slice(0, revealedHints).map((hint, i) => (
            <div key={i} className="flex items-start gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
              <span className="min-w-0 break-words">
                Gợi ý {i + 1}: {hint}
              </span>
            </div>
          ))}
        </div>
      )}

      {showSolution && !solved && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{exercise.explanationVi}</p>
          <MacCodeWindow filename="loi_giai.py" code={exercise.solutionCode} />
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Đọc hiểu rồi tự gõ lại vào khung code phía trên, bạn sẽ nhớ lâu hơn nhiều.
          </p>
        </div>
      )}

      {trialResult && (
        <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] p-4 text-slate-100 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Kết quả chạy thử</div>
          {trialResult.ok ? (
            <div className="font-mono text-sm text-emerald-300 space-y-1">
              {trialResult.stdout && <Pre text={trialResult.stdout.trimEnd()} className="!text-sm" />}
              {trialResult.returnRepr !== null && (
                <div className="break-words">Giá trị trả về: {trialResult.returnRepr}</div>
              )}
              {!trialResult.stdout && trialResult.returnRepr === null && (
                <div className="text-slate-400">(Chạy xong, không in ra gì)</div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {trialResult.translatedError && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-700 p-3 text-xs sm:text-sm">
                  <div className="font-black text-rose-300">
                    {trialResult.translatedError.titleVi}
                    {trialResult.translatedError.lineNumber !== null &&
                      ` • Dòng ${trialResult.translatedError.lineNumber}`}
                  </div>
                  <div className="text-rose-100 mt-1">{trialResult.translatedError.explanationVi}</div>
                  <div className="text-amber-300 font-bold mt-1">
                    Cách sửa: {trialResult.translatedError.suggestionVi}
                  </div>
                </div>
              )}
              <pre className="font-mono text-xs text-rose-300 whitespace-pre-wrap break-words">
                {trialResult.errorRaw}
              </pre>
            </div>
          )}
        </div>
      )}

      {gradeReport?.systemError && (
        <div
          role="alert"
          className="rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200"
        >
          Chưa chấm được bài: {gradeReport.systemError} Lần nộp này không bị tính, bạn kiểm tra mạng rồi bấm nộp lại nhé.
        </div>
      )}

      {gradeReport && !gradeReport.systemError && (
        <div className="space-y-2.5" aria-live="polite">
          <div className="text-sm font-black">
            Kết quả chấm: {gradeReport.passedCount}/{gradeReport.results.length} trường hợp đạt
          </div>
          {gradeReport.missingConstructs.length > 0 && (
            <div className="rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              Bài này yêu cầu dùng {gradeReport.missingConstructs.map((c) => CONSTRUCT_LABEL[c]).join(', ')}. Code của
              bạn chưa có phần đó.
            </div>
          )}
          {gradeReport.brokenRules.length > 0 && (
            <div className="rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              Code chưa đúng yêu cầu của đề:
              <ul className="mt-1 list-disc pl-5 space-y-0.5">
                {gradeReport.brokenRules.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </div>
          )}
          <GradeResults results={gradeReport.results} ioFile={exercise.ioFile} />
        </div>
      )}
    </div>
  );
};
