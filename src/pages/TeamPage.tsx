// Mục Đội tuyển: bộ đề hoàn chỉnh, thi tính giờ, nộp tệp như phòng thi.
// ?set=<mã> mở phòng thi, ?review=<mã lượt thi> xem lại, ?tab=pyhero|real|history chọn thẻ.
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, History, Play, Search } from 'lucide-react';
import { ExamReview } from '../components/contest/ExamReview.tsx';
import { ExamRoom, type ExamAssignmentBinding } from '../components/contest/ExamRoom.tsx';
import { formatDateTime, problemTitle, VnoiLink } from '../components/contest/contestUi.tsx';
import { TrophyPodium3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import {
  CONTEST_KIND_LABEL,
  findContestSet,
  gradedCount,
  loadContestItems,
  ORIGINAL_CONTEST_SETS,
  REAL_CONTEST_SETS,
  REAL_SETS_COLLECTED_AT,
  type ContestKind,
  type ContestSet,
} from '../data/contest/index.ts';
import { resultFromAttempt, type ContestAssignmentInfo } from '../lib/contest/assignment.ts';
import { contestApi } from '../lib/contest/contestApi.ts';
import { deadlineOf, isExpired, loadContestStore, standingsOf, type ExamAttempt } from '../lib/contest/examStore.ts';
import { examTotals, formatClock } from '../lib/contest/scoring.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { CodeBossExercise } from '../types/curriculum.ts';

type Tab = 'assigned' | 'pyhero' | 'real' | 'history';
const PAGE_SIZE = 24;

const PANEL = 'rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]';

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();

function scoreText(set: ContestSet, a: ExamAttempt): string {
  const t = examTotals(set.scoring, standingsOf(set, a));
  return set.scoring === 'oi' ? `${t.score}/${t.maxScore} điểm` : `${t.solvedCount}/${t.gradedCount} bài, ${t.penaltyMin} phút`;
}

/** Lượt tốt nhất của một bộ đề: OI so điểm, ICPC so số bài rồi thời gian phạt */
function bestAttempt(set: ContestSet, history: ExamAttempt[]): ExamAttempt | undefined {
  let best: ExamAttempt | undefined;
  let bestKey: [number, number] = [-1, 0];
  for (const a of history) {
    if (a.setId !== set.id) continue;
    const t = examTotals(set.scoring, standingsOf(set, a));
    const key: [number, number] = [t.score, -t.penaltyMin];
    if (key[0] > bestKey[0] || (key[0] === bestKey[0] && key[1] > bestKey[1])) {
      best = a;
      bestKey = key;
    }
  }
  return best;
}

/** Đề được giao mang mã của lần giao (ca_…), để lượt thi trên máy không lẫn với khi tự luyện cùng bộ đề */
function assignmentSet(a: ContestAssignmentInfo): ContestSet {
  return { ...a.set, id: a.id, title: a.title };
}

type WindowState = 'upcoming' | 'open' | 'closed';
function windowState(a: ContestAssignmentInfo, now: number): WindowState {
  if (a.opensAt && now < Date.parse(a.opensAt)) return 'upcoming';
  if (a.closesAt && now >= Date.parse(a.closesAt)) return 'closed';
  return 'open';
}

const SetCard: React.FC<{ set: ContestSet; history: ExamAttempt[]; onOpen: () => void }> = ({ set, history, onOpen }) => {
  const graded = gradedCount(set);
  const best = bestAttempt(set, history);
  const tries = history.filter((h) => h.setId === set.id).length;
  const basedOn = (set.basedOn ?? []).map((id) => findContestSet(id)?.title).filter(Boolean) as string[];

  return (
    <div className={`${PANEL} p-4 flex flex-col gap-3`}>
      <div>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-black">
          <span className="rounded-lg bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200 px-2 py-0.5">{CONTEST_KIND_LABEL[set.kind]}</span>
          {set.year && <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5">{set.year}</span>}
          <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 inline-flex items-center gap-1">
            <Clock className="h-3 w-3" /> {set.durationMin} phút
          </span>
          <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5">{set.scoring === 'oi' ? 'OI' : 'ICPC'}</span>
          <span
            className={`rounded-lg px-2 py-0.5 ${
              graded > 0 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
            }`}
          >
            Chấm được {graded}/{set.problems.length}
          </span>
        </div>
        <h3 className="text-base font-black mt-1.5">{set.title}</h3>
        {set.note && <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">{set.note}</p>}
        {basedOn.length > 0 && <p className="text-xs font-semibold text-slate-500 mt-0.5">Theo khuôn: {basedOn.join('; ')}</p>}
      </div>

      <ul className="text-xs font-semibold space-y-1">
        {set.problems.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-2">
            <span className="min-w-0 truncate">
              <span className={`inline-block h-2 w-2 rounded-full mr-1.5 align-middle ${p.itemId ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
              {problemTitle(p)}
            </span>
            {p.vnoiCode && (
              <VnoiLink code={p.vnoiCode} className="shrink-0 text-[11px]">
                VNOI
              </VnoiLink>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-500">
          {best ? `Tốt nhất: ${scoreText(set, best)} • ${tries} lượt` : graded > 0 ? 'Chưa thi' : 'Luyện từng bài trên VNOI'}
        </span>
        {graded > 0 && (
          <DuoButton variant="purple" size="sm" onClick={onOpen}>
            <Play className="h-4 w-4 fill-current" /> Vào thi
          </DuoButton>
        )}
      </div>
    </div>
  );
};

export const TeamPage: React.FC = () => {
  const { state } = useAppStore();
  const owner = state.studentSession?.student.id ?? state.teacherSession?.teacher.id ?? 'local';
  const [params, setParams] = useSearchParams();
  const studentToken = state.studentSession?.token ?? null;
  const setId = params.get('set');
  const reviewId = params.get('review');
  const asgId = params.get('asg');
  const tab: Tab =
    (['assigned', 'pyhero', 'real', 'history'] as const).find((t) => t === params.get('tab') && (t !== 'assigned' || studentToken)) ??
    (studentToken ? 'assigned' : 'pyhero');

  // ===== Đề giáo viên giao (chỉ học sinh trong lớp) =====
  const [assignments, setAssignments] = useState<ContestAssignmentInfo[] | null>(null);
  const [asgError, setAsgError] = useState<string | null>(null);
  const [asgReload, setAsgReload] = useState(0);
  useEffect(() => {
    if (!studentToken) return;
    let cancelled = false;
    contestApi
      .studentAssignments(studentToken)
      .then((r) => {
        if (cancelled) return;
        setAssignments(r.assignments);
        setAsgError(null);
      })
      .catch((err: Error) => !cancelled && setAsgError(err.message));
    return () => {
      cancelled = true;
    };
  }, [studentToken, asgReload]);
  const findAssignment = (id: string | null) => (id ? assignments?.find((a) => a.id === id) : undefined);
  const setForAttempt = (id: string): ContestSet | undefined => {
    const asg = findAssignment(id);
    return asg ? assignmentSet(asg) : findContestSet(id);
  };

  // Gửi kết quả lần cuối khi kết thúc đề được giao; lỗi thì cho gửi lại
  const [finalSync, setFinalSync] = useState<{ attemptId: string; status: 'sending' | 'ok' | 'error'; message?: string } | null>(null);
  const sendFinal = async (attemptId: string) => {
    const attempt = loadContestStore(owner).history.find((h) => h.id === attemptId);
    const asg = attempt && findAssignment(attempt.setId);
    if (!attempt || !asg || !studentToken) return;
    setFinalSync({ attemptId, status: 'sending' });
    try {
      await contestApi.submitResult(studentToken, asg.id, resultFromAttempt(assignmentSet(asg), attempt), true);
      setFinalSync({ attemptId, status: 'ok' });
      setAsgReload((n) => n + 1);
    } catch (err) {
      setFinalSync({ attemptId, status: 'error', message: (err as Error).message });
    }
  };

  const [items, setItems] = useState<Map<string, CodeBossExercise> | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [retry, setRetry] = useState(0);
  const needItems = Boolean(setId || reviewId || asgId);

  useEffect(() => {
    if (!needItems || items) return;
    let cancelled = false;
    setLoadError(false);
    loadContestItems()
      .then((m) => !cancelled && setItems(m))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [needItems, items, retry]);

  // Đọc lại mỗi lần quay về danh sách, vì phòng thi vừa ghi vào đó
  const store = useMemo(() => loadContestStore(owner), [owner, setId, reviewId, asgId, finalSync?.status]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!store.active || needItems) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [store.active, needItems]);

  const [kind, setKind] = useState<ContestKind | 'all'>('all');
  const [year, setYear] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');
  const [onlyGraded, setOnlyGraded] = useState(true);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const kinds = useMemo(() => [...new Set(REAL_CONTEST_SETS.map((s) => s.kind))], []);
  const years = useMemo(
    () => [...new Set(REAL_CONTEST_SETS.map((s) => s.year).filter((y): y is number => typeof y === 'number'))].sort((a, b) => b - a),
    [],
  );
  const realFiltered = useMemo(() => {
    const q = fold(query.trim());
    return REAL_CONTEST_SETS.filter((s) => {
      if (kind !== 'all' && s.kind !== kind) return false;
      if (year !== 'all' && s.year !== year) return false;
      if (onlyGraded && gradedCount(s) === 0) return false;
      if (q && !fold(`${s.title} ${s.problems.map((p) => `${p.name} ${p.vnoiCode ?? ''}`).join(' ')}`).includes(q)) return false;
      return true;
    }).sort((a, b) => gradedCount(b) / b.problems.length - gradedCount(a) / a.problems.length || (b.year ?? 0) - (a.year ?? 0));
  }, [kind, year, query, onlyGraded]);

  const go = (next: Record<string, string>) => {
    setParams(next);
    window.scrollTo({ top: 0 });
  };
  const backToList = () => go({ tab });
  const openSet = (id: string) => (id.startsWith('ca_') ? go({ asg: id }) : go({ set: id }));

  // ===== Phòng thi và xem lại =====
  if (needItems) {
    if (loadError) {
      return (
        <div className={`${PANEL} p-6 space-y-3`}>
          <p className="font-bold">Chưa tải được dữ liệu bộ đề. Kiểm tra kết nối mạng rồi thử lại.</p>
          <div className="flex gap-2.5">
            <DuoButton variant="blue" size="md" onClick={() => setRetry((n) => n + 1)}>
              Thử lại
            </DuoButton>
            <DuoButton variant="outline" size="md" onClick={backToList}>
              Về danh sách
            </DuoButton>
          </div>
        </div>
      );
    }
    if (!items) {
      return <div className={`${PANEL} p-6 font-bold text-slate-500`}>Đang tải bộ đề…</div>;
    }
    const waitingAssignments = Boolean(studentToken) && assignments === null && !asgError;
    if (reviewId) {
      const attempt = store.history.find((h) => h.id === reviewId);
      const set = attempt && setForAttempt(attempt.setId);
      if (attempt && !set && waitingAssignments) {
        return <div className={`${PANEL} p-6 font-bold text-slate-500`}>Đang tải đề được giao…</div>;
      }
      if (!attempt || !set) {
        return (
          <div className={`${PANEL} p-6 space-y-3`}>
            <p className="font-bold">Không tìm thấy lượt thi này trên máy.</p>
            <DuoButton variant="outline" size="md" onClick={backToList}>
              Về danh sách
            </DuoButton>
          </div>
        );
      }
      const isAssigned = Boolean(findAssignment(attempt.setId));
      const sync = finalSync?.attemptId === attempt.id ? finalSync : null;
      return (
        <div className="space-y-4">
          {isAssigned && sync && (
            <div
              role="status"
              className={`rounded-2xl border-2 p-3 text-sm font-bold flex flex-wrap items-center justify-between gap-2 ${
                sync.status === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
              }`}
            >
              <span>
                {sync.status === 'sending' && 'Đang gửi kết quả lên lớp…'}
                {sync.status === 'ok' && 'Đã gửi kết quả lên lớp.'}
                {sync.status === 'error' && `Chưa gửi được kết quả lên lớp: ${sync.message}`}
              </span>
              {sync.status === 'error' && (
                <DuoButton variant="red" size="sm" onClick={() => void sendFinal(attempt.id)}>
                  Gửi lại
                </DuoButton>
              )}
            </div>
          )}
          <ExamReview
            set={set}
            items={items}
            attempt={attempt}
            onRetry={isAssigned ? undefined : () => go({ set: set.id })}
            onBack={backToList}
          />
        </div>
      );
    }
    if (asgId) {
      if (waitingAssignments) return <div className={`${PANEL} p-6 font-bold text-slate-500`}>Đang tải đề được giao…</div>;
      const asg = findAssignment(asgId);
      if (!asg || !studentToken) {
        return (
          <div className={`${PANEL} p-6 space-y-3`}>
            <p className="font-bold">{asgError ?? 'Không tìm thấy đề được giao này.'}</p>
            <DuoButton variant="outline" size="md" onClick={backToList}>
              Về danh sách
            </DuoButton>
          </div>
        );
      }
      const aset = assignmentSet(asg);
      const local = store.history.find((h) => h.setId === asg.id);
      if (asg.myResult?.endedAt && store.active?.setId !== asg.id) {
        return (
          <div className={`${PANEL} p-6 space-y-3`}>
            <h1 className="text-xl font-black">{asg.title}</h1>
            <p className="font-bold">
              Bạn đã nộp bài lúc {formatDateTime(asg.myResult.endedAt)}:{' '}
              {aset.scoring === 'oi'
                ? `${asg.myResult.score}/${asg.myResult.maxScore} điểm`
                : `${asg.myResult.solved} bài, ${asg.myResult.penaltyMin} phút`}
              .
            </p>
            <div className="flex flex-wrap gap-2.5">
              {local && (
                <DuoButton variant="purple" size="md" onClick={() => go({ review: local.id })}>
                  Xem lại từng bài
                </DuoButton>
              )}
              <DuoButton variant="outline" size="md" onClick={backToList}>
                Về danh sách
              </DuoButton>
            </div>
          </div>
        );
      }
      const binding: ExamAssignmentBinding = {
        opensAt: asg.opensAt,
        closesAt: asg.closesAt,
        hideResults: asg.hideResults,
        serverStartedAt: asg.myResult?.startedAt ?? null,
        start: async () => (await contestApi.start(studentToken, asg.id)).result.startedAt,
        sync: async (a) => {
          await contestApi.submitResult(studentToken, asg.id, resultFromAttempt(aset, a), false);
        },
      };
      return (
        <ExamRoom
          key={asg.id}
          set={aset}
          items={items}
          owner={owner}
          assignment={binding}
          onExit={backToList}
          onFinished={(id) => {
            go({ review: id });
            void sendFinal(id);
          }}
          onOpenSet={openSet}
        />
      );
    }
    const set = setId ? findContestSet(setId) : undefined;
    if (!set) {
      return (
        <div className={`${PANEL} p-6 space-y-3`}>
          <p className="font-bold">Không có bộ đề này.</p>
          <DuoButton variant="outline" size="md" onClick={backToList}>
            Về danh sách
          </DuoButton>
        </div>
      );
    }
    return (
      <ExamRoom
        key={set.id}
        set={set}
        items={items}
        owner={owner}
        onExit={backToList}
        onFinished={(id) => go({ review: id })}
        onOpenSet={openSet}
      />
    );
  }

  // ===== Danh sách =====
  const active = store.active && !isExpired(store.active, now) ? store.active : null;
  const expiredActive = store.active && isExpired(store.active, now) ? store.active : null;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-5 sm:p-6 shadow-[0_6px_0_#4338CA]">
        <div className="flex items-center gap-3.5">
          <TrophyPodium3DIcon size={46} className="shrink-0" />
          <div>
            <div className="text-xs font-black uppercase tracking-wider opacity-90">Đội tuyển • Luyện đề</div>
            <h1 className="text-2xl font-black mt-0.5">Bộ đề hoàn chỉnh, tính giờ như phòng thi</h1>
            <p className="text-xs sm:text-sm font-bold opacity-90 mt-0.5">
              {ORIGINAL_CONTEST_SETS.length} đề PyHero soạn • {REAL_CONTEST_SETS.length} bộ đề thật • nộp tệp .py theo tên bài
            </p>
          </div>
        </div>
      </div>

      {(active || expiredActive) && (
        <div className="rounded-3xl border-2 border-violet-300 dark:border-violet-800 bg-violet-50 dark:bg-violet-950/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="font-bold text-sm">
            {active ? (
              <>
                Bạn đang thi «{active.setTitle}», còn <span className="tabular-nums font-black">{formatClock(deadlineOf(active) - now)}</span>.
              </>
            ) : (
              <>«{expiredActive!.setTitle}» đã hết giờ. Mở lại để lưu kết quả.</>
            )}
          </div>
          <DuoButton variant="purple" size="sm" onClick={() => openSet((active ?? expiredActive)!.setId)}>
            {active ? 'Vào thi tiếp' : 'Lưu và xem kết quả'}
          </DuoButton>
        </div>
      )}

      <div role="tablist" aria-label="Loại bộ đề" className="flex gap-2 overflow-x-auto">
        {(
          [
            ...(studentToken ? [['assigned', `Được giao (${assignments?.length ?? '…'})`]] : []),
            ['pyhero', `Đề PyHero soạn (${ORIGINAL_CONTEST_SETS.length})`],
            ['real', `Đề thi thật (${REAL_CONTEST_SETS.length})`],
            ['history', `Lịch sử (${store.history.length})`],
          ] as [Tab, string][]
        ).map(([t, label]) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setParams({ tab: t })}
            className={`shrink-0 rounded-2xl border-2 px-4 py-2 text-sm font-black transition ${
              tab === t
                ? 'border-violet-500 bg-violet-600 text-white'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] hover:border-violet-300'
            }`}
          >
            {t === 'history' && <History className="inline h-4 w-4 mr-1 -mt-0.5" />}
            {label}
          </button>
        ))}
      </div>

      {tab === 'assigned' && (
        <div className="space-y-3">
          {asgError && (
            <div className={`${PANEL} p-4 text-sm font-bold text-rose-700 dark:text-rose-300 flex flex-wrap items-center justify-between gap-2`}>
              <span>Chưa tải được đề giáo viên giao: {asgError}</span>
              <DuoButton variant="outline" size="sm" onClick={() => setAsgReload((n) => n + 1)}>
                Thử lại
              </DuoButton>
            </div>
          )}
          {assignments === null && !asgError && <div className={`${PANEL} p-6 text-sm font-bold text-slate-500`}>Đang tải…</div>}
          {assignments?.length === 0 && (
            <div className={`${PANEL} p-6 text-sm font-bold text-slate-500`}>Giáo viên chưa giao đề nào cho lớp. Bạn vẫn tự luyện được ở các thẻ bên cạnh.</div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(assignments ?? []).map((a) => {
              const w = windowState(a, now);
              const r = a.myResult;
              const status = r?.endedAt
                ? a.set.scoring === 'oi'
                  ? `Đã nộp: ${r.score}/${r.maxScore} điểm`
                  : `Đã nộp: ${r.solved} bài, ${r.penaltyMin} phút`
                : r
                  ? 'Đang làm'
                  : 'Chưa làm';
              return (
                <div key={a.id} className={`${PANEL} p-4 flex flex-col gap-2`}>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-black">
                    <span className="rounded-lg bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200 px-2 py-0.5">{a.classroomName}</span>
                    <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {a.set.durationMin} phút
                    </span>
                    <span
                      className={`rounded-lg px-2 py-0.5 ${
                        w === 'open'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                      }`}
                    >
                      {w === 'open' ? 'Đang mở' : w === 'upcoming' ? 'Chưa mở' : 'Đã đóng'}
                    </span>
                  </div>
                  <h3 className="text-base font-black">{a.title}</h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {a.set.problems.length} bài • {a.opensAt ? `mở ${formatDateTime(a.opensAt)}` : 'mở ngay'}
                    {a.closesAt ? ` • đóng ${formatDateTime(a.closesAt)}` : ''}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold">{status}</span>
                    {(w === 'open' || r) && (
                      <DuoButton variant="purple" size="sm" onClick={() => go({ asg: a.id })}>
                        <Play className="h-4 w-4 fill-current" /> {r?.endedAt ? 'Xem kết quả' : r ? 'Vào thi tiếp' : 'Vào thi'}
                      </DuoButton>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'pyhero' && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Mỗi đề lấy một vài bộ đề thật làm khuôn: số bài, thời gian, mảng kiến thức và độ khó tăng dần. Bài nào cũng có đề đầy đủ và bộ test để chấm.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ORIGINAL_CONTEST_SETS.map((s) => (
              <SetCard key={s.id} set={s} history={store.history} onOpen={() => go({ set: s.id })} />
            ))}
          </div>
        </div>
      )}

      {tab === 'real' && (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Tên kỳ thi và tên bài lấy theo VNOI; đề bài đọc trên VNOI. Bài có chấm trong PyHero dùng bộ test riêng, dữ liệu nhỏ hơn đề gốc. Danh mục cập nhật ngày{' '}
            {REAL_SETS_COLLECTED_AT.split('-').reverse().join('/')}.
          </p>
          <div className={`${PANEL} p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end`}>
            <label className="md:col-span-4 block">
              <span className="block text-[11px] font-black uppercase text-slate-500 mb-1">Tìm theo tên</span>
              <span className="relative block">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLimit(PAGE_SIZE);
                  }}
                  placeholder="Hải Phòng, ICPC, leo núi…"
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-2 text-sm font-semibold"
                />
              </span>
            </label>
            <label className="md:col-span-3 block">
              <span className="block text-[11px] font-black uppercase text-slate-500 mb-1">Loại kỳ thi</span>
              <select
                value={kind}
                onChange={(e) => {
                  setKind(e.target.value as ContestKind | 'all');
                  setLimit(PAGE_SIZE);
                }}
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold"
              >
                <option value="all">Tất cả</option>
                {kinds.map((k) => (
                  <option key={k} value={k}>
                    {CONTEST_KIND_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
            <label className="md:col-span-2 block">
              <span className="block text-[11px] font-black uppercase text-slate-500 mb-1">Năm</span>
              <select
                value={String(year)}
                onChange={(e) => {
                  setYear(e.target.value === 'all' ? 'all' : Number(e.target.value));
                  setLimit(PAGE_SIZE);
                }}
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold"
              >
                <option value="all">Tất cả</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
            <label className="md:col-span-3 flex items-center gap-2 text-sm font-bold cursor-pointer select-none pb-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-violet-600"
                checked={onlyGraded}
                onChange={(e) => {
                  setOnlyGraded(e.target.checked);
                  setLimit(PAGE_SIZE);
                }}
              />
              Chỉ bộ có bài chấm được
            </label>
          </div>
          <div className="text-xs font-bold text-slate-500">{realFiltered.length} bộ đề</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {realFiltered.slice(0, limit).map((s) => (
              <SetCard key={s.id} set={s} history={store.history} onOpen={() => go({ set: s.id })} />
            ))}
          </div>
          {realFiltered.length > limit && (
            <div className="text-center">
              <DuoButton variant="outline" size="md" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
                Xem thêm {Math.min(PAGE_SIZE, realFiltered.length - limit)} bộ
              </DuoButton>
            </div>
          )}
          {realFiltered.length === 0 && <div className={`${PANEL} p-6 text-sm font-bold text-slate-500`}>Không có bộ đề nào khớp bộ lọc.</div>}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Lịch sử lưu trên máy này, theo tài khoản đang đăng nhập (giữ {store.history.length > 0 ? `${store.history.length} lượt gần nhất` : 'tối đa 20 lượt'}).
          </p>
          {store.history.length === 0 ? (
            <div className={`${PANEL} p-6 text-sm font-bold text-slate-500`}>Chưa có lượt thi nào.</div>
          ) : (
            <div className={`${PANEL} divide-y divide-slate-100 dark:divide-slate-800`}>
              {store.history.map((a) => {
                const set = setForAttempt(a.setId);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => go({ review: a.id })}
                    className="w-full text-left px-4 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <span className="min-w-0">
                      <span className="block font-black truncate">{a.setTitle}</span>
                      <span className="block text-xs font-semibold text-slate-500">
                        {new Date(a.startedAt).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })} • làm{' '}
                        {Math.round(((a.endedAt ?? a.startedAt) - a.startedAt) / 60_000)}/{a.durationMin} phút
                      </span>
                    </span>
                    <span className="font-black tabular-nums text-violet-700 dark:text-violet-300">{set ? scoreText(set, a) : '—'}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
