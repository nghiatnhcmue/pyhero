// Phòng thi của mục Đội tuyển: tính giờ, nhiều bài, gõ code hoặc nộp tệp .py theo tên bài như Themis.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Clock, FileUp, Flag, Loader2, Play, Send, Upload } from 'lucide-react';
import type { ContestSet } from '../../data/contest/types.ts';
import { CONTEST_KIND_LABEL } from '../../data/contest/types.ts';
import { gradeExamSubmission } from '../../lib/contest/examGrader.ts';
import {
  addAutoSubmission,
  addSubmission,
  deadlineOf,
  finishAttempt,
  hasPendingCode,
  isAssignedAttempt,
  loadContestStore,
  minutesSinceStart,
  newAttempt,
  saveContestStore,
  setCode,
  standingsOf,
  type ContestStore,
  type ExamAttempt,
} from '../../lib/contest/examStore.ts';
import {
  cleanUploadedCode,
  examTotals,
  formatClock,
  icpcProblemResult,
  ICPC_WRONG_PENALTY_MIN,
  planUpload,
  problemOiScore,
  type UploadPlan,
} from '../../lib/contest/scoring.ts';
import {
  normalizeOutput,
  runPythonCode,
  subscribePyodideStatus,
  warmupPyodide,
  type PyodideRuntimeStatus,
  type PythonExecResult,
} from '../../lib/pyodide/pythonRunner.ts';
import { formatDateTime } from '../../lib/dates.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { CodeEditorBox } from '../ui/CodeEditorBox.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import {
  buildProblemViews,
  exampleTests,
  formatPoints,
  ProblemStatement,
  problemTitle,
  VerdictChip,
  VerdictLegend,
  type ProblemView,
} from './contestUi.tsx';

export interface ExamRoomProps {
  set: ContestSet;
  items: Map<string, CodeBossExercise>;
  /** Mã tài khoản, để máy dùng chung không lẫn bài của nhau */
  owner: string;
  onExit: () => void;
  /** Gọi sau khi lưu lượt thi vào lịch sử */
  onFinished: (attemptId: string) => void;
  /** Chuyển sang bộ đề đang làm dở */
  onOpenSet: (setId: string) => void;
  /** Đề giáo viên giao cho lớp: giờ bắt đầu lấy từ máy chủ, kết quả gửi lên sau mỗi lần nộp */
  assignment?: ExamAssignmentBinding;
}

export interface ExamAssignmentBinding {
  opensAt: string | null;
  closesAt: string | null;
  hideResults: boolean;
  /** Đã bắt đầu trên máy chủ (có thể ở máy khác): đồng hồ tính từ lúc đó */
  serverStartedAt: string | null;
  /** Giờ máy chủ trừ giờ máy này (ms): máy phòng học hay để sai giờ */
  clockSkewMs: number;
  /** Giờ bắt đầu do máy chủ ghi và giờ đóng đề, đã đổi sang đồng hồ của máy này */
  start: () => Promise<{ startedAt: number; closesAt?: number }>;
  /** Gửi kết quả hiện tại lên lớp */
  sync: (attempt: ExamAttempt) => Promise<void>;
}

interface GradeJob {
  index: number;
  code: string;
  /** Thời điểm bấm nộp: tính phút nộp theo lúc này chứ không theo lúc chấm xong */
  at: number;
  attemptId: string;
  /** Code chưa nộp mà phòng thi tự nộp lúc kết thúc */
  auto?: boolean;
}

interface TrialState {
  index: number;
  running: boolean;
  res?: PythonExecResult;
  input: string;
}

const PANEL = 'rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]';

/**
 * Phòng thi đang mở. Học sinh rời trang lúc đang chấm thì kết quả được ghi vào phòng thi mở lại sau đó,
 * hoặc ghi thẳng vào bộ nhớ nếu chưa mở lại.
 */
let updateOpenRoom: ((change: (s: ContestStore) => ContestStore) => void) | null = null;

function starterFor(view: ProblemView): string {
  if (view.item) return view.item.starterCode;
  return '# Đọc dữ liệu vào, in kết quả ra màn hình\n';
}

