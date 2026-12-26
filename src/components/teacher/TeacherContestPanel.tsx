// Giáo viên: ghép đề từ các bài chấm được, giao đề cho lớp có khung giờ, xem bảng điểm.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Download, Plus, Search, Trash2, Trophy } from 'lucide-react';
import { ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS } from '../../data/contest/index.ts';
import type { ContestScoring, ContestSet } from '../../data/contest/types.ts';
import {
  buildProblemIndex,
  MAX_DURATION_MIN,
  MAX_TEACHER_SET_PROBLEMS,
  MIN_DURATION_MIN,
  type ContestAssignmentInfo,
  type ScoreboardRow,
  type TeacherContestSet,
  type TeacherSetProblem,
} from '../../lib/contest/assignment.ts';
import { contestApi, teacherClasses } from '../../lib/contest/contestApi.ts';
import { oiScore } from '../../lib/contest/scoring.ts';
import { csvText, downloadCsv } from '../../lib/csv.ts';
import { formatDateTime } from '../../lib/dates.ts';
import { fold } from '../../lib/text.ts';
import { formatPoints } from '../contest/contestUi.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

type Section = 'assign' | 'list' | 'compose';

const PANEL = 'rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]';
const INPUT = 'w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold';
const LABEL = 'block text-2xs font-black uppercase text-slate-500 dark:text-slate-400 mb-1';

const CATALOG: ContestSet[] = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS];
const PROBLEM_INDEX = buildProblemIndex(CATALOG);
const GRADED_CATALOG = CATALOG.filter((s) => s.problems.some((p) => p.itemId));

/** Giá trị cho ô datetime-local (giờ máy) ↔ ISO */
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null);

function problemLabel(itemId: string): string {
  const ref = PROBLEM_INDEX.get(itemId);
  if (!ref) return itemId;
  const name = ref.name && ref.name !== ref.label ? ref.name : ref.label;
  return `${name} — ${ref.setTitle}`;
}

const ErrorLine: React.FC<{ text: string | null; onRetry?: () => void }> = ({ text, onRetry }) =>
  text ? (
    <div
      role="alert"
      className="rounded-2xl border-2 border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100 p-3 text-sm font-bold flex flex-wrap items-center justify-between gap-2"
    >
      <span>{text}</span>
      {onRetry && (
        <DuoButton variant="outline" size="sm" onClick={onRetry}>
          Thử lại
        </DuoButton>
      )}
    </div>
  ) : null;

