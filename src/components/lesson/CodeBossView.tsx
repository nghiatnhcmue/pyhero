import React, { useEffect, useState } from 'react';
import { CheckCircle2, EyeOff, HelpCircle, Lightbulb, Play, RotateCcw, Swords, XCircle } from 'lucide-react';
import type { CodeBossExercise, RequiredConstruct } from '../../types/curriculum.ts';
import {
  gradeBossCode,
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type BossGradeReport,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../../lib/pyodide/pythonRunner.ts';
import { NodeCrownSword3DIcon } from '../icons/PyHeroIcons.tsx';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const CONSTRUCT_LABEL: Record<RequiredConstruct, string> = {
  for: 'vòng lặp for',
  while: 'vòng lặp while',
  if: 'câu lệnh if',
  try: 'khối try ... except',
  return: 'lệnh return',
  import: 'lệnh import',
};

interface CodeBossViewProps {
  exercise: CodeBossExercise;
  nodeId: string;
  onBossPassed: (payload: { code: string; passedTests: number; totalTests: number }) => void;
  onBossFailedAttempt: (payload: { code: string; passedTests: number; totalTests: number }) => void;
}

export const CodeBossView: React.FC<CodeBossViewProps> = ({
  exercise,
  nodeId,
  onBossPassed,
  onBossFailedAttempt,
}) => {
  const [code, setCode] = useState(exercise.starterCode);
  const [pyStatus, setPyStatus] = useState<PyodideRuntimeStatus>('idle');
  const [running, setRunning] = useState(false);
  const [revealedHints, setRevealedHints] = useState(0);
  const [quickRunResult, setQuickRunResult] = useState<PythonExecResult | null>(null);
  const [gradeReport, setGradeReport] = useState<BossGradeReport | null>(null);

  useEffect(() => {
    setCode(exercise.starterCode);
    setRevealedHints(0);
    setQuickRunResult(null);
    setGradeReport(null);
    const unsub = subscribePyodideStatus(setPyStatus);
    warmupPyodide();
    return unsub;
  }, [exercise, nodeId]);

  const handleQuickRun = async () => {
    setRunning(true);
    setGradeReport(null);
    const firstTc = exercise.testCases[0];
    const res = await runPythonCode(code, {
      stdin: firstTc?.stdin,
      callExpr: firstTc?.callExpr,
    });
    setQuickRunResult(res);
    setRunning(false);
  };

  const handleSubmitBoss = async () => {
    setRunning(true);
    setQuickRunResult(null);
    const report = await gradeBossCode(code, exercise.testCases, exercise.mustUse);
    setGradeReport(report);
    setRunning(false);
    if (report.allPassed) {
      onBossPassed({
        code,
        passedTests: report.passedCount,
        totalTests: exercise.testCases.length,
      });
    } else {
      onBossFailedAttempt({
        code,
        passedTests: report.passedCount,
        totalTests: exercise.testCases.length,
      });
    }
  };

  const statusMeta = {
    ready: { dot: 'bg-emerald-500', label: 'Python Sẵn sàng' },
    loading: { dot: 'bg-amber-400 animate-pulse', label: 'Đang tải Engine...' },
    error: { dot: 'bg-rose-500', label: 'Lỗi tải Engine' },
    idle: { dot: 'bg-slate-400', label: 'Chờ chạy' },
  }[pyStatus];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-purple-300 dark:border-purple-800 bg-purple-50/80 dark:bg-purple-950/30 p-5 space-y-3 shadow-[0_4px_0_#DDD6FE] dark:shadow-[0_4px_0_#3B0764]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-3 py-1 text-xs font-black text-white shadow-[0_2px_0_#4C1D95]">
            <NodeCrownSword3DIcon size={18} />
            <span>ẢI BOSS PYTHON THẬT</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#131F2E] border border-purple-200 dark:border-purple-800 px-3 py-1 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <span className={`h-2.5 w-2.5 rounded-full ${statusMeta.dot}`} />
            <span>{statusMeta.label}</span>
          </span>
        </div>

        <h3 className="text-lg font-black text-slate-900 dark:text-white">{exercise.title}</h3>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{exercise.prompt}</p>

        <ul className="space-y-1 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 list-disc pl-5">
          {exercise.requirements.map((req, idx) => (
            <li key={idx}>{req}</li>
          ))}
        </ul>
      </div>

      <CodeEditorBox value={code} onChange={setCode} filename={`${nodeId}.py`} minHeightClass="min-h-[220px]" />

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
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
            <DuoButton
              type="button"
              variant="amber"
              size="sm"
              onClick={() => setRevealedHints((h) => Math.min(exercise.hints.length, h + 1))}
            >
              <HelpCircle className="h-4 w-4" /> Gợi ý ({revealedHints}/{exercise.hints.length})
            </DuoButton>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <DuoButton type="button" variant="blue" disabled={running} onClick={handleQuickRun}>
            <Play className="h-4 w-4 fill-current" />
            {running ? 'Đang chạy...' : 'Chạy thử'}
          </DuoButton>
          <DuoButton type="button" variant="purple" disabled={running} onClick={handleSubmitBoss}>
            <Swords className="h-4 w-4" />
            {running ? 'Đang chấm...' : 'NỘP BÀI ĐẤU BOSS'}
          </DuoButton>
        </div>
      </div>

      {revealedHints > 0 && (
        <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-2">
          {exercise.hints.slice(0, revealedHints).map((hint, i) => (
            <div key={i} className="flex items-start gap-2 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
              <span>
                Gợi ý {i + 1}: {hint}
              </span>
            </div>
          ))}
        </div>
      )}

      {quickRunResult && (
        <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] p-4 text-slate-100 space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Kết quả Chạy thử (Test mẫu #1)
          </div>
          {quickRunResult.ok ? (
            <div className="font-mono text-sm text-emerald-300 space-y-1">
              {quickRunResult.stdout && <pre className="whitespace-pre-wrap">Output: {quickRunResult.stdout}</pre>}
              {quickRunResult.returnRepr !== null && (
                <div>Giá trị trả về (return): {quickRunResult.returnRepr}</div>
              )}
              {!quickRunResult.stdout && quickRunResult.returnRepr === null && (
                <div className="text-slate-400">(Chương trình chạy xong, không có output)</div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {quickRunResult.translatedError && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-700 p-3 text-xs sm:text-sm">
                  <div className="font-black text-rose-300">
                    {quickRunResult.translatedError.titleVi}
                    {quickRunResult.translatedError.lineNumber !== null &&
                      ` • Dòng ${quickRunResult.translatedError.lineNumber}`}
                  </div>
                  <div className="text-rose-100 mt-1">{quickRunResult.translatedError.explanationVi}</div>
                  <div className="text-amber-300 font-bold mt-1">
                    Cách sửa: {quickRunResult.translatedError.suggestionVi}
                  </div>
                </div>
              )}
              <pre className="font-mono text-xs text-rose-300 whitespace-pre-wrap overflow-x-auto">
                {quickRunResult.errorRaw}
              </pre>
            </div>
          )}
        </div>
      )}

      {gradeReport && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm font-black">
            <span>
              Kết quả chấm tự động: {gradeReport.passedCount}/{gradeReport.results.length} test đạt
            </span>
          </div>
          {gradeReport.missingConstructs.length > 0 && (
            <div className="rounded-xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
              Bài này yêu cầu dùng {gradeReport.missingConstructs.map((c) => CONSTRUCT_LABEL[c]).join(', ')}. Code của
              bạn chưa có phần đó.
            </div>
          )}
          <div className="space-y-2">
            {gradeReport.results.map((r, idx) => (
              <div
                key={r.testCase.id}
                className={`rounded-xl border-2 p-3 text-xs sm:text-sm ${
                  r.passed
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-700 dark:text-emerald-200'
                    : 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-950/40 dark:border-rose-700 dark:text-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-extrabold">
                  <span className="flex items-center gap-2">
                    {r.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                    )}
                    {r.testCase.isHidden ? `Trường hợp ẩn #${idx + 1}` : r.testCase.label}
                  </span>
                  {r.testCase.isHidden && (
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase opacity-75">
                      <EyeOff className="h-3 w-3" /> Test ẩn
                    </span>
                  )}
                </div>
                {!r.passed && (
                  <div className="mt-2 pl-6 space-y-1 font-mono text-xs">
                    {r.skipped ? (
                      <div className="font-sans font-bold">Chưa chạy vì chương trình đã bị treo ở trường hợp trước.</div>
                    ) : r.translatedError ? (
                      <div className="font-sans font-bold text-rose-700 dark:text-rose-300">
                        {r.translatedError.titleVi}
                        {r.translatedError.lineNumber !== null && ` • Dòng ${r.translatedError.lineNumber}`}.{' '}
                        {r.translatedError.suggestionVi}
                      </div>
                    ) : r.testCase.isHidden ? (
                      <div className="font-sans font-bold">
                        Kết quả chưa đúng. {r.testCase.hintVi ?? 'Hãy tự thử thêm các giá trị đặc biệt.'}
                      </div>
                    ) : (
                      <>
                        {r.testCase.expectedStdout !== undefined && (
                          <div>
                            Mong đợi:
                            <pre className="font-bold whitespace-pre-wrap">{r.testCase.expectedStdout}</pre>
                            Thực tế:
                            <pre className="font-bold whitespace-pre-wrap">{r.actualStdout || '(trống)'}</pre>
                          </div>
                        )}
                        {r.testCase.expectedReturnRepr !== undefined && (
                          <div>
                            Mong đợi return: <span className="font-bold">{r.testCase.expectedReturnRepr}</span> | Thực tế:{' '}
                            <span className="font-bold">{r.actualReturnRepr ?? 'None'}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
