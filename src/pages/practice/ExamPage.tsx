import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { getUnitById } from '../../data/curriculum/index.ts';
import { previewItemXp, type ItemAttempt } from '../../lib/engine/learningState.ts';
import { itemXp } from '../../lib/engine/progress.ts';
import { shuffled } from '../../lib/engine/shuffle.ts';
import { useCountdown, useKeyDown, useUnitScope } from '../../lib/games/hooks.ts';
import { loadBankPool, rememberSeen } from '../../lib/games/questions.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import {
  EXAM_FORMS,
  buildExam,
  formatPoints,
  scoreExam,
  type ExamForm,
  type ExamPaper,
  type ExamScore,
  type TaskGrade,
} from '../../lib/practice/exam.ts';
import { CERTIFICATE_POINTS, COURSE_PARTS, partResult, unitRange, type CoursePart } from '../../lib/practice/parts.ts';
import { gradeBossCode, warmupPyodide } from '../../lib/pyodide/pythonRunner.ts';
import { safeInternalPath } from '../../lib/safePath.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Exam3DIcon } from '../../components/icons/GameIcons.tsx';
import { GameFrame, PANEL, StatChip } from '../../components/games/GameFrame.tsx';
import { GameOver, MissedList } from '../../components/games/GameOver.tsx';
import { GameStart, ScopeSelect } from '../../components/games/GameStart.tsx';
import { LoadFailed } from '../../components/games/LoadFailed.tsx';
import { AnswerGrid, QuestionBody } from '../../components/games/QuestionCard.tsx';
import { CodeBossView } from '../../components/lesson/CodeBossView.tsx';
import { CertificateDialog } from '../../components/progress/Certificate.tsx';
import { Dialog } from '../../components/ui/Dialog.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../../components/ui/MacCodeWindow.tsx';

const INFO = practiceInfo('exam');
/** Đề lấy câu từ nhiều nhất chừng này Unit, để không phải tải cả Kho bài */
const MAX_UNITS = 8;

/** Thẻ chọn loại đề, chọn phần tổng ôn */
const ChoiceCard: React.FC<{ on: boolean; title: string; note: string; onPick: () => void; className?: string }> = ({
  on,
  title,
  note,
  onPick,
  className = '',
}) => (
  <button
    type="button"
    role="radio"
    aria-checked={on}
    onClick={onPick}
    className={`rounded-2xl border-2 p-3.5 text-left cursor-pointer ${
      on ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726]'
    } ${className}`}
  >
    <span className="block text-sm font-black">{title}</span>
    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{note}</span>
  </button>
);