// ===== Bảng điểm =====
const Scoreboard: React.FC<{ token: string; assignment: ContestAssignmentInfo }> = ({ token, assignment }) => {
  const [rows, setRows] = useState<ScoreboardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    contestApi
      .scoreboard(token, assignment.id)
      .then((r) => {
        if (cancelled) return;
        setRows(r.rows);
        setError(null);
      })
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [token, assignment.id, reload]);

  const set = assignment.set;
  /** Trên trang điểm lẻ viết 4,5. Tệp CSV giữ dạng 4.5 cho phần mềm bảng tính. */
  const cell = (r: ScoreboardRow, i: number, show = formatPoints): string => {
    const p = r.result?.problems[i];
    if (!p || !set.problems[i].itemId) return '';
    if (set.scoring === 'oi') return p.attempts ? show(oiScore(set.problems[i].points, p)) : '';
    if (p.solvedAtMin !== null) return `+${p.wrongBefore || ''} (${p.solvedAtMin}')`;
    return p.wrongBefore ? `-${p.wrongBefore}` : '';
  };
  const statusOf = (r: ScoreboardRow) => (!r.result ? 'Chưa làm' : r.result.endedAt ? 'Đã nộp' : 'Đang làm');

  const exportScores = () => {
    if (!rows) return;
    const head = ['Hạng', 'Học sinh', 'Trạng thái', ...set.problems.map((p) => p.label), set.scoring === 'oi' ? 'Tổng điểm' : 'Số bài', ...(set.scoring === 'icpc' ? ['Phút phạt'] : [])];
    const lines = rows.map((r) => [
      r.rank ?? '',
      csvText(r.displayName),
      statusOf(r),
      ...set.problems.map((_, i) => cell(r, i, String)),
      r.result ? (set.scoring === 'oi' ? r.result.score : r.result.solved) : '',
      ...(set.scoring === 'icpc' ? [r.result?.penaltyMin ?? ''] : []),
    ]);
    downloadCsv(`bang-diem-${assignment.title.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40)}.csv`, [head, ...lines]);
  };

  const errorLine = <ErrorLine text={error && `Chưa tải được bảng điểm: ${error}`} onRetry={() => setReload((n) => n + 1)} />;
  if (!rows) return error ? errorLine : <div className="text-sm font-bold text-slate-500 dark:text-slate-400">Đang tải bảng điểm…</div>;
  return (
    <div className="space-y-2">
      {errorLine}
      <div className="flex flex-wrap gap-2">
        <DuoButton variant="outline" size="sm" onClick={() => setReload((n) => n + 1)}>
          Tải lại
        </DuoButton>
        <DuoButton variant="outline" size="sm" onClick={exportScores}>
          <Download className="h-4 w-4" /> Tải CSV
        </DuoButton>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-2xs uppercase text-slate-500 dark:text-slate-400">
              <th className="py-1.5 pr-2">#</th>
              <th className="py-1.5 pr-3">Học sinh</th>
              {set.problems.map((p) => (
                <th key={p.label} className="py-1.5 pr-2 whitespace-nowrap" title={p.name}>
                  {p.label}
                </th>
              ))}
              <th className="py-1.5 pr-2">{set.scoring === 'oi' ? 'Tổng' : 'Bài'}</th>
              {set.scoring === 'icpc' && <th className="py-1.5 pr-2">Phạt</th>}
              <th className="py-1.5">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.studentId} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-1.5 pr-2 font-black tabular-nums">{r.rank ?? '—'}</td>
                <td className="py-1.5 pr-3 font-bold whitespace-nowrap">{r.displayName}</td>
                {set.problems.map((_, i) => (
                  <td key={i} className="py-1.5 pr-2 tabular-nums">
                    {cell(r, i)}
                  </td>
                ))}
                <td className="py-1.5 pr-2 font-black tabular-nums">
                  {r.result ? (set.scoring === 'oi' ? `${formatPoints(r.result.score)}/${formatPoints(r.result.maxScore)}` : r.result.solved) : ''}
                </td>
                {set.scoring === 'icpc' && <td className="py-1.5 pr-2 tabular-nums">{r.result?.penaltyMin ?? ''}</td>}
                <td className="py-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">{statusOf(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        Việc chấm diễn ra trên máy học sinh, nên bảng điểm này hợp để luyện tập, không nên dùng làm điểm kiểm tra chính thức.
      </p>
    </div>
  );
};

