import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardCheck, Pencil, Trash2 } from 'lucide-react';
import { getCachedSystemBankForUnit, loadSystemBankForUnit, type ResolvedBankItem } from '../../data/bank/loader.ts';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { apiClient, type AssignmentWithDone, type ClassDashboard } from '../../lib/apiClient.ts';
import { itemTitle, type PublicBankItem, type TeacherBankItem } from '../../lib/bank/itemContent.ts';
import { retryOrReload } from '../../lib/chunks.ts';
import { formatDueDate, isPastDue } from '../../lib/dates.ts';
import { describeAssignment } from '../../lib/engine/assignments.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import type { Exercise, ExerciseLevel } from '../../types/curriculum.ts';
import { Lock3DIcon, Unlock3DIcon } from '../icons/PyHeroIcons.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { ToggleSwitch } from '../ui/ToggleSwitch.tsx';
import { AssignmentEditDialog } from './AssignmentEditDialog.tsx';
import { AssignmentResultsModal } from './AssignmentResultsModal.tsx';

const RECENT_ASSIGNMENTS = 5;

interface AssignTabProps {
  token: string;
  dashboard: ClassDashboard;
  /** Thẻ này đang được xem. Thẻ luôn được giữ lại để bài đang soạn không mất khi thầy cô qua thẻ khác. */
  active: boolean;
  notify: (text: string, ok?: boolean) => void;
  notifyError: (err: unknown, fallback: string) => void;
  onToggleUnlock: (unitId: string) => void;
  onChanged: () => Promise<void>;
}

