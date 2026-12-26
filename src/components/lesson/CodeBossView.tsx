import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Code2, Eye, EyeOff, FileText, HelpCircle, Lightbulb, Play, Puzzle, RotateCcw, Send, Swords } from 'lucide-react';
import { itemPlace } from '../../data/curriculum/unitIds.ts';
import type { BossTestCase, CodeBossExercise, RequiredConstruct } from '../../types/curriculum.ts';
import { testProgram, type LabeledProgram } from '../../lib/engine/programs.ts';
import { puzzleOf } from '../../lib/practice/puzzle.ts';
import {
  gradeBossCode,
  neverStarted,
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type BossGradeReport,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../../lib/pyodide/pythonRunner.ts';
import { NodeCrownSword3DIcon } from '../icons/PyHeroIcons.tsx';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { ConfirmDialog } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import { AskTeacherButton } from '../questions/AskTeacher.tsx';
import { StepDialog } from '../trace/StepDialog.tsx';
import { CodePuzzle } from './CodePuzzle.tsx';
import { CodeTips } from './CodeTips.tsx';
import { GradeResults, WatchButton } from './GradeResults.tsx';
import { SubmittedCodeButton } from './SubmittedCodeButton.tsx';

const CONSTRUCT_LABEL: Record<RequiredConstruct, string> = {
  for: 'vòng lặp for',
  while: 'vòng lặp while',
  if: 'câu lệnh if',
  try: 'khối try ... except',
  return: 'lệnh return',
  import: 'lệnh import',
};

/** Bài thầy cô soạn không rõ thuộc Unit nào thì chỉ góp ý những gì học trong phần đầu */
const unitNumberOf = (itemId: string): number => Number(itemPlace(itemId)?.unitId.replace('unit-', '') ?? 8);

/**
 * Nộp chưa đạt đủ số lần này thì được xem lời giải (ở nơi cho phép).
 * Bài có phần xếp code thì xếp trước đã, xếp xong được xem ngay.
 */
const FAILS_TO_SHOW_SOLUTION = { withPuzzle: 5, withoutPuzzle: 3 };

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
  /** boss: giao diện Ải Boss. task: bài viết code ở chặng Thực hành, Kho và bài giao. exam: thi thử, chấm khi nộp cả đề */
  variant: 'boss' | 'task' | 'exam';
  filename: string;
  /** Code mở sẵn trong khung. Bỏ trống thì là code mẫu của đề. */
  initialCode?: string;
  /** initialCode là bản viết dở của lần trước */
  isDraft?: boolean;
  /** Lấy code của lần nộp trước. Bỏ trống thì không có nút này. */
  loadSubmitted?: () => Promise<string>;
  /** Code của lần nộp trước nếu đã có sẵn trên máy: giống hệt code trong khung thì khỏi hiện nút */
  submittedCode?: string;
  /** Đã đạt: khóa nút nộp */
  solved: boolean;
  allowSolution: boolean;
  /** Nộp chưa đạt đủ số lần này thì được xếp lại lời giải từ các mảnh. Bỏ trống thì không có phần này. */
  puzzleAfter?: number;
  /** Số lần nộp chưa đạt từ những lần mở bài trước */
  earlierFails?: number;
  /** Góp ý theo những gì đã học tới Unit này. Bỏ trống thì suy ra từ mã bài. */
  unit?: number;
  /** Chữ trên nút lấy lại code ban đầu */
  resetLabel?: string;
  /** Cách gọi bài này khi hỏi thầy cô. Bỏ trống thì dùng tên bài. */
  askTopic?: string;
  onPassed?: (submission: CodeSubmission) => void;
  onFailed?: (submission: CodeSubmission) => void;
  onCodeChange?: (code: string) => void;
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
              <div className="text-2xs font-black uppercase tracking-wider text-slate-400 mb-1">
                {ioFile ? `${ioFile}.INP` : 'Dữ liệu vào'} {programs.length > 1 && `(ví dụ ${i + 1})`}
              </div>
              <Pre text={t.stdin ?? ''} />
            </div>
          )}
          <div className="min-w-0 rounded-xl bg-slate-900 p-3 text-emerald-300">
            <div className="text-2xs font-black uppercase tracking-wider text-slate-400 mb-1">
              {ioFile ? `${ioFile}.OUT` : 'Kết quả in ra'}
            </div>
            <Pre text={t.expectedStdout ?? ''} />
          </div>
        </div>
      ))}
    </div>
  );
};