// ===== Bảng điều khiển =====
export const TeacherContestPanel: React.FC<{ token: string }> = ({ token }) => {
  const [section, setSection] = useState<Section>('assign');
  const [classes, setClasses] = useState<{ id: string; name: string; studentCount: number }[] | null>(null);
  const [sets, setSets] = useState<TeacherContestSet[] | null>(null);
  const [assignments, setAssignments] = useState<ContestAssignmentInfo[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reloadAll = useCallback(async () => {
    try {
      const [c, s, a] = await Promise.all([teacherClasses(token), contestApi.teacherSets(token), contestApi.teacherAssignments(token)]);
      setClasses(c);
      setSets(s.sets);
      setAssignments(a.assignments);
      setLoadError(null);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, [token]);
  useEffect(() => {
    void reloadAll();
  }, [reloadAll]);

  // ----- Giao đề -----
  const [setRef, setSetRef] = useState('');
  const [classIds, setClassIds] = useState<string[]>([]);
  const [asgTitle, setAsgTitle] = useState('');
  const [opensAt, setOpensAt] = useState('');
  const [closesAt, setClosesAt] = useState(() => toLocalInput(new Date(Date.now() + 7 * 86_400_000)));
  const [hideResults, setHideResults] = useState(false);
  const [assignMsg, setAssignMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const chosenSet = useMemo(() => {
    const own = sets?.find((s) => s.id === setRef);
    if (own) return { title: own.title, durationMin: own.durationMin, count: own.problems.length };
    const c = CATALOG.find((s) => s.id === setRef);
    return c ? { title: c.title, durationMin: c.durationMin, count: c.problems.length } : null;
  }, [setRef, sets]);

  const doAssign = async () => {
    setAssignMsg(null);
    if (!setRef) return setAssignMsg({ ok: false, text: 'Chọn một đề.' });
    if (classIds.length === 0) return setAssignMsg({ ok: false, text: 'Chọn ít nhất một lớp.' });
    setBusy(true);
    try {
      const r = await contestApi.assign(token, {
        setRef,
        classroomIds: classIds,
        title: asgTitle.trim() || undefined,
        opensAt: fromLocalInput(opensAt),
        closesAt: fromLocalInput(closesAt),
        hideResults,
      });
      setAssignMsg({ ok: true, text: `Đã giao cho ${r.assignments.length} lớp.` });
      setClassIds([]);
      void reloadAll();
    } catch (err) {
      setAssignMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  // ----- Đề đã giao -----
  const [openBoard, setOpenBoard] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const deleteAssignment = async (id: string) => {
    try {
      await contestApi.deleteAssignment(token, id);
      setConfirmDelete(null);
      void reloadAll();
    } catch (err) {
      setListError((err as Error).message);
    }
  };

  // ----- Ghép đề -----
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cDuration, setCDuration] = useState(150);
  const [cScoring, setCScoring] = useState<ContestScoring>('oi');
  const [cProblems, setCProblems] = useState<TeacherSetProblem[]>([]);
  const [query, setQuery] = useState('');
  const [composeMsg, setComposeMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const pickList = useMemo(() => {
    const q = fold(query.trim());
    const chosen = new Set(cProblems.map((p) => p.itemId));
    return [...PROBLEM_INDEX.keys()]
      .filter((id) => !chosen.has(id))
      .filter((id) => !q || fold(problemLabel(id)).includes(q))
      .slice(0, 60);
  }, [query, cProblems]);

  const resetComposer = () => {
    setEditingId(null);
    setCTitle('');
    setCDuration(150);
    setCScoring('oi');
    setCProblems([]);
  };
  const editSet = (s: TeacherContestSet) => {
    setEditingId(s.id);
    setCTitle(s.title);
    setCDuration(s.durationMin);
    setCScoring(s.scoring);
    setCProblems(s.problems);
    setComposeMsg(null);
    setSection('compose');
  };
  const move = (i: number, d: -1 | 1) =>
    setCProblems((ps) => {
      const j = i + d;
      if (j < 0 || j >= ps.length) return ps;
      const next = [...ps];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const saveSet = async () => {
    setComposeMsg(null);
    const input = { title: cTitle.trim(), durationMin: cDuration, scoring: cScoring, problems: cProblems };
    setBusy(true);
    try {
      if (editingId) await contestApi.updateSet(token, editingId, input);
      else await contestApi.createSet(token, input);
      setComposeMsg({ ok: true, text: editingId ? 'Đã lưu thay đổi. Các lần giao trước giữ nguyên đề cũ.' : 'Đã lưu đề. Bạn giao đề ở mục "Giao đề".' });
      resetComposer();
      void reloadAll();
    } catch (err) {
      setComposeMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const deleteSet = async (id: string) => {
    setConfirmDelete(null);
    try {
      await contestApi.deleteSet(token, id);
      if (editingId === id) resetComposer();
      void reloadAll();
    } catch (err) {
      setComposeMsg({ ok: false, text: (err as Error).message });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <Trophy className="h-6 w-6 shrink-0 text-violet-600" />
        <div>
          <h2 className="text-lg font-black">Đội tuyển</h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Giao bộ đề tính giờ cho lớp và xem bảng điểm. Học sinh nộp code hoặc tệp .py theo tên bài.</p>
        </div>
      </div>

      <div role="tablist" className="flex flex-wrap gap-2">
        {(
          [
            ['assign', 'Giao đề'],
            ['list', `Đề đã giao (${assignments?.length ?? '…'})`],
            ['compose', `Ghép đề (${sets?.length ?? '…'})`],
          ] as [Section, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={section === k}
            onClick={() => {
              setSection(k);
              setConfirmDelete(null);
              // Số em đã làm, đã nộp thay đổi trong lúc cả lớp đang thi
              if (k === 'list') void reloadAll();
            }}
            className={`shrink-0 rounded-2xl border-2 px-4 py-2 text-sm font-black ${
              section === k ? 'border-violet-500 bg-violet-600 text-white' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ErrorLine text={loadError && `Chưa tải được dữ liệu: ${loadError}`} onRetry={() => void reloadAll()} />

      {section === 'assign' && (
        <div className={`${PANEL} p-4 sm:p-5 space-y-4`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block md:col-span-2">
              <span className={LABEL}>Đề</span>
              <select value={setRef} onChange={(e) => setSetRef(e.target.value)} className={INPUT}>
                <option value="">Chọn đề…</option>
                {sets && sets.length > 0 && (
                  <optgroup label="Đề tôi ghép">
                    {sets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title} ({s.problems.length} bài, {s.durationMin} phút)
                      </option>
                    ))}
                  </optgroup>
                )}
                <optgroup label="Đề PyHero soạn">
                  {ORIGINAL_CONTEST_SETS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.problems.length} bài, {s.durationMin} phút)
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Đề thi thật có bài chấm được">
                  {GRADED_CATALOG.filter((s) => s.origin === 'real').map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.problems.filter((p) => p.itemId).length}/{s.problems.length} bài chấm được)
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className={LABEL}>Tên hiện cho học sinh</span>
              <input value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder={chosenSet?.title ?? 'Mặc định là tên đề'} className={INPUT} maxLength={120} />
            </label>
            <label className="block">
              <span className={LABEL}>Giờ mở (để trống: mở ngay)</span>
              <input type="datetime-local" value={opensAt} onChange={(e) => setOpensAt(e.target.value)} className={INPUT} />
            </label>
            <label className="block">
              <span className={LABEL}>Giờ đóng (để trống: không hạn)</span>
              <input type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} className={INPUT} />
            </label>
          </div>
          {chosenSet && (
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Mỗi em có {chosenSet.durationMin} phút tính từ lúc bấm bắt đầu, nhưng không quá giờ đóng. Mỗi em làm một lần.
            </p>
          )}
          <div>
            <span className={LABEL}>Lớp</span>
            {classes === null ? (
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400">{loadError ? 'Chưa tải được danh sách lớp.' : 'Đang tải lớp…'}</div>
            ) : classes.length === 0 ? (
              <div className="text-sm font-bold text-slate-500 dark:text-slate-400">Bạn chưa có lớp nào.</div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {classes.map((c) => (
                  <label key={c.id} className="inline-flex items-center gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 text-sm font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-violet-600"
                      checked={classIds.includes(c.id)}
                      onChange={(e) => setClassIds((ids) => (e.target.checked ? [...ids, c.id] : ids.filter((x) => x !== c.id)))}
                    />
                    {c.name} <span className="text-xs text-slate-500 dark:text-slate-400">({c.studentCount} HS)</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <label className="flex items-start gap-2.5 text-sm font-bold cursor-pointer select-none">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-violet-600" checked={hideResults} onChange={(e) => setHideResults(e.target.checked)} />
            <span>
              Ẩn kết quả chấm với học sinh đến khi kết thúc bài thi
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Giống phòng thi thật. Bảng điểm của giáo viên vẫn cập nhật sau mỗi lần nộp.</span>
            </span>
          </label>
          {assignMsg && (
            <div
              role="status"
              className={`rounded-2xl border-2 p-3 text-sm font-bold ${
                assignMsg.ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                  : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
              }`}
            >
              {assignMsg.text}
            </div>
          )}
          <DuoButton variant="purple" size="md" onClick={() => void doAssign()} disabled={busy}>
            Giao đề
          </DuoButton>
        </div>
      )}

      {section === 'list' && (
        <div className="space-y-3">
          <ErrorLine text={listError} />
          {assignments?.length === 0 && <div className={`${PANEL} p-6 text-sm font-bold text-slate-500 dark:text-slate-400`}>Chưa giao đề nào.</div>}
          {(assignments ?? []).map((a) => (
            <div key={a.id} className={`${PANEL} p-4 space-y-3`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-black">{a.title}</div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {a.classroomName} • {a.set.problems.length} bài, {a.set.durationMin} phút, {a.set.scoring === 'oi' ? 'OI' : 'ICPC'}
                    {a.hideResults ? ' • ẩn kết quả' : ''} • {a.opensAt ? `mở ${formatDateTime(a.opensAt)}` : 'mở ngay'}
                    {a.closesAt ? ` • đóng ${formatDateTime(a.closesAt)}` : ''}
                  </div>
                  <div className="text-xs font-bold mt-0.5">
                    Đã làm {a.startedCount ?? 0}/{a.studentCount ?? 0} • đã nộp {a.finishedCount ?? 0}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <DuoButton variant={openBoard === a.id ? 'slate' : 'blue'} size="sm" onClick={() => setOpenBoard((v) => (v === a.id ? null : a.id))}>
                    {openBoard === a.id ? 'Đóng bảng điểm' : 'Bảng điểm'}
                  </DuoButton>
                  {confirmDelete === a.id ? (
                    <>
                      <DuoButton variant="red" size="sm" onClick={() => void deleteAssignment(a.id)}>
                        Xóa cả kết quả
                      </DuoButton>
                      <DuoButton variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
                        Thôi
                      </DuoButton>
                    </>
                  ) : (
                    <DuoButton variant="outline" size="sm" onClick={() => setConfirmDelete(a.id)} aria-label={`Xóa ${a.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </DuoButton>
                  )}
                </div>
              </div>
              {openBoard === a.id && <Scoreboard token={token} assignment={a} />}
            </div>
          ))}
        </div>
      )}

      {section === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`${PANEL} p-4 sm:p-5 space-y-3 lg:col-span-7`}>
            <div className="font-black">{editingId ? 'Sửa đề' : 'Đề mới'}</div>
            <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
              <label className="block sm:col-span-6">
                <span className={LABEL}>Tên đề</span>
                <input value={cTitle} onChange={(e) => setCTitle(e.target.value)} maxLength={120} placeholder="Đề ôn tuần 3" className={INPUT} />
              </label>
              <label className="block sm:col-span-3">
                <span className={LABEL}>Thời gian (phút)</span>
                <input
                  type="number"
                  min={MIN_DURATION_MIN}
                  max={MAX_DURATION_MIN}
                  value={cDuration}
                  onChange={(e) => setCDuration(Number(e.target.value))}
                  className={INPUT}
                />
              </label>
              <label className="block sm:col-span-3">
                <span className={LABEL}>Cách tính điểm</span>
                <select value={cScoring} onChange={(e) => setCScoring(e.target.value as ContestScoring)} className={INPUT}>
                  <option value="oi">OI: đạt test nào được điểm test đó</option>
                  <option value="icpc">ICPC: đúng hết mới tính, xét thời gian</option>
                </select>
              </label>
            </div>
            <div>
              <span className={LABEL}>
                Bài trong đề ({cProblems.length}/{MAX_TEACHER_SET_PROBLEMS})
              </span>
              {cProblems.length === 0 && <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">Chọn bài ở danh sách bên cạnh.</div>}
              <ol className="space-y-2">
                {cProblems.map((p, i) => (
                  <li key={p.itemId} className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 px-3 py-2">
                    <span className="font-black w-14 shrink-0">{cScoring === 'icpc' ? String.fromCharCode(65 + i) : `Bài ${i + 1}`}</span>
                    <span className="flex-1 min-w-0 text-sm font-semibold break-words">{problemLabel(p.itemId)}</span>
                    {cScoring === 'oi' && (
                      <input
                        type="number"
                        min={0.25}
                        max={1000}
                        step={0.25}
                        value={p.points}
                        aria-label="Điểm"
                        onChange={(e) => setCProblems((ps) => ps.map((x, k) => (k === i ? { ...x, points: Number(e.target.value) } : x)))}
                        className="w-20 rounded-lg border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-sm font-bold"
                      />
                    )}
                    <button type="button" aria-label="Lên" onClick={() => move(i, -1)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Xuống" onClick={() => move(i, 1)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Bỏ bài"
                      onClick={() => setCProblems((ps) => ps.filter((_, k) => k !== i))}
                      className="p-1 rounded-lg text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            {composeMsg && (
              <div
                role="status"
                className={`rounded-2xl border-2 p-3 text-sm font-bold ${
                  composeMsg.ok
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100'
                    : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-100'
                }`}
              >
                {composeMsg.text}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <DuoButton variant="green" size="md" onClick={() => void saveSet()} disabled={busy || cProblems.length === 0}>
                {editingId ? 'Lưu thay đổi' : 'Lưu đề'}
              </DuoButton>
              {editingId && (
                <DuoButton variant="outline" size="md" onClick={resetComposer}>
                  Thôi sửa
                </DuoButton>
              )}
            </div>

            {sets && sets.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className={LABEL}>Đề đã lưu</span>
                <ul className="space-y-1.5">
                  {sets.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-bold">
                        {s.title} <span className="text-xs text-slate-500 dark:text-slate-400">({s.problems.length} bài, {s.durationMin} phút)</span>
                      </span>
                      <span className="flex gap-1.5">
                        <DuoButton variant="outline" size="sm" onClick={() => editSet(s)}>
                          Sửa
                        </DuoButton>
                        {confirmDelete === s.id ? (
                          <>
                            <DuoButton variant="red" size="sm" onClick={() => void deleteSet(s.id)}>
                              Xóa đề
                            </DuoButton>
                            <DuoButton variant="outline" size="sm" onClick={() => setConfirmDelete(null)}>
                              Thôi
                            </DuoButton>
                          </>
                        ) : (
                          <DuoButton variant="outline" size="sm" onClick={() => setConfirmDelete(s.id)} aria-label={`Xóa ${s.title}`}>
                            <Trash2 className="h-4 w-4" />
                          </DuoButton>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className={`${PANEL} p-4 sm:p-5 space-y-3 lg:col-span-5`}>
            <label className="block">
              <span className={LABEL}>Tìm bài chấm được ({PROBLEM_INDEX.size} bài)</span>
              <span className="relative block">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="mê cung, Nam Định, quy hoạch động…" className={`${INPUT} pl-8`} />
              </span>
            </label>
            <ul className="space-y-1.5 max-h-[28rem] overflow-y-auto pr-1">
              {pickList.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    disabled={cProblems.length >= MAX_TEACHER_SET_PROBLEMS}
                    onClick={() => setCProblems((ps) => [...ps, { itemId: id, points: 100 }])}
                    className="w-full text-left flex items-start gap-2 rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-2 text-sm hover:border-violet-400 disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4 mt-0.5 shrink-0 text-violet-600" />
                    <span className="font-semibold break-words">{problemLabel(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