const clockText = (seconds: number): string => {
  const s = Math.ceil(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const ExamPage: React.FC = () => {
  const { state, finishGame, recordItemAttempt, recordAnswers } = useAppStore();
  const { scope, setScope, unitIds, learned } = useUnitScope();
  const [params] = useSearchParams();
  const backTo = safeInternalPath(params.get('back'), '/practice');
  const [phase, setPhase] = useState<'start' | 'play' | 'grading' | 'over'>('start');
  const [status, setStatus] = useState<'idle' | 'loading' | 'failed'>('idle');
  const [plainForm, setPlainForm] = useState<ExamForm>(EXAM_FORMS[0]);
  /** Đang chọn tổng ôn phần nào, null nếu thi đề thường */
  const [part, setPart] = useState<CoursePart | null>(() => COURSE_PARTS.find((p) => p.id === params.get('part')) ?? null);
  const form = part?.form ?? plainForm;
  const [showingCertificate, setShowingCertificate] = useState(false);
  const [paper, setPaper] = useState<ExamPaper | null>(null);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [flags, setFlags] = useState<number[]>([]);
  /** Vị trí đang xem: hết câu hỏi thì tới các bài viết code */
  const [at, setAt] = useState(0);
  const [asking, setAsking] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [score, setScore] = useState<ExamScore | null>(null);
  const [grades, setGrades] = useState<Array<TaskGrade | null>>([]);
  const [outcome, setOutcome] = useState({ xp: 0, isRecord: false, used: 0 });
  const codes = useRef<string[]>([]);
  const startedAt = useRef(0);
  // Trang có khung soạn code nên chỉ vẽ lại đồng hồ hai lần mỗi giây
  const clock = useCountdown(() => void submit(), 500);

  const questionCount = paper?.questions.length ?? 0;
  const total = questionCount + (paper?.tasks.length ?? 0);
  const question = paper?.questions[at];
  const task = paper?.tasks[at - questionCount];
  const isDone = (i: number) =>
    i < questionCount
      ? answers[i] !== null
      : codes.current[i - questionCount].trim() !== (paper?.tasks[i - questionCount].exercise.starterCode ?? '').trim();
  const left = Array.from({ length: total }, (_, i) => i).filter((i) => !isDone(i)).length;

  const start = async () => {
    setStatus('loading');
    try {
      const partUnits = part?.units.map((unit) => unit.id) ?? [];
      const pool = await loadBankPool(part ? partUnits : shuffled(unitIds).slice(0, MAX_UNITS));
      const next = buildExam(pool, form, Math.random, partUnits);
      codes.current = next.tasks.map((t) => t.exercise.starterCode);
      setPaper(next);
      setAnswers(next.questions.map(() => null));
      setFlags([]);
      setAt(0);
      setGradeError(null);
      setStatus('idle');
      setPhase('play');
      startedAt.current = performance.now();
      clock.start(form.minutes * 60);
      if (next.tasks.length > 0) warmupPyodide();
    } catch {
      setStatus('failed');
    }
  };

  const submit = async () => {
    if (!paper) return;
    clock.stop();
    setAsking(false);
    setGradeError(null);
    setPhase('grading');
    const used = Math.min(form.minutes * 60, (performance.now() - startedAt.current) / 1000);
    const taskGrades: Array<TaskGrade | null> = [];
    for (const [i, { exercise }] of paper.tasks.entries()) {
      const code = codes.current[i];
      if (!code.trim() || code.trim() === exercise.starterCode.trim()) {
        taskGrades.push(null);
        continue;
      }
      const report = await gradeBossCode(code, exercise);
      if (report.systemError) {
        setGradeError(report.systemError);
        return;
      }
      // Dùng sai yêu cầu của đề thì dù ra đúng kết quả cũng chưa đạt
      const keepsRules = report.missingConstructs.length === 0 && report.brokenRules.length === 0;
      taskGrades.push({ passed: keepsRules ? report.passedCount : 0, total: report.results.length });
    }

    const attempts: ItemAttempt[] = [
      ...paper.questions.flatMap((q, i) =>
        answers[i] === null
          ? []
          : [
              {
                itemId: q.id,
                passed: answers[i] === q.correctIndex,
                passedTests: answers[i] === q.correctIndex ? 1 : 0,
                totalTests: 1,
                xp: itemXp(false, q.level),
              },
            ],
      ),
      ...paper.tasks.flatMap(({ exercise, level }, i) => {
        const grade = taskGrades[i];
        return grade
          ? [
              {
                itemId: exercise.id,
                passed: grade.passed === grade.total,
                passedTests: grade.passed,
                totalTests: grade.total,
                code: codes.current[i],
                xp: itemXp(true, level),
              },
            ]
          : [];
      }),
    ];
    const xp = attempts.reduce((sum, a) => sum + previewItemXp(state, a), 0);
    attempts.forEach(recordItemAttempt);
    recordAnswers(
      paper.questions.flatMap((q, i) =>
        answers[i] === null ? [] : [{ exercise: q.exercise, right: answers[i] === q.correctIndex }],
      ),
    );
    const result = scoreExam(paper, answers, taskGrades);
    rememberSeen(paper.questions.map((q) => q.id));
    const { isRecord } = finishGame({ key: `exam:${form.id}`, score: Math.round(result.total * 10), xp: 0 });
    setGrades(taskGrades);
    setScore(result);
    setOutcome({ xp, isRecord, used });
    setPhase('over');
  };

  const go = (i: number) => {
    setAt(Math.max(0, Math.min(total - 1, i)));
    window.scrollTo({ top: 0 });
  };

  useKeyDown((e) => {
    if (phase !== 'play' || asking) return;
    if (question && /^[1-4]$/.test(e.key)) setAnswers(answers.map((a, i) => (i === at ? Number(e.key) - 1 : a)));
    if (e.key === 'ArrowRight' || e.key === 'Enter') go(at + 1);
    if (e.key === 'ArrowLeft') go(at - 1);
  });

  // Đang làm dở mà lỡ tay đóng trang thì trình duyệt hỏi lại
  useEffect(() => {
    if (phase !== 'play') return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [phase]);

  const best = state.activity.games[`exam:${form.id}`]?.best;
  const partBest = part && partResult(state.activity, part);
  return (
    <GameFrame
      title={phase === 'start' ? INFO.title : form.title}
      backTo={backTo}
      width={phase === 'play' ? 'wide' : 'narrow'}
      stats={
        phase === 'play' && (
          <StatChip tone={clock.left < 60 ? 'rose' : 'sky'} label="Thời gian còn lại">
            {clockText(clock.left)}
          </StatChip>
        )
      }
    >
      {phase === 'start' && (
        <GameStart
          {...INFO}
          icon={<Exam3DIcon size={48} />}
          best={best === undefined ? undefined : `Điểm cao nhất của ${form.title.toLowerCase()}: ${formatPoints(best / 10)}`}
          loading={status === 'loading'}
          startLabel="PHÁT ĐỀ"
          showXpNote={false}
          onStart={() => void start()}
        >
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Loại đề">
            {EXAM_FORMS.map((f) => (
              <ChoiceCard
                key={f.id}
                on={!part && plainForm.id === f.id}
                title={f.title}
                note={`${f.questions} câu trắc nghiệm${f.tasks > 0 ? `, ${f.tasks} bài viết code` : ''}`}
                onPick={() => {
                  setPart(null);
                  setPlainForm(f);
                }}
              />
            ))}
            <ChoiceCard
              on={part !== null}
              title="Tổng ôn từng phần"
              note={`Đề 45 phút, hỏi đủ mọi Unit của phần đó. Từ ${CERTIFICATE_POINTS} điểm có giấy chứng nhận.`}
              onPick={() => setPart(part ?? COURSE_PARTS[0])}
              className="col-span-2"
            />
          </div>
          {part ? (
            <div className="space-y-2" role="radiogroup" aria-label="Phần cần tổng ôn">
              {COURSE_PARTS.map((p) => (
                <ChoiceCard
                  key={p.id}
                  on={p.id === part.id}
                  title={`Phần ${p.id}: ${p.title}`}
                  note={unitRange(p)}
                  onPick={() => setPart(p)}
                  className="w-full"
                />
              ))}
            </div>
          ) : (
            <ScopeSelect scope={scope} learnedCount={learned.length} onChange={setScope} label="Nội dung thi" />
          )}
          {partBest?.certified && (
            <DuoButton variant="outline" fullWidth onClick={() => setShowingCertificate(true)}>
              Xem giấy chứng nhận
            </DuoButton>
          )}
          {status === 'failed' && <LoadFailed />}
        </GameStart>
      )}

      {phase === 'play' && paper && (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8 space-y-6 lg:space-y-0 items-start">
          <div className="space-y-5 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-black text-slate-600 dark:text-slate-300">
                {question ? `Câu ${at + 1}` : `Bài viết code ${at - questionCount + 1}`} (
                {formatPoints(question ? form.pointsPerQuestion : form.pointsPerTask)} điểm)
              </h2>
              <button
                type="button"
                aria-pressed={flags.includes(at)}
                onClick={() => setFlags(flags.includes(at) ? flags.filter((f) => f !== at) : [...flags, at])}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black cursor-pointer ${
                  flags.includes(at)
                    ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Flag className="h-4 w-4" /> {flags.includes(at) ? 'Đã đánh dấu' : 'Xem lại sau'}
              </button>
            </div>

            {question && (
              <div key={question.id} className="space-y-5">
                <QuestionBody
                  question={question}
                  fill={answers[at] === null ? undefined : question.options[answers[at]]}
                />
                <AnswerGrid
                  options={question.options}
                  mono={question.mono}
                  picked={null}
                  chosen={answers[at]}
                  onPick={(i) => setAnswers(answers.map((a, k) => (k === at ? i : a)))}
                />
              </div>
            )}
            {task && (
              <CodeBossView
                key={task.exercise.id}
                exercise={task.exercise}
                variant="exam"
                filename={`${task.exercise.ioFile ?? 'bai_lam'}.py`}
                initialCode={codes.current[at - questionCount]}
                solved={false}
                allowSolution={false}
                onCodeChange={(code) => {
                  codes.current[at - questionCount] = code;
                }}
              />
            )}

            <div className="flex justify-between gap-3">
              <DuoButton variant="outline" disabled={at === 0} onClick={() => go(at - 1)}>
                <ArrowLeft className="h-4 w-4" /> Câu trước
              </DuoButton>
              {at < total - 1 ? (
                <DuoButton variant="blue" onClick={() => go(at + 1)}>
                  Câu sau <ArrowRight className="h-4 w-4" />
                </DuoButton>
              ) : (
                <DuoButton variant="green" onClick={() => setAsking(true)}>
                  NỘP BÀI
                </DuoButton>
              )}
            </div>
          </div>

          <aside className={`p-5 space-y-4 lg:sticky lg:top-20 ${PANEL}`}>
            <h2 className="text-sm font-black">Các câu trong đề</h2>
            <ol className="grid grid-cols-8 lg:grid-cols-5 gap-2">
              {Array.from({ length: total }, (_, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === at ? 'true' : undefined}
                    aria-label={`${i < questionCount ? `Câu ${i + 1}` : `Bài viết code ${i - questionCount + 1}`}, ${
                      isDone(i) ? 'đã làm' : 'chưa làm'
                    }${flags.includes(i) ? ', cần xem lại' : ''}`}
                    className={`relative h-9 w-full rounded-xl border-2 text-xs font-black tabular-nums cursor-pointer ${
                      isDone(i)
                        ? 'border-sky-700 bg-sky-700 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726]'
                    } ${i === at ? 'ring-2 ring-offset-2 ring-sky-400 dark:ring-offset-[#131F2E]' : ''}`}
                  >
                    {i < questionCount ? i + 1 : `C${i - questionCount + 1}`}
                    {flags.includes(i) && (
                      <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white dark:border-[#131F2E] bg-amber-500" />
                    )}
                  </button>
                </li>
              ))}
            </ol>
            <DuoButton variant="green" fullWidth onClick={() => setAsking(true)}>
              NỘP BÀI
            </DuoButton>
          </aside>
        </div>
      )}

      {asking && (
        <Dialog label="Nộp bài" onClose={() => setAsking(false)} className="max-w-sm p-6 space-y-4">
          <h2 className="text-lg font-black">Nộp bài?</h2>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {left > 0 ? `Còn ${left} câu chưa làm.` : 'Bạn đã làm hết các câu.'} Nộp rồi thì không sửa được nữa.
          </p>
          <div className="flex gap-3">
            <DuoButton variant="outline" fullWidth onClick={() => setAsking(false)}>
              Làm tiếp
            </DuoButton>
            <DuoButton variant="green" fullWidth onClick={() => void submit()}>
              Nộp bài
            </DuoButton>
          </div>
        </Dialog>
      )}

      {phase === 'grading' && (
        <div className="py-16 text-center space-y-4" role="status">
          {gradeError ? (
            <>
              <p className="text-sm font-bold">Chưa chấm được phần viết code: {gradeError} Bài làm của bạn vẫn còn đây.</p>
              <DuoButton variant="green" onClick={() => void submit()}>
                Chấm lại
              </DuoButton>
            </>
          ) : (
            <p className="text-base font-black">Đang chấm bài…</p>
          )}
        </div>
      )}

      {phase === 'over' && paper && score && (
        <GameOver
          title={`${formatPoints(score.total)} điểm`}
          mood={score.total >= 5 ? 'cheering' : 'encouraging'}
          celebrate={score.total >= 8}
          isRecord={outcome.isRecord}
          stats={[
            { label: 'Câu đúng', value: `${score.correct}/${questionCount}` },
            ...(paper.tasks.length > 0
              ? [{ label: 'Điểm viết code', value: formatPoints(Number(score.taskPoints.reduce((a, b) => a + b, 0).toFixed(2))) }]
              : []),
            { label: 'Thời gian', value: clockText(outcome.used) },
          ]}
          xp={outcome.xp}
          next={
            part && score.total >= CERTIFICATE_POINTS
              ? { label: 'XEM GIẤY CHỨNG NHẬN', onClick: () => setShowingCertificate(true) }
              : undefined
          }
          replayLabel="ĐỀ KHÁC"
          onReplay={() => void start()}
          backTo={backTo}
          backLabel={backTo === '/practice' ? 'Cách luyện khác' : 'Quay lại'}
        >
          {outcome.used >= form.minutes * 60 && (
            <p className="text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
              Hết giờ nên máy đã tự nộp bài.{left > 0 && ` Còn ${left} ${paper.tasks.length > 0 ? 'câu hoặc bài' : 'câu'} chưa kịp làm.`}
            </p>
          )}
          {part && score.total < CERTIFICATE_POINTS && (
            <p className="text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
              Từ {CERTIFICATE_POINTS} điểm thì có giấy chứng nhận. Xem lại các câu dưới đây rồi thử đề khác nhé.
            </p>
          )}
          {paper.tasks.length > 0 && (
            <div className={`p-5 space-y-3 ${PANEL}`}>
              <h2 className="text-base font-black">Phần viết code</h2>
              {paper.tasks.map(({ exercise }, i) => (
                <details
                  key={exercise.id}
                  className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3.5"
                >
                  <summary className="cursor-pointer text-sm font-bold">
                    {exercise.title}: {grades[i] ? `đạt ${grades[i].passed}/${grades[i].total} test` : 'chưa làm'},{' '}
                    {formatPoints(score.taskPoints[i])} điểm
                  </summary>
                  <div className="mt-3 space-y-3">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{exercise.explanationVi}</p>
                    <MacCodeWindow filename="loi_giai.py" code={exercise.solutionCode} />
                  </div>
                </details>
              ))}
            </div>
          )}
          <MissedList
            missed={paper.questions.flatMap((q, i) => (answers[i] === q.correctIndex ? [] : [{ question: q, picked: answers[i] }]))}
          />
          <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            Đề lấy từ {[...new Set(paper.questions.map((q) => getUnitById(q.unitId)?.number))].sort((a, b) => a! - b!).map((n) => `Unit ${n}`).join(', ')}.
          </p>
        </GameOver>
      )}

      {showingCertificate && part && partBest && (
        <CertificateDialog part={part} result={partBest} onClose={() => setShowingCertificate(false)} />
      )}
    </GameFrame>
  );
};
