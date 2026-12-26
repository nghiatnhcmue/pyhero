import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, EyeOff, RotateCcw } from 'lucide-react';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { apiClient } from '../../lib/apiClient.ts';
import type { TeacherBankItem } from '../../lib/bank/itemContent.ts';
import type { ExerciseLevel } from '../../types/curriculum.ts';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

export const AdminBankTab: React.FC<{
  token: string;
  onNotice: (msg: string, ok?: boolean) => void;
}> = ({ token, onNotice }) => {
  const [filter, setFilter] = useState<'pending' | 'published'>('pending');
  const [items, setItems] = useState<TeacherBankItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [overrides, setOverrides] = useState<
    Record<string, { unitId: string; level: ExerciseLevel; note: string; updatedAt: string }>
  >({});

  const request = useRef(0);
  const loadList = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    try {
      const res = await apiClient.adminBankList(token, filter);
      if (current !== request.current) return;
      setLoadFailed(false);
      const list = res.items || [];
      setItems(list);
      setOverrides((prev) => {
        const next = { ...prev };
        for (const it of list) {
          // Giáo viên đã sửa bài thì lấy lại Unit và mức độ mới của bài
          if (next[it.id]?.updatedAt !== it.updatedAt) {
            next[it.id] = { unitId: it.unitId, level: it.level, note: '', updatedAt: it.updatedAt };
          }
        }
        return next;
      });
    } catch (err) {
      if (current !== request.current) return;
      setItems([]);
      setLoadFailed(true);
      onNotice(err instanceof Error ? err.message : 'Không tải được danh sách Kho bài.', false);
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [token, filter, onNotice]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleReview = async (
    item: TeacherBankItem,
    action: 'approve' | 'reject' | 'unpublish',
  ) => {
    const ov = overrides[item.id] ?? { unitId: item.unitId, level: item.level, note: '', updatedAt: item.updatedAt };
    setBusyId(item.id);
    try {
      await apiClient.adminBankReview(token, item.id, {
        action,
        expectedUpdatedAt: item.updatedAt,
        unitId: ov.unitId,
        level: ov.level,
        note: ov.note.trim(),
      });
      onNotice(
        action === 'approve'
          ? 'Đã duyệt và đưa bài vào Kho chung!'
          : action === 'unpublish'
            ? 'Đã gỡ bài khỏi Kho chung.'
            : 'Đã trả bài lại cho giáo viên kèm góp ý.',
      );
      await loadList();
    } catch (err) {
      onNotice(err instanceof Error ? err.message : 'Thao tác duyệt thất bại.', false);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`rounded-xl px-3.5 py-2 text-xs font-black border-2 cursor-pointer ${
              filter === 'pending'
                ? 'bg-amber-50 border-amber-500 text-amber-900 dark:bg-amber-950/50 dark:text-amber-100'
                : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            Chờ duyệt
          </button>
          <button
            type="button"
            onClick={() => setFilter('published')}
            className={`rounded-xl px-3.5 py-2 text-xs font-black border-2 cursor-pointer ${
              filter === 'published'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-[#0B1220] dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            Đã đăng Kho chung
          </button>
        </div>
        <button
          type="button"
          onClick={() => void loadList()}
          className="text-xs font-black text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
        >
          Làm mới
        </button>
      </div>

      {loading ? (
        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 py-4">Đang tải...</div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
          {loadFailed
            ? 'Chưa tải được danh sách. Bấm "Làm mới" để thử lại.'
            : filter === 'pending'
              ? 'Hiện không có bài nào đang chờ duyệt.'
              : 'Chưa có bài giáo viên nào trong Kho chung.'}
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const ov = overrides[item.id] ?? { unitId: item.unitId, level: item.level, note: '', updatedAt: item.updatedAt };
            const ex = item.exercise;
            const busy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/60 dark:bg-[#0E1726]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-black text-slate-900 dark:text-white whitespace-pre-line">
                      {ex.type === 'code_boss' ? ex.title : ex.prompt}
                    </div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Tác giả: {item.authorName} • {ex.type === 'code_boss' ? 'Viết code' : 'Trắc nghiệm'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={ov.unitId}
                      onChange={(e) =>
                        setOverrides((prev) => ({
                          ...prev,
                          [item.id]: { ...ov, unitId: e.target.value },
                        }))
                      }
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-2.5 py-1 text-xs font-bold"
                    >
                      {CURRICULUM_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          Unit {u.number}
                        </option>
                      ))}
                    </select>
                    <select
                      value={ov.level}
                      onChange={(e) =>
                        setOverrides((prev) => ({
                          ...prev,
                          [item.id]: { ...ov, level: Number(e.target.value) as ExerciseLevel },
                        }))
                      }
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-2.5 py-1 text-xs font-bold"
                    >
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <option key={lv} value={lv}>
                          Mức {lv}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {ex.type === 'code_boss' ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 whitespace-pre-line">{ex.prompt}</p>
                    <MacCodeWindow filename="loi_giai_de_xuat.py" code={ex.solutionCode} />
                  </div>
                ) : (
                  <div className="text-xs space-y-1">
                    {ex.code && <MacCodeWindow filename="minh_hoa.py" code={ex.code} />}
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {ex.options.map((opt, idx) => (
                        <div
                          key={idx}
                          className={`rounded-lg border px-2.5 py-1 font-bold ${
                            idx === ex.correctIndex
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-white border-slate-200 dark:bg-[#131F2E] dark:border-slate-700'
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    value={ov.note}
                    onChange={(e) =>
                      setOverrides((prev) => ({ ...prev, [item.id]: { ...ov, note: e.target.value } }))
                    }
                    placeholder="Ghi chú duyệt / lí do trả lại (≥ 5 ký tự khi trả lại hoặc gỡ)..."
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-2 text-xs font-semibold"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    {filter === 'pending' ? (
                      <>
                        <DuoButton
                          type="button"
                          size="sm"
                          variant="green"
                          disabled={busy}
                          onClick={() => void handleReview(item, 'approve')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Duyệt
                        </DuoButton>
                        <DuoButton
                          type="button"
                          size="sm"
                          variant="red"
                          disabled={busy}
                          onClick={() => void handleReview(item, 'reject')}
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Trả lại
                        </DuoButton>
                      </>
                    ) : (
                      <DuoButton
                        type="button"
                        size="sm"
                        variant="red"
                        disabled={busy}
                        onClick={() => void handleReview(item, 'unpublish')}
                      >
                        <EyeOff className="h-3.5 w-3.5" /> Gỡ khỏi Kho chung
                      </DuoButton>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