export const ExamRoom: React.FC<ExamRoomProps> = ({ set, items, owner, onExit, onFinished, onOpenSet, assignment }) => {
  const views = useMemo(() => buildProblemViews(set, items), [set, items]);
  const [store, setStore] = useState(() => loadContestStore(owner));
  const latestStore = useRef(store);
  latestStore.current = store;

  const attempt = store.active && store.active.setId === set.id ? store.active : null;
  const otherActive = store.active && store.active.setId !== set.id ? store.active : null;

  const [current, setCurrent] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [pyStatus, setPyStatus] = useState<PyodideRuntimeStatus>('idle');
  const [hideResults, setHideResults] = useState(false);
  const [grading, setGrading] = useState<{ index: number; done: number; total: number } | null>(null);
  const [queued, setQueued] = useState<number[]>([]);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [uploadReport, setUploadReport] = useState<(UploadPlan & { graded: string[] }) | null>(null);
  const [trial, setTrial] = useState<TrialState | null>(null);
  const [trialInputs, setTrialInputs] = useState<Record<number, string>>({});
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [finishRequested, setFinishRequested] = useState(false);
  /** Bộ chạy Python hỏng đúng lúc chấm nốt: chờ học sinh chọn chấm lại hay lưu luôn */
  const [autoError, setAutoError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [starting, setStarting] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lưu sau mỗi lần sửa (gộp các phím gõ liên tiếp), và lưu ngay khi rời trang
  useEffect(() => {
    const t = window.setTimeout(() => saveContestStore(owner, store), 400);
    return () => window.clearTimeout(t);
  }, [owner, store]);
  useEffect(() => {
    const flush = () => saveContestStore(owner, latestStore.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [owner]);

  useEffect(() => subscribePyodideStatus(setPyStatus), []);
  useEffect(() => {
    warmupPyodide();
  }, []);

  // Đề được giao: màn hình trước khi thi cũng cần đồng hồ, để biết lúc đề mở hoặc đóng
  const needClock = Boolean(attempt || assignment);
  useEffect(() => {
    if (!needClock) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [needClock]);

  const deadline = attempt ? deadlineOf(attempt) : 0;
  const remainingMs = attempt ? deadline - now : 0;
  const timeUp = Boolean(attempt) && remainingMs <= 0;
  const locked = timeUp || finishRequested;

  const updateAttempt = useCallback((fn: (a: ExamAttempt) => ExamAttempt) => {
    setStore((s) => (s.active ? { ...s, active: fn(s.active) } : s));
  }, []);
  useEffect(() => {
    updateOpenRoom = setStore;
    return () => {
      if (updateOpenRoom === setStore) updateOpenRoom = null;
    };
  }, []);

  // ===== Hàng đợi chấm: chấm lần lượt, mỗi bài chỉ giữ lần nộp mới nhất đang chờ =====
  const queueRef = useRef<GradeJob[]>([]);
  const runningRef = useRef(false);
  const viewsRef = useRef(views);
  viewsRef.current = views;

  const pump = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    try {
      while (queueRef.current.length > 0) {
        const job = queueRef.current.shift()!;
        setQueued(queueRef.current.map((j) => j.index));
        const item = viewsRef.current[job.index]?.item;
        if (!item) continue;
        setGrading({ index: job.index, done: 0, total: item.testCases.length });
        const r = await gradeExamSubmission(job.code, item, (done, total) => setGrading({ index: job.index, done, total }));
        if (r.systemError) {
          if (job.auto) {
            queueRef.current = [];
            setQueued([]);
            setAutoError(r.systemError);
            break;
          }
          setNotice({ tone: 'error', text: `Chưa chấm được ${problemTitle(set.problems[job.index])}: ${r.systemError} Lần nộp này không bị tính.` });
          continue;
        }
        const record = (s: ContestStore): ContestStore => {
          if (s.active?.id !== job.attemptId) return s;
          const sub = {
            atMin: minutesSinceStart(s.active, job.at),
            passed: r.passed,
            total: r.total,
            share: r.share,
            verdicts: r.results.map((x) => x.verdict),
            results: r.results,
          };
          const add = job.auto ? addAutoSubmission : addSubmission;
          return { ...s, active: add(s.active, job.index, job.code, sub) };
        };
        if (updateOpenRoom) updateOpenRoom(record);
        else saveContestStore(owner, record(loadContestStore(owner)));
      }
    } finally {
      runningRef.current = false;
      setGrading(null);
    }
  }, [set, owner]);

  const enqueue = useCallback(
    (jobs: GradeJob[]) => {
      const idx = new Set(jobs.map((j) => j.index));
      queueRef.current = [...queueRef.current.filter((j) => !idx.has(j.index)), ...jobs];
      setQueued(queueRef.current.map((j) => j.index));
      void pump();
    },
    [pump],
  );

  const busy = grading !== null || queued.length > 0;

  // Đề được giao: gửi kết quả lên lớp sau mỗi lần nộp được chấm xong
  const submissionCount = attempt ? Object.values(attempt.problems).reduce((n, p) => n + p.submissions.length, 0) : 0;
  const syncedCount = useRef(0);
  const syncChain = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => {
    if (!assignment || submissionCount === 0 || submissionCount === syncedCount.current) return;
    const a = latestStore.current.active;
    if (!a) return;
    syncedCount.current = submissionCount;
    // Gửi lần lượt, để lần gửi trước tới muộn không đè lên kết quả mới hơn
    syncChain.current = syncChain.current
      .then(() => assignment.sync(a))
      .then(
        () => setSyncError(null),
        (err: Error) => {
          // Lần nộp sau hoặc lúc kết thúc sẽ gửi lại
          syncedCount.current = -1;
          setSyncError(err.message);
        },
      );
  }, [assignment, submissionCount]);

  const pendingViews = attempt ? views.filter((v) => v.item && hasPendingCode(attempt, v.index, starterFor(v))) : [];

  const finish = () => {
    const s = latestStore.current;
    if (!s.active) return;
    const id = s.active.id;
    const next = finishAttempt(s, s.active);
    latestStore.current = next;
    saveContestStore(owner, next);
    setStore(next);
    setFinishRequested(false);
    setAutoError(null);
    onFinished(id);
  };

  // Hết giờ hoặc bấm kết thúc: nộp nốt code chưa nộp, chờ chấm xong hết rồi mới lưu
  const autoSentFor = useRef<string | null>(null);
  useEffect(() => {
    if (!attempt || !locked || busy || autoError) return;
    if (runningRef.current || queueRef.current.length > 0) return;
    if (autoSentFor.current !== attempt.id) {
      autoSentFor.current = attempt.id;
      if (pendingViews.length > 0) {
        const at = Math.min(Date.now(), deadline);
        enqueue(
          pendingViews.map((v) => ({
            index: v.index,
            code: attempt.problems[String(v.index)].code,
            at,
            attemptId: attempt.id,
            auto: true,
          })),
        );
        return;
      }
    }
    finish();
  });

  // ===== Bắt đầu =====
  const start = async () => {
    let startedAt = Date.now();
    let closesAt: number | undefined;
    if (assignment) {
      setStarting(true);
      setNotice(null);
      try {
        ({ startedAt, closesAt } = await assignment.start());
      } catch (err) {
        setNotice({ tone: 'error', text: (err as Error).message });
        return;
      } finally {
        setStarting(false);
      }
    }
    let base = latestStore.current;
    if (base.active) base = finishAttempt(base, base.active);
    const a = newAttempt(set, assignment ? assignment.hideResults : hideResults, (i) => starterFor(views[i]), startedAt, closesAt);
    const next = { ...base, active: assignment ? { ...a, set } : a };
    saveContestStore(owner, next);
    setStore(next);
    setNow(Date.now());
    setCurrent(views.findIndex((v) => v.item) >= 0 ? views.findIndex((v) => v.item) : 0);
  };

  // ===== Nộp tệp =====
  const handleFiles = async (list: FileList | File[]) => {
    if (!attempt || locked) return;
    const files = Array.from(list);
    if (files.length === 0) return;
    const plan = planUpload(
      files.map((f) => ({ name: f.name, size: f.size })),
      views,
    );
    const at = Date.now();
    const loaded = await Promise.all(
      plan.matched.map(async (m) => {
        const file = files.find((f) => f.name === m.fileName)!;
        return { ...m, code: cleanUploadedCode(await file.text()) };
      }),
    );
    updateAttempt((a) => loaded.reduce((acc, m) => setCode(acc, m.problemIndex, m.code), a));
    const jobs = loaded
      .filter((m) => views[m.problemIndex].item)
      .map((m) => ({ index: m.problemIndex, code: m.code, at, attemptId: attempt.id }));
    enqueue(jobs);
    setUploadReport({ ...plan, graded: jobs.map((j) => views[j.index].ref.label) });
    if (loaded.length > 0) setCurrent(loaded[0].problemIndex);
  };

  const submitCurrent = () => {
    if (!attempt || locked) return;
    const code = attempt.problems[String(current)]?.code ?? '';
    if (!code.trim()) {
      setNotice({ tone: 'error', text: 'Bài làm đang trống.' });
      return;
    }
    setNotice(null);
    enqueue([{ index: current, code, at: Date.now(), attemptId: attempt.id }]);
  };

  const view = views[current];
  const code = attempt?.problems[String(current)]?.code ?? '';
  const examples = exampleTests(view?.item);
  const trialInput = trialInputs[current] ?? examples[0]?.stdin ?? '';

  const trialSeq = useRef(0);
  const runTrial = async () => {
    // Ctrl+Enter vẫn gọi được khi nút đang khóa
    if (!view || (trial?.running && trial.index === current)) return;
    const input = trialInput;
    const seq = (trialSeq.current += 1);
    setTrial({ index: current, running: true, input });
    const res = await runPythonCode(code, { stdin: input, ioFile: view.ioFile, timeoutMs: 5000 });
    // Đã sang bài khác chạy thử thì bỏ kết quả cũ
    if (trialSeq.current === seq) setTrial({ index: current, running: false, res, input });
  };

  const standings = attempt ? standingsOf(set, attempt) : [];
  const totals = examTotals(set.scoring, standings);

  // ===== Màn hình trước khi thi =====
  if (!attempt) {
    const gradedViews = views.filter((v) => v.item);
    const nowMs = now + (assignment?.clockSkewMs ?? 0);
    const notOpen = Boolean(assignment?.opensAt && nowMs < Date.parse(assignment.opensAt));
    const closed = Boolean(assignment?.closesAt && nowMs >= Date.parse(assignment.closesAt));
    const resumeElsewhere = Boolean(assignment?.serverStartedAt);
    // Bỏ dở đề giáo viên giao thì kết quả cuối không được gửi, nên phải quay lại kết thúc hẳn đề đó trước
    const otherIsAssigned = Boolean(otherActive && isAssignedAttempt(otherActive));
    const canStart = gradedViews.length > 0 && !notOpen && (!closed || resumeElsewhere) && !starting && !otherIsAssigned;
    return (
      <div className="space-y-5">
        <div className={`${PANEL} p-5 sm:p-6 space-y-4`}>
          <div>
            <div className="text-xs font-black uppercase text-violet-600 dark:text-violet-400">{CONTEST_KIND_LABEL[set.kind]}</div>
            <h1 className="text-2xl font-black mt-0.5">{set.title}</h1>
            {set.note && <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">{set.note}</p>}
          </div>
          {assignment && (
            <div className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-3 text-sm font-bold space-y-1">
              <div>Đề giáo viên giao cho lớp. Kết quả được gửi lên để giáo viên xem bảng điểm.</div>
              <div className="font-semibold">
                {assignment.opensAt ? `Mở lúc ${formatDateTime(assignment.opensAt)}` : 'Mở ngay'}
                {assignment.closesAt ? ` • đóng lúc ${formatDateTime(assignment.closesAt)}` : ' • không hạn đóng'}. Đồng hồ chạy từ lúc bấm bắt đầu
                {assignment.closesAt ? ' và dừng khi đề đóng, tùy cái nào đến trước' : ''}.
              </div>
              {resumeElsewhere && (
                <div className="text-amber-700 dark:text-amber-300">
                  Bạn đã bắt đầu lúc {formatDateTime(assignment.serverStartedAt!)}, có thể trên máy khác. Đồng hồ vẫn tính từ lúc đó; bài làm ở máy kia không chuyển sang đây.
                </div>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            {[
              ['Thời gian', `${set.durationMin} phút`],
              ['Số bài', String(set.problems.length)],
              ['Chấm trong PyHero', `${gradedViews.length}/${set.problems.length}`],
              ['Cách tính điểm', set.scoring === 'oi' ? 'Theo test (OI)' : 'ICPC'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5">
                <div className="text-2xs font-black uppercase text-slate-500 dark:text-slate-400">{k}</div>
                <div className="text-base font-black mt-0.5">{v}</div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <p>
              Đặt tên tệp bài làm theo tên bài trong bảng dưới. Bạn nộp được nhiều tệp .py cùng lúc (chọn tệp hoặc kéo thả vào phòng thi);
              mỗi tệp tự vào đúng bài theo tên, không phân biệt chữ hoa, chữ thường. Gõ code ngay trên trang cũng được.
            </p>
            {set.scoring === 'oi' ? (
              <p>
                Đúng test nào được điểm test đó. Các test của một bài bằng điểm nhau, trừ khi đề ghi cách chia điểm khác. Điểm của bài tính theo lần nộp cuối cùng,
                như khi chấm bài thi.
              </p>
            ) : (
              <p>
                Chỉ bài đúng mọi test mới được tính. Hòa số bài thì xét tổng thời gian: phút nộp đúng, cộng {ICPC_WRONG_PENALTY_MIN} phút cho mỗi lần nộp sai trước đó.
              </p>
            )}
            <p>
              Trong giờ thi không có gợi ý và lời giải. Khi hết giờ hoặc bạn bấm kết thúc, code chưa nộp được chấm luôn và chỉ tính nếu cao điểm hơn lần nộp cuối.
              Sau đó bạn xem lại từng test, gợi ý và lời giải mẫu.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-2xs uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-1.5 pr-3">Bài</th>
                  <th className="py-1.5 pr-3">Tệp bài làm</th>
                  <th className="py-1.5 pr-3">Dữ liệu vào → kết quả</th>
                  <th className="py-1.5">Điểm</th>
                </tr>
              </thead>
              <tbody>
                {views.map((v) => (
                  <tr key={v.index} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="py-1.5 pr-3 font-bold">{problemTitle(v.ref)}</td>
                    <td className="py-1.5 pr-3 font-mono text-xs">{v.item ? v.fileName : '—'}</td>
                    <td className="py-1.5 pr-3 font-mono text-xs">
                      {v.item ? (v.ioFile ? `${v.ioFile}.INP → ${v.ioFile}.OUT` : 'bàn phím → màn hình') : 'chưa có test'}
                    </td>
                    <td className="py-1.5 font-bold">{v.item ? formatPoints(v.ref.points) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {assignment ? (
            <p className="text-sm font-bold">
              {assignment.hideResults
                ? 'Giáo viên chọn ẩn kết quả chấm đến khi kết thúc bài thi.'
                : 'Bạn biết đúng sai của từng test ngay sau mỗi lần nộp.'}
            </p>
          ) : (
            <label className="flex items-start gap-2.5 text-sm font-bold cursor-pointer select-none">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-violet-600" checked={hideResults} onChange={(e) => setHideResults(e.target.checked)} />
              <span>
                Ẩn kết quả chấm đến khi kết thúc, giống phòng thi thật
                <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Bỏ chọn nếu muốn biết đúng sai ngay sau mỗi lần nộp.</span>
              </span>
            </label>
          )}

          {notice && (
            <div role="alert" className="rounded-2xl border-2 border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-sm font-bold">
              {notice.text}
            </div>
          )}

          {otherActive && (
            <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-sm font-bold text-amber-900 dark:text-amber-100 space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {otherIsAssigned
                    ? `Bạn đang làm dở đề được giao «${otherActive.setTitle}». Hãy quay lại bấm kết thúc đề đó trước, để kết quả được gửi lên lớp.`
                    : `Bạn đang làm dở «${otherActive.setTitle}». Bắt đầu bộ này sẽ kết thúc bộ kia và chỉ lưu các lần đã nộp.`}
                </span>
              </div>
              <DuoButton variant="outline" size="sm" onClick={() => onOpenSet(otherActive.setId)}>
                Quay lại bộ đang làm
              </DuoButton>
            </div>
          )}

          <div className="flex flex-wrap gap-2.5">
            <DuoButton variant="purple" size="lg" onClick={() => void start()} disabled={!canStart}>
              {starting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Clock className="h-5 w-5" />}{' '}
              {resumeElsewhere ? 'Vào thi tiếp' : 'Bắt đầu tính giờ'}
            </DuoButton>
            <DuoButton variant="outline" size="lg" onClick={onExit}>
              Về danh sách
            </DuoButton>
          </div>
          {gradedViews.length === 0 && (
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Bộ đề này chưa có bài nào chấm được trong PyHero.</p>
          )}
          {notOpen && <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Đề chưa đến giờ mở.</p>}
          {closed && !resumeElsewhere && <p className="text-sm font-bold text-slate-500 dark:text-slate-400">Đề đã đóng.</p>}
        </div>
      </div>
    );
  }

  // ===== Phòng thi =====
  const problemState = (i: number) => attempt.problems[String(i)];
  const lastSub = (i: number) => {
    const subs = problemState(i)?.submissions ?? [];
    return subs[subs.length - 1];
  };
  const showResults = !attempt.hideResults;
  const cur = lastSub(current);
  const lowTime = remainingMs < 10 * 60_000;

  const statusOf = (v: ProblemView): { text: string; tone: string } => {
    if (!v.item) return { text: 'chưa có test', tone: 'text-slate-600 dark:text-slate-300' };
    if (grading?.index === v.index) return { text: `chấm ${grading.done}/${grading.total}`, tone: 'text-sky-700 dark:text-sky-300' };
    if (queued.includes(v.index)) return { text: 'chờ chấm', tone: 'text-sky-700 dark:text-sky-300' };
    const subs = problemState(v.index)?.submissions ?? [];
    if (subs.length === 0) return { text: 'chưa nộp', tone: 'text-slate-600 dark:text-slate-300' };
    if (!showResults) return { text: `đã nộp ×${subs.length}`, tone: 'text-slate-600 dark:text-slate-300' };
    const st = standings[v.index];
    if (set.scoring === 'oi') {
      const sc = problemOiScore(st);
      return { text: `${formatPoints(sc)}/${formatPoints(v.ref.points)}`, tone: sc >= v.ref.points ? 'text-emerald-700 dark:text-emerald-300' : sc > 0 ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300' };
    }
    const r = icpcProblemResult(st);
    return r.solved
      ? { text: `✓ phút ${r.solvedAtMin}${r.wrong ? ` (+${r.wrong})` : ''}`, tone: 'text-emerald-700 dark:text-emerald-300' }
      : { text: `✗ ×${r.wrong}`, tone: 'text-rose-700 dark:text-rose-300' };
  };

  const firstFailedExample = (() => {
    if (!cur?.results || !view?.item || !showResults) return null;
    const i = view.item.testCases.findIndex((t, k) => !t.isHidden && !t.isLarge && cur.results![k] && cur.results![k].verdict !== 'AC');
    if (i < 0) return null;
    return { tc: view.item.testCases[i], res: cur.results[i], n: i + 1 };
  })();

  const trialHere = trial && trial.index === current ? trial : null;
  const trialExample = trialHere?.res && examples.find((t) => normalizeOutput(t.stdin ?? '') === normalizeOutput(trialHere.input));

  return (
    <div
      className="space-y-4 relative"
      onDragOver={(e) => {
        // Luôn chặn: không chặn thì trình duyệt mở tệp vừa thả và rời khỏi phòng thi
        e.preventDefault();
        if (!locked) setDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        void handleFiles(e.dataTransfer.files);
      }}
    >
      {dragOver && (
        <div className="pointer-events-none absolute inset-0 z-30 rounded-3xl border-4 border-dashed border-violet-500 bg-violet-500/10 flex items-center justify-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 px-5 py-3 font-black text-violet-700 dark:text-violet-300 shadow-lg">Thả tệp .py để nộp</div>
        </div>
      )}

      {/* Thanh trên cùng */}
      <div className={`${PANEL} p-2.5 sm:p-4 sticky top-2 z-20`}>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 justify-between">
          <div className="min-w-0">
            <div className="hidden sm:block text-2xs font-black uppercase text-violet-700 dark:text-violet-400">Đang thi</div>
            <div className="text-sm sm:text-base font-black truncate">{set.title}</div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <div
              className={`inline-flex items-center gap-1.5 rounded-2xl px-2.5 sm:px-3 py-1.5 font-black tabular-nums sm:text-lg ${
                timeUp
                  ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  : lowTime
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
              }`}
              aria-live="off"
              title="Thời gian còn lại"
            >
              <Clock className="h-4 w-4" /> {timeUp ? 'Hết giờ' : formatClock(remainingMs)}
            </div>
            <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 px-2.5 sm:px-3 py-1.5 text-sm font-black tabular-nums" title="Điểm hiện tại">
              {!showResults ? (
                'Kết quả ẩn'
              ) : set.scoring === 'oi' ? (
                <>
                  {formatPoints(totals.score)}/{formatPoints(totals.maxScore)}
                  <span className="sr-only sm:not-sr-only"> điểm</span>
                </>
              ) : (
                <>
                  {totals.solvedCount}/{totals.gradedCount} bài
                  <span className="sr-only sm:not-sr-only"> • {totals.penaltyMin} phút</span>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".py,text/x-python"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) void handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <DuoButton
              variant="blue"
              size="sm"
              disabled={locked}
              aria-label="Nộp tệp .py"
              title="Nộp tệp .py"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Nộp tệp .py</span>
            </DuoButton>
            {!confirmEnd ? (
              <DuoButton variant="red" size="sm" disabled={locked} onClick={() => setConfirmEnd(true)}>
                <Flag className="hidden sm:block h-4 w-4" /> Kết thúc
              </DuoButton>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-black">
                  Kết thúc bài thi?
                  {pendingViews.length > 0 && ` Code chưa nộp của ${pendingViews.map((v) => v.ref.label).join(', ')} sẽ được chấm luôn.`}
                </span>
                <DuoButton
                  variant="red"
                  size="sm"
                  onClick={() => {
                    setConfirmEnd(false);
                    setFinishRequested(true);
                  }}
                >
                  Nộp và kết thúc
                </DuoButton>
                <DuoButton variant="outline" size="sm" onClick={() => setConfirmEnd(false)}>
                  Thi tiếp
                </DuoButton>
              </div>
            )}
          </div>
        </div>
        {autoError && (
          <div role="alert" className="mt-2 rounded-2xl border-2 border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-sm font-bold flex flex-wrap items-center justify-between gap-2">
            <span>
              Chưa chấm được code chưa nộp ({pendingViews.map((v) => v.ref.label).join(', ')}): {autoError}
            </span>
            <span className="flex gap-1.5">
              <DuoButton
                variant="red"
                size="sm"
                onClick={() => {
                  autoSentFor.current = null;
                  setAutoError(null);
                }}
              >
                Chấm lại
              </DuoButton>
              <DuoButton variant="outline" size="sm" onClick={finish}>
                Lưu, không chấm
              </DuoButton>
            </span>
          </div>
        )}
        {((locked && !autoError) || pyStatus === 'loading' || pyStatus === 'error') && (
          <div className="mt-2 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            {locked && !autoError ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> {busy ? 'Đang chấm nốt bài làm rồi lưu bài thi, bạn đừng đóng trang…' : 'Đang lưu bài thi…'}
              </>
            ) : pyStatus === 'loading' ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Đang tải bộ chạy Python (lần đầu mất ít phút)…
              </>
            ) : (
              <span className="text-rose-700 dark:text-rose-300">Bộ chạy Python chưa tải được. Kiểm tra mạng rồi bấm chạy thử lại.</span>
            )}
          </div>
        )}
      </div>

      {syncError && (
        <div role="alert" className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-sm font-bold text-amber-900 dark:text-amber-100">
          Chưa gửi được kết quả lên lớp: {syncError} Bài làm vẫn lưu trên máy này; kết quả sẽ được gửi lại ở lần nộp sau hoặc khi kết thúc.
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`rounded-2xl border-2 p-3 text-sm font-bold flex items-start justify-between gap-3 ${
            notice.tone === 'error'
              ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
              : 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-100'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" className="text-xs font-black underline shrink-0" onClick={() => setNotice(null)}>
            Đóng
          </button>
        </div>
      )}

      {uploadReport && (
        <div role="status" className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-900 bg-indigo-50 dark:bg-indigo-950/40 p-3 text-sm font-semibold space-y-1">
          <div className="flex items-start justify-between gap-3">
            <div className="font-black flex items-center gap-1.5">
              <FileUp className="h-4 w-4" /> Đã nhận {uploadReport.matched.length} tệp
              {uploadReport.graded.length > 0 && `, ${busy ? 'đang chấm' : 'đã chấm'}: ${uploadReport.graded.join(', ')}`}
            </div>
            <button type="button" className="text-xs font-black underline shrink-0" onClick={() => setUploadReport(null)}>
              Đóng
            </button>
          </div>
          {uploadReport.matched.map((m) => (
            <div key={m.fileName} className="font-mono text-xs">
              {m.fileName} → {problemTitle(views[m.problemIndex].ref)}
              {!views[m.problemIndex].item && ' (chỉ nạp vào trình soạn, bài này chưa có test để chấm)'}
            </div>
          ))}
          {uploadReport.replaced.length > 0 && (
            <div className="text-xs">Bỏ qua vì trùng bài với tệp chọn sau: {uploadReport.replaced.join(', ')}</div>
          )}
          {uploadReport.unmatched.length > 0 && (
            <div className="text-xs text-rose-700 dark:text-rose-300">
              Không khớp tên bài nào: {uploadReport.unmatched.join(', ')}. Tên đúng: {views.filter((v) => v.item).map((v) => v.fileName).join(', ')}.
            </div>
          )}
          {uploadReport.rejected.map((r) => (
            <div key={r.fileName} className="text-xs text-rose-700 dark:text-rose-300">
              {r.fileName}: {r.reason}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Danh sách bài */}
        <nav aria-label="Danh sách bài" className="lg:col-span-3">
          <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
            {views.map((v) => {
              const st = statusOf(v);
              const active = v.index === current;
              return (
                <button
                  key={v.index}
                  type="button"
                  onClick={() => setCurrent(v.index)}
                  aria-current={active ? 'true' : undefined}
                  className={`shrink-0 lg:w-full text-left rounded-2xl border-2 px-3 py-2 transition ${
                    active
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] hover:border-violet-300'
                  }`}
                >
                  <div className="font-black text-sm truncate max-w-[11rem] lg:max-w-none">{problemTitle(v.ref)}</div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="font-mono text-slate-600 dark:text-slate-300 truncate">{v.item ? v.fileName : ''}</span>
                    <span className={`${st.tone} tabular-nums whitespace-nowrap`}>{st.text}</span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="hidden lg:block mt-3 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-3 text-xs font-bold text-slate-500 dark:text-slate-400">
            Kéo thả một hoặc nhiều tệp .py vào đây để nộp. Tệp tự vào đúng bài theo tên.
          </div>
        </nav>

        {/* Bài đang chọn */}
        <div className="lg:col-span-9 space-y-4 min-w-0">
          {view && (
            <div className={`${PANEL} p-4 sm:p-5`}>
              <ProblemStatement view={view} />
            </div>
          )}

          {view && (
            <div className={`${PANEL} p-4 sm:p-5 space-y-3`}>
              <CodeEditorBox
                value={code}
                onChange={(v) => {
                  if (!locked) updateAttempt((a) => setCode(a, current, v));
                }}
                filename={view.fileName}
                minHeightClass="min-h-[260px]"
                maxHeightClass="max-h-[60vh]"
                onRunShortcut={runTrial}
                showActions
              />

              <div className="flex flex-wrap gap-2.5">
                <DuoButton variant="slate" size="md" onClick={runTrial} disabled={trialHere?.running}>
                  {trialHere?.running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />} Chạy thử
                </DuoButton>
                {view.item && (
                  <DuoButton variant="green" size="md" onClick={submitCurrent} disabled={locked || grading?.index === current || queued.includes(current)}>
                    {grading?.index === current ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Đang chấm {grading.done}/{grading.total}
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Nộp bài này
                      </>
                    )}
                  </DuoButton>
                )}
              </div>

              <label className="block">
                <span className="block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1">
                  Dữ liệu chạy thử {view.ioFile ? `(nội dung tệp ${view.ioFile}.INP)` : '(nhập từ bàn phím)'}
                </span>
                <textarea
                  value={trialInput}
                  onChange={(e) => setTrialInputs((m) => ({ ...m, [current]: e.target.value }))}
                  rows={3}
                  spellCheck={false}
                  className="w-full font-mono text-xs rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2.5"
                />
              </label>

              {trialHere?.res && (
                <div className="rounded-2xl border-2 border-slate-700 bg-[#0F172A] p-3 text-slate-100 space-y-1.5 text-xs" aria-live="polite">
                  <div className="font-black text-slate-300">
                    Kết quả chạy thử {view.ioFile ? `(tệp ${view.ioFile}.OUT)` : ''}
                    {trialHere.res.durationMs !== undefined && ` • ${Math.round(trialHere.res.durationMs)} ms`}
                  </div>
                  {trialHere.res.ok ? (
                    <pre className="font-mono whitespace-pre-wrap break-words max-h-60 overflow-auto">{trialHere.res.stdout || '(không có kết quả)'}</pre>
                  ) : (
                    <div className="space-y-1">
                      {trialHere.res.translatedError && (
                        <div className="font-bold text-rose-300">
                          {trialHere.res.translatedError.titleVi}
                          {trialHere.res.translatedError.lineNumber !== null && ` • Dòng ${trialHere.res.translatedError.lineNumber}`}:{' '}
                          {trialHere.res.translatedError.explanationVi}
                        </div>
                      )}
                      <pre className="font-mono text-rose-300 whitespace-pre-wrap break-words">{trialHere.res.errorRaw}</pre>
                    </div>
                  )}
                  {trialExample && trialHere.res.ok && (
                    <div className={`font-black ${normalizeOutput(trialHere.res.stdout) === normalizeOutput(trialExample.expectedStdout ?? '') ? 'text-emerald-300' : 'text-amber-300'}`}>
                      {normalizeOutput(trialHere.res.stdout) === normalizeOutput(trialExample.expectedStdout ?? '')
                        ? 'Khớp kết quả của ví dụ.'
                        : `Khác kết quả của ví dụ (cần: ${trialExample.expectedStdout}).`}
                    </div>
                  )}
                </div>
              )}

              {view.item && cur && (
                <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 p-3 space-y-2" aria-live="polite">
                  <div className="text-sm font-black">
                    Lần nộp thứ {problemState(current)?.submissions.length} • phút {cur.atMin}
                    {cur.auto && ' • tự nộp khi kết thúc'}
                    {showResults &&
                      (set.scoring === 'oi'
                        ? ` • ${cur.passed}/${cur.total} test • ${formatPoints(problemOiScore(standings[current]))} điểm`
                        : ` • ${cur.passed === cur.total ? 'Đạt' : 'Chưa đạt'} (${cur.passed}/${cur.total} test)`)}
                  </div>
                  {showResults ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {cur.verdicts.map((v, k) => (
                          <VerdictChip key={k} verdict={v} n={k + 1} />
                        ))}
                      </div>
                      <VerdictLegend />
                      {firstFailedExample && (
                        <div className="text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-2.5 space-y-1">
                          <div className="font-black">Test {firstFailedExample.n} là ví dụ trong đề:</div>
                          {firstFailedExample.res.error ? (
                            <div>{firstFailedExample.res.error}</div>
                          ) : (
                            <div className="font-mono whitespace-pre-wrap break-words">
                              Cần: {firstFailedExample.tc.expectedStdout}
                              {'\n'}Bạn in ra: {firstFailedExample.res.actual || '(không có)'}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Kết quả chấm sẽ hiện khi kết thúc bài thi.</div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