/** Viết code, chạy thử với dữ liệu tự chọn và nộp để chấm bằng bộ test */
export const CodeBossView: React.FC<CodeBossViewProps> = ({
  exercise,
  variant,
  filename,
  initialCode,
  isDraft = false,
  loadSubmitted,
  submittedCode,
  solved,
  allowSolution,
  puzzleAfter,
  earlierFails = 0,
  unit = unitNumberOf(exercise.id),
  resetLabel = 'Khôi phục mẫu',
  askTopic = exercise.title,
  onPassed,
  onFailed,
  onCodeChange,
}) => {
  const isBoss = variant === 'boss';
  const isExam = variant === 'exam';
  const examples = exercise.testCases.filter((tc) => !tc.isHidden);
  const firstTest = examples[0] ?? exercise.testCases[0];
  const isFunction = Boolean(firstTest?.callExpr);
  const needsInput = exercise.testCases.some((tc) => tc.stdin);

  const [code, setCode] = useState(initialCode ?? exercise.starterCode);
  const [trialInput, setTrialInput] = useState((isFunction ? firstTest?.callExpr : firstTest?.stdin) ?? '');
  const [pyStatus, setPyStatus] = useState<PyodideRuntimeStatus>('idle');
  const [running, setRunning] = useState(false);
  const [fails, setFails] = useState(earlierFails);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [trialResult, setTrialResult] = useState<PythonExecResult | null>(null);
  const [gradeReport, setGradeReport] = useState<BossGradeReport | null>(null);
  /** Bài làm ở lần chạy gần nhất: xem từng dòng phải đúng bản vừa chạy, dù đã sửa thêm trong khung code */
  const [lastRun, setLastRun] = useState({ code: '', trial: {} as Partial<BossTestCase> });
  const [watching, setWatching] = useState<LabeledProgram[] | null>(null);
  const [askReset, setAskReset] = useState(false);
  /** Đang xếp code: khung viết code được cất tạm. round tăng lên mỗi lần xếp lại từ đầu. */
  const [puzzle, setPuzzle] = useState({ open: false, round: 0, solved: false });
  const workspace = useRef<HTMLDivElement>(null);

  const pieces = useMemo(
    () => (puzzleAfter === undefined ? null : puzzleOf(exercise.solutionCode)),
    [puzzleAfter, exercise.solutionCode],
  );
  const canPuzzle = pieces !== null && !solved && fails >= (puzzleAfter ?? Infinity);
  const canSeeSolution =
    allowSolution &&
    !solved &&
    (puzzle.solved || fails >= (pieces ? FAILS_TO_SHOW_SOLUTION.withPuzzle : FAILS_TO_SHOW_SOLUTION.withoutPuzzle));

  useEffect(() => {
    const unsub = subscribePyodideStatus(setPyStatus);
    warmupPyodide();
    return unsub;
  }, []);

  const changeCode = (next: string) => {
    setCode(next);
    onCodeChange?.(next);
  };

  const reset = () => {
    setAskReset(false);
    changeCode(exercise.starterCode);
  };

  const handleTrial = async () => {
    const trial = {
      stdin: isFunction ? firstTest?.stdin : trialInput,
      callExpr: isFunction ? trialInput.trim() || undefined : undefined,
    };
    setRunning(true);
    setGradeReport(null);
    setLastRun({ code, trial });
    setTrialResult(await runPythonCode(code, { ...trial, ioFile: exercise.ioFile }));
    setRunning(false);
  };

  const watch = (test: Partial<BossTestCase>) =>
    setWatching([{ label: 'Bài làm', ...testProgram(exercise, lastRun.code, test) }]);

  const handleSubmit = async () => {
    setRunning(true);
    setTrialResult(null);
    setLastRun({ code, trial: {} });
    const report = await gradeBossCode(code, exercise);
    setGradeReport(report);
    setRunning(false);
    // Chưa chấm được vì bộ chạy Python hỏng: không tính là một lần làm sai
    if (report.systemError) return;
    const submission = { code, passedTests: report.passedCount, totalTests: exercise.testCases.length };
    if (report.allPassed) {
      onPassed?.(submission);
    } else {
      setFails((n) => n + 1);
      onFailed?.(submission);
    }
  };

  const closePuzzle = (finished: boolean) => {
    // Khung viết code phải hiện lại rồi mới cuộn tới được
    flushSync(() => setPuzzle((p) => ({ ...p, open: false, round: p.round + (finished ? 1 : 0) })));
    workspace.current?.scrollIntoView({ block: 'start' });
    workspace.current?.focus({ preventScroll: true });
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
            <span className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-3 py-1 text-xs font-black text-white">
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

      {pieces && (
        <CodePuzzle
          key={puzzle.round}
          exercise={exercise}
          pieces={pieces}
          open={puzzle.open}
          onSolved={() => setPuzzle((p) => ({ ...p, solved: true }))}
          onClose={closePuzzle}
        />
      )}

      <div ref={workspace} tabIndex={-1} className={`space-y-4 scroll-mt-20 outline-none ${puzzle.open ? 'hidden' : ''}`}>
        <div className="space-y-2">
          {isDraft && code === initialCode && (
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Đây là code bạn viết dở lần trước.</p>
          )}
          <CodeEditorBox value={code} onChange={changeCode} filename={filename} minHeightClass="min-h-[220px]" />
        </div>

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
              onClick={() => (code.trim() ? setAskReset(true) : reset())}
              disabled={running || code === exercise.starterCode}
            >
              <RotateCcw className="h-4 w-4" /> {resetLabel}
            </DuoButton>
            {loadSubmitted && !solved && code !== submittedCode && (
              <SubmittedCodeButton
                load={loadSubmitted}
                wouldLose={Boolean(code.trim()) && code !== exercise.starterCode}
                disabled={running}
                onLoaded={changeCode}
              />
            )}
            {!isExam && revealedHints < exercise.hints.length && (
              <DuoButton type="button" variant="amber" size="sm" onClick={() => setRevealedHints((h) => h + 1)}>
                <HelpCircle className="h-4 w-4" /> Gợi ý ({revealedHints}/{exercise.hints.length})
              </DuoButton>
            )}
            {canPuzzle && (
              <DuoButton type="button" variant="blue" size="sm" onClick={() => setPuzzle((p) => ({ ...p, open: true }))}>
                <Puzzle className="h-4 w-4" /> Xếp code
              </DuoButton>
            )}
            {canSeeSolution && (
              <DuoButton type="button" variant="outline" size="sm" onClick={() => setShowSolution((s) => !s)}>
                {showSolution ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showSolution ? 'Ẩn lời giải' : 'Xem lời giải'}
              </DuoButton>
            )}
            {/* Tự thử một lần hoặc xem hết gợi ý đã, còn vướng thì hỏi */}
            {!isExam && !solved && (fails > 0 || revealedHints === exercise.hints.length) && (
              <AskTeacherButton look="button" item={{ id: exercise.id, title: askTopic }} code={code} />
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <DuoButton type="button" variant="blue" disabled={running} onClick={handleTrial}>
              <Play className="h-4 w-4 fill-current" />
              {running ? 'Đang chạy...' : 'Chạy thử'}
            </DuoButton>
            {!isExam && (
              <DuoButton
                type="button"
                variant={isBoss ? 'purple' : 'green'}
                disabled={running || solved}
                onClick={handleSubmit}
              >
                {isBoss ? <Swords className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                {running ? 'Đang chấm...' : isBoss ? 'NỘP BÀI ĐẤU BOSS' : 'NỘP BÀI'}
              </DuoButton>
            )}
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

        {showSolution && canSeeSolution && (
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
            {!neverStarted(trialResult.translatedError) && (
              <WatchButton label="Xem chạy từng dòng" onClick={() => watch(lastRun.trial)} />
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
            {gradeReport.allPassed && (
              <CodeTips code={lastRun.code} unit={unit} sample={exercise.solutionCode} />
            )}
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
            <GradeResults results={gradeReport.results} ioFile={exercise.ioFile} onWatch={watch} />
          </div>
        )}
      </div>

      {watching && <StepDialog programs={watching} onClose={() => setWatching(null)} />}
      {askReset && (
        <ConfirmDialog title={`${resetLabel}?`} confirmLabel="Thay code" onConfirm={reset} onClose={() => setAskReset(false)}>
          Code đang có trong khung sẽ bị thay hết và không lấy lại được.
        </ConfirmDialog>
      )}
    </div>
  );
};