export const AssignTab: React.FC<AssignTabProps> = ({
  token,
  dashboard,
  active,
  notify,
  notifyError,
  onToggleUnlock,
  onChanged,
}) => {
  const [busy, setBusy] = useState(false);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignUnits, setAssignUnits] = useState<string[]>([]);
  const [assignItemIds, setAssignItemIds] = useState<string[]>([]);
  const [assignBankUnit, setAssignBankUnit] = useState<string>('unit-1');
  const [assignBankLevel, setAssignBankLevel] = useState<'all' | ExerciseLevel>('all');
  const [assignPublicItems, setAssignPublicItems] = useState<PublicBankItem[]>([]);
  const [assignOwnItems, setAssignOwnItems] = useState<TeacherBankItem[]>([]);
  const [assignSystemItems, setAssignSystemItems] = useState<ResolvedBankItem[]>(
    () => getCachedSystemBankForUnit('unit-1') ?? [],
  );
  const [assignRequireBoss, setAssignRequireBoss] = useState(true);
  const [assignAlsoUnlock, setAssignAlsoUnlock] = useState(true);
  const [assignDueAt, setAssignDueAt] = useState('');
  const [assignBankStatus, setAssignBankStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const [confirmAssignmentId, setConfirmAssignmentId] = useState<string | null>(null);
  const [resultsOf, setResultsOf] = useState<AssignmentWithDone | null>(null);
  const [editing, setEditing] = useState<AssignmentWithDone | null>(null);
  const [showAll, setShowAll] = useState(false);
  const nothingPicked = assignUnits.length === 0 && assignItemIds.length === 0;

  const bankRequest = useRef(0);
  const refreshBankForAssign = useCallback(async () => {
    const request = ++bankRequest.current;
    setAssignBankStatus('loading');
    const [system, shared, own] = await Promise.allSettled([
      loadSystemBankForUnit(assignBankUnit),
      apiClient.bankPublicItems(assignBankUnit),
      apiClient.teacherBankList(token),
    ]);
    // Đã chọn Unit khác trong lúc chờ
    if (request !== bankRequest.current) return;
    if (system.status === 'fulfilled') setAssignSystemItems(system.value);
    if (shared.status === 'fulfilled') setAssignPublicItems(shared.value.items || []);
    if (own.status === 'fulfilled') setAssignOwnItems(own.value.items || []);
    setAssignBankStatus([system, shared, own].some((r) => r.status === 'rejected') ? 'error' : 'ok');
  }, [token, assignBankUnit]);

  useEffect(() => {
    if (!active) return;
    const cached = getCachedSystemBankForUnit(assignBankUnit);
    if (cached) setAssignSystemItems(cached);
    void refreshBankForAssign();
  }, [active, assignBankUnit, refreshBankForAssign]);

  const assignBankCandidates = useMemo(() => {
    const map = new Map<string, { id: string; level: ExerciseLevel; source: string; exercise: Exercise }>();
    for (const it of assignSystemItems) {
      if (it.unitId === assignBankUnit) {
        map.set(it.id, { id: it.id, level: it.level, source: 'Hệ thống', exercise: it.exercise });
      }
    }
    for (const it of assignOwnItems) {
      if (it.unitId === assignBankUnit && it.status !== 'archived') {
        map.set(it.id, { id: it.id, level: it.level, source: 'Bài GV soạn', exercise: it.exercise });
      }
    }
    for (const it of assignPublicItems) {
      if (it.unitId === assignBankUnit && !map.has(it.id)) {
        map.set(it.id, { id: it.id, level: it.level, source: it.authorName, exercise: it.exercise });
      }
    }
    return [...map.values()].filter((it) => assignBankLevel === 'all' || it.level === assignBankLevel);
  }, [assignBankUnit, assignBankLevel, assignSystemItems, assignOwnItems, assignPublicItems]);

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nothingPicked) return;
    setBusy(true);
    try {
      await apiClient.teacherCreateAssignment(token, dashboard.classroom.id, {
        title: assignTitle.trim(),
        unitIds: assignUnits,
        itemIds: assignItemIds,
        requireBoss: assignRequireBoss,
        alsoUnlockUnits: assignAlsoUnlock,
        dueAt: assignDueAt.trim() || undefined,
      });
      setAssignTitle('');
      setAssignUnits([]);
      setAssignItemIds([]);
      setAssignDueAt('');
      await onChanged();
      notify('Đã giao bài tập cho cả lớp!');
    } catch (err) {
      notifyError(err, 'Lỗi giao bài.');
    } finally {
      setBusy(false);
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    setBusy(true);
    try {
      await apiClient.teacherDeleteAssignment(token, assignmentId);
      setConfirmAssignmentId(null);
      await onChanged();
    } catch (err) {
      notifyError(err, 'Không xóa được bài đã giao.');
    } finally {
      setBusy(false);
    }
  };

  const today = toDateStr(new Date());
  const shownAssignments = showAll ? dashboard.assignments : dashboard.assignments.slice(0, RECENT_ASSIGNMENTS);
  return (
    <div className="space-y-6">
      {dashboard.assignments.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-sm font-black">Các bài đã giao ({dashboard.assignments.length})</h3>
          {shownAssignments.map((asg) => (
            <div
              key={asg.id}
              className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <div className="font-black text-sm break-words">{asg.title}</div>
                <div className="text-slate-600 dark:text-slate-400 font-semibold">
                  {describeAssignment(asg)}
                  {asg.dueAt ? ` • Hạn ${formatDueDate(asg.dueAt)}` : ''}
                  {asg.dueAt && isPastDue(asg.dueAt, today) ? ' (đã qua)' : ''}
                </div>
                <div className="font-black text-emerald-700 dark:text-emerald-300">
                  {asg.doneCount}/{dashboard.students.length} học sinh đã xong
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <DuoButton type="button" variant="outline" size="sm" onClick={() => setResultsOf(asg)}>
                  <ClipboardCheck className="h-3.5 w-3.5" /> Kết quả
                </DuoButton>
                <DuoButton type="button" variant="outline" size="sm" onClick={() => setEditing(asg)}>
                  <Pencil className="h-3.5 w-3.5" /> Sửa
                </DuoButton>
                {confirmAssignmentId === asg.id ? (
                  <>
                    <DuoButton type="button" variant="red" size="sm" disabled={busy} onClick={() => void deleteAssignment(asg.id)}>
                      Xóa bài giao
                    </DuoButton>
                    <DuoButton type="button" variant="outline" size="sm" onClick={() => setConfirmAssignmentId(null)}>
                      Thôi
                    </DuoButton>
                  </>
                ) : (
                  <button
                    type="button"
                    aria-label={`Xóa ${asg.title}`}
                    onClick={() => setConfirmAssignmentId(asg.id)}
                    className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {shownAssignments.length < dashboard.assignments.length && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="text-xs font-black text-sky-700 dark:text-sky-300 underline cursor-pointer"
            >
              Xem cả {dashboard.assignments.length} bài đã giao
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={handleCreateAssignment}
        className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1726] p-5 space-y-4"
      >
        <div>
          <h3 className="text-base font-black">Giao bài tập mới cho lớp</h3>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Chọn Unit cần học, bài cụ thể trong Kho, hoặc cả hai.
          </p>
        </div>
        <input
          required
          aria-label="Tiêu đề bài giao"
          value={assignTitle}
          onChange={(e) => setAssignTitle(e.target.value)}
          placeholder="Tiêu đề (VD: Thực hành Tuần 6 — Vòng lặp for)"
          className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-sky-500"
        />

        <div className="flex flex-wrap gap-2">
          {CURRICULUM_UNITS.map((u) => {
            const picked = assignUnits.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                aria-pressed={picked}
                onClick={() =>
                  setAssignUnits((prev) =>
                    picked ? prev.filter((x) => x !== u.id) : [...prev, u.id],
                  )
                }
                className={`rounded-xl px-3 py-1.5 text-xs font-black border-2 transition cursor-pointer ${
                  picked
                    ? 'bg-sky-700 border-sky-800 text-white shadow-[0_2px_0_#075985]'
                    : 'bg-white border-slate-200 text-slate-600 dark:bg-[#131F2E] dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                Unit {u.number}: {u.title}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black uppercase text-slate-500 dark:text-slate-400">
                Bài cụ thể trong Kho bài tập (hệ thống & bài GV soạn)
              </div>
              <div className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
                Đã chọn {assignItemIds.length} bài.
              </div>
            </div>
            {assignItemIds.length > 0 && (
              <button
                type="button"
                onClick={() => setAssignItemIds([])}
                className="text-xs font-black text-rose-500 hover:underline cursor-pointer"
              >
                Bỏ chọn tất cả ({assignItemIds.length})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Unit trong Kho bài"
              value={assignBankUnit}
              onChange={(e) => setAssignBankUnit(e.target.value)}
              className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-1.5 text-xs font-bold"
            >
              {CURRICULUM_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title}
                </option>
              ))}
            </select>
            <select
              aria-label="Mức độ"
              value={assignBankLevel === 'all' ? 'all' : String(assignBankLevel)}
              onChange={(e) =>
                setAssignBankLevel(e.target.value === 'all' ? 'all' : (Number(e.target.value) as ExerciseLevel))
              }
              className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-1.5 text-xs font-bold"
            >
              <option value="all">Mọi mức độ (1–5)</option>
              <option value="1">Mức 1 • Nhận biết</option>
              <option value="2">Mức 2 • Thông hiểu</option>
              <option value="3">Mức 3 • Vận dụng</option>
              <option value="4">Mức 4 • Nâng cao</option>
              <option value="5">Mức 5 • Thử thách</option>
            </select>
          </div>

          {assignBankStatus === 'error' && (
            <div role="alert" className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
              Chưa tải được đủ bài của Unit này.
              <button
                type="button"
                onClick={() => retryOrReload(() => void refreshBankForAssign())}
                className="underline cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}
          {assignBankStatus !== 'error' && assignBankCandidates.length === 0 && (
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {assignBankStatus === 'loading' ? 'Đang tải danh sách bài…' : 'Không có bài nào ở mức độ này.'}
            </div>
          )}
          <div className="max-h-56 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 pr-1">
            {assignBankCandidates.map((it) => {
              const checked = assignItemIds.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    setAssignItemIds((prev) =>
                      checked ? prev.filter((x) => x !== it.id) : [...prev, it.id],
                    )
                  }
                  className={`text-left rounded-xl border-2 px-3 py-2 text-xs transition cursor-pointer ${
                    checked
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100'
                      : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="font-black text-2xs uppercase text-indigo-600 dark:text-indigo-400">
                      Mức {it.level} • {it.exercise.type === 'code_boss' ? 'Code' : 'Trắc nghiệm'}
                    </span>
                    <span className="text-2xs font-bold text-slate-500 dark:text-slate-400">{it.source}</span>
                  </div>
                  <div className="font-extrabold line-clamp-1">{itemTitle(it.exercise)}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 pt-1">
          {assignUnits.length > 0 && (
            <>
              <ToggleSwitch
                checked={assignRequireBoss}
                onChange={setAssignRequireBoss}
                label="Bắt buộc vượt Ải Boss"
              />
              <ToggleSwitch
                checked={assignAlsoUnlock}
                onChange={setAssignAlsoUnlock}
                label="Tự động mở khóa các Unit đã chọn"
              />
            </>
          )}
          <label className="flex items-center gap-2 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            Hạn nộp:
            <input
              type="date"
              min={toDateStr(new Date())}
              value={assignDueAt}
              onChange={(e) => setAssignDueAt(e.target.value)}
              className="rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1.5 text-xs font-bold"
            />
          </label>
        </div>

        <DuoButton
          type="submit"
          variant="blue"
          size="md"
          disabled={busy || nothingPicked}
        >
          Giao bài cho lớp
        </DuoButton>
        {assignTitle.trim() && nothingPicked && (
          <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
            Hãy chọn ít nhất một Unit hoặc một bài trong Kho.
          </p>
        )}
      </form>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-black">Mở khóa Chuyên đề cho cả lớp</h3>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Học sinh vào học ngay được, không cần học xong các Unit trước.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CURRICULUM_UNITS.map((u) => {
            const open = dashboard.classroom.unlockedUnits.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                aria-pressed={open}
                onClick={() => onToggleUnlock(u.id)}
                className={`rounded-2xl border-2 p-3.5 text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  open
                    ? 'bg-emerald-50 border-[#58CC02] text-emerald-900 shadow-[0_4px_0_#46A302] dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-emerald-100 dark:shadow-[0_4px_0_#064E3B]'
                    : 'bg-slate-50 border-slate-200 text-slate-600 shadow-[0_3px_0_#E2E8F0] hover:bg-slate-100 dark:hover:bg-slate-800 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300 dark:shadow-[0_3px_0_#090F1A]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black">
                    {open ? <Unlock3DIcon size={18} /> : <Lock3DIcon size={18} />}
                    <span>UNIT {u.number}</span>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-2xs font-black ${
                      open
                        ? 'bg-lime-700 text-white'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {open ? 'ĐANG MỞ' : 'KHÓA'}
                  </span>
                </div>
                <div className="text-xs font-black leading-snug">{u.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {resultsOf && <AssignmentResultsModal token={token} assignment={resultsOf} onClose={() => setResultsOf(null)} />}
      {editing && (
        <AssignmentEditDialog
          token={token}
          assignment={editing}
          notifyError={notifyError}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            notify('Đã lưu thay đổi của bài giao.');
            await onChanged();
          }}
        />
      )}
    </div>
  );
};
