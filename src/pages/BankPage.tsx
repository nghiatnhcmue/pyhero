import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Code2, Filter, Layers, Play } from 'lucide-react';
import {
  getCachedSystemBankForUnit,
  loadSystemBankForUnit,
  loadSystemItemsByIds,
  type ResolvedBankItem,
} from '../data/bank/loader.ts';
import { conceptLabel } from '../data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS } from '../data/curriculum/index.ts';
import { apiClient } from '../lib/apiClient.ts';
import type { PublicBankItem } from '../lib/bank/itemContent.ts';
import { retryOrReload } from '../lib/chunks.ts';
import { itemXp } from '../lib/engine/progress.ts';
import { safeInternalPath } from '../lib/safePath.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { Exercise, ExerciseLevel } from '../types/curriculum.ts';
import { BoltGem3DIcon, NavBank3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { LessonPage, type LessonSet } from './LessonPage.tsx';

const LEVEL_NAMES: Record<ExerciseLevel, string> = {
  1: 'Mức 1 • Nhận biết',
  2: 'Mức 2 • Thông hiểu',
  3: 'Mức 3 • Vận dụng',
  4: 'Mức 4 • Nâng cao',
  5: 'Mức 5 • Thử thách',
};

const LEVEL_BADGE: Record<ExerciseLevel, string> = {
  1: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  2: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  3: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
  4: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  5: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
};

export const BankPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state } = useAppStore();

  const paramUnit = searchParams.get('unit');
  const selectedUnitId = CURRICULUM_UNITS.some((u) => u.id === paramUnit) ? paramUnit! : 'unit-1';

  const [levelFilter, setLevelFilter] = useState<'all' | ExerciseLevel>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'code' | 'quick'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [publicItems, setPublicItems] = useState<PublicBankItem[]>([]);
  const [systemItems, setSystemItems] = useState<ResolvedBankItem[]>(
    () => getCachedSystemBankForUnit(selectedUnitId) ?? [],
  );
  const [loadingSystem, setLoadingSystem] = useState(() => !getCachedSystemBankForUnit(selectedUnitId));
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [systemError, setSystemError] = useState(false);
  const [publicError, setPublicError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // Đổi Unit thì bỏ ngay danh sách của Unit trước, không để bài cũ nằm dưới tên Unit mới
    const cached = getCachedSystemBankForUnit(selectedUnitId);
    setSystemItems(cached ?? []);
    setPublicItems([]);
    setSystemError(false);
    setPublicError(false);
    setLoadingSystem(!cached);
    if (!cached) {
      void loadSystemBankForUnit(selectedUnitId)
        .then((items) => {
          if (!cancelled) setSystemItems(items);
        })
        .catch(() => {
          if (!cancelled) setSystemError(true);
        })
        .finally(() => {
          if (!cancelled) setLoadingSystem(false);
        });
    }

    setLoadingPublic(true);
    void apiClient
      .bankPublicItems(selectedUnitId)
      .then((res) => {
        if (!cancelled) setPublicItems(res.items || []);
      })
      .catch(() => {
        if (!cancelled) setPublicError(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingPublic(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedUnitId, reload]);

  const unit = CURRICULUM_UNITS.find((u) => u.id === selectedUnitId) ?? CURRICULUM_UNITS[0];

  const allItems = useMemo(() => {
    const teacher = publicItems.map((it) => ({
      id: it.id,
      unitId: it.unitId,
      level: it.level,
      authorName: it.authorName,
      isSystem: false,
      exercise: it.exercise,
    }));
    return [...systemItems, ...teacher];
  }, [systemItems, publicItems]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      const isCode = item.exercise.type === 'code_boss';
      if (kindFilter === 'code' && !isCode) return false;
      if (kindFilter === 'quick' && isCode) return false;
      const passed = Boolean(state.itemResults[item.id]?.passed);
      if (statusFilter === 'done' && !passed) return false;
      if (statusFilter === 'todo' && passed) return false;
      return true;
    });
  }, [allItems, levelFilter, kindFilter, statusFilter, state.itemResults]);

  const solvedCount = useMemo(
    () => allItems.filter((item) => Boolean(state.itemResults[item.id]?.passed)).length,
    [allItems, state.itemResults],
  );

  const launchSet = (itemIds: string[], title: string) => {
    if (itemIds.length === 0) return;
    const qs = new URLSearchParams({
      items: itemIds.join(','),
      back: `/bank?unit=${selectedUnitId}`,
      title,
    });
    navigate(`/play?${qs.toString()}`);
  };

  const todoFive = filteredItems.filter((i) => !state.itemResults[i.id]?.passed).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-sky-500 to-blue-600 text-white p-5 sm:p-6 shadow-[0_6px_0_#1D4ED8]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <NavBank3DIcon size={46} className="shrink-0" />
            <div>
              <div className="text-xs font-black uppercase tracking-wider opacity-90">
                Kho bài tập PyHero • 23 Chuyên đề
              </div>
              <h1 className="text-2xl font-black mt-0.5">
                Unit {unit.number}: {unit.title}
              </h1>
              <p className="text-xs sm:text-sm font-bold opacity-90 mt-0.5">
                Đã vượt {solvedCount}/{allItems.length} bài trong chuyên đề này
                {loadingSystem ? ' • Đang tải kho bài Unit...' : loadingPublic ? ' • Đang tải bài đóng góp...' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {todoFive.length > 0 && (
              <DuoButton
                variant="amber"
                size="md"
                onClick={() => launchSet(todoFive.map((i) => i.id), `Luyện ${todoFive.length} bài Unit ${unit.number}`)}
              >
                <Play className="h-4 w-4 fill-current" /> Luyện nhanh {todoFive.length} bài chưa đạt
              </DuoButton>
            )}
          </div>
        </div>
      </div>

      {/* Bộ lọc Unit & Mức độ */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 sm:p-5 space-y-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5">
            <label className="block text-[11px] font-black uppercase text-slate-500 mb-1">Chuyên đề (Unit)</label>
            <select
              value={selectedUnitId}
              onChange={(e) => setSearchParams({ unit: e.target.value })}
              className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3 py-2 text-sm font-extrabold focus:outline-none focus:border-sky-500"
            >
              {CURRICULUM_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-7 flex flex-wrap gap-2 items-end">
            <div>
              <div className="text-[11px] font-black uppercase text-slate-500 mb-1 flex items-center gap-1">
                <Layers className="h-3 w-3" /> Mức độ
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setLevelFilter('all')}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-black border cursor-pointer ${
                    levelFilter === 'all'
                      ? 'bg-sky-500 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-[#0B1220] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Tất cả
                </button>
                {([1, 2, 3, 4, 5] as const).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevelFilter(lv)}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-black border cursor-pointer ${
                      levelFilter === lv
                        ? 'bg-sky-500 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-[#0B1220] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Mức {lv}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs font-black">
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Filter className="h-3.5 w-3.5" /> Loại:
            </span>
            {(
              [
                ['all', 'Tất cả'],
                ['code', 'Viết code'],
                ['quick', 'Câu hỏi nhanh'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setKindFilter(val)}
                className={`rounded-xl px-2.5 py-1 border cursor-pointer ${
                  kindFilter === val
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-400'
                    : 'bg-slate-50 dark:bg-[#0B1220] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-black">
            {(
              [
                ['all', `Tất cả (${allItems.length})`],
                ['todo', 'Chưa đạt'],
                ['done', 'Đã đạt'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`rounded-xl px-2.5 py-1 border cursor-pointer ${
                  statusFilter === val
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-[#0B1220] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {(systemError || publicError) && (
        <div
          role="alert"
          className="rounded-3xl border-2 border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-rose-800 dark:text-rose-200"
        >
          <span>
            {systemError ? 'Chưa tải được kho bài của Unit này.' : 'Chưa tải được bài do giáo viên đóng góp.'} Kiểm tra mạng
            rồi thử lại.
          </span>
          <DuoButton size="sm" variant="outline" onClick={() => retryOrReload(() => setReload((n) => n + 1))}>
            Thử lại
          </DuoButton>
        </div>
      )}

      {/* Danh sách bài tập */}
      {systemError && allItems.length === 0 ? null : loadingSystem && systemItems.length === 0 ? (
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6">
          <BibiMascot
            mood="thinking"
            size={84}
            bubbleText={`Đang tải ${unit.title} (60 bài tập hệ thống)...`}
          />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6">
          <BibiMascot
            mood="happy"
            size={84}
            bubbleText="Không có bài nào khớp bộ lọc hiện tại. Hãy thử chọn Mức độ hoặc Loại khác nhé!"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isCode = item.exercise.type === 'code_boss';
            const res = state.itemResults[item.id];
            const passed = Boolean(res?.passed);
            const title =
              item.exercise.type === 'code_boss'
                ? item.exercise.title
                : item.exercise.prompt.split('\n')[0].slice(0, 72);
            const xp = itemXp(isCode, item.level);

            return (
              <div
                key={item.id}
                className={`rounded-3xl border-2 p-4 flex flex-col justify-between gap-3 transition ${
                  passed
                    ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/25 dark:border-emerald-800'
                    : 'bg-white border-slate-200 dark:bg-[#131F2E] dark:border-slate-800 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${LEVEL_BADGE[item.level]}`}>
                      {LEVEL_NAMES[item.level]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-sky-600 dark:text-sky-400">
                      <BoltGem3DIcon size={14} /> +{xp} XP
                    </span>
                  </div>

                  <div className="flex items-start gap-2">
                    {isCode && <Code2 className="h-4 w-4 text-purple-500 shrink-0 mt-0.5" />}
                    <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">{title}</h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span>{conceptLabel(item.exercise.conceptTag)}</span>
                    {!item.isSystem && (
                      <span className="rounded-md bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 px-1.5 py-0.5 text-[10px] font-black">
                        GV {item.authorName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {passed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" /> Đã đạt
                    </span>
                  ) : res ? (
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      Đã thử {res.attempts} lần
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-slate-400">{isCode ? 'Viết code Python' : 'Câu hỏi nhanh'}</span>
                  )}

                  <DuoButton
                    size="sm"
                    variant={passed ? 'outline' : 'green'}
                    onClick={() => launchSet([item.id], title)}
                  >
                    {passed ? 'Làm lại' : 'Làm bài'}
                  </DuoButton>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SetPlayPage: React.FC<{ assignmentMode?: boolean }> = ({ assignmentMode = false }) => {
  const navigate = useNavigate();
  const { assignmentId } = useParams();
  const [searchParams] = useSearchParams();
  const { state } = useAppStore();
  /** Bộ bài đã mở, kèm khóa để biết nó thuộc bài giao hay link nào */
  const [loaded, setLoaded] = useState<{ key: string; ids: string; set: LessonSet } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const itemsParam = searchParams.get('items') || '';
  const backParam = safeInternalPath(searchParams.get('back'), '/bank');
  const titleParam = searchParams.get('title') || 'Luyện tập Kho bài tập';

  // Mỗi lần đồng bộ, kho lưu tạo lại phiên đăng nhập và danh sách bài giao. Chỉ dựa vào mã bài và khóa của bộ bài,
  // nếu không thì cứ trả lời một câu là bài học khởi động lại từ câu 1.
  const assignment = assignmentMode
    ? state.studentSession?.assignments.find((a) => a.id === assignmentId)
    : undefined;
  const setKey = assignmentMode ? `asg:${assignmentId}` : `items:${itemsParam}`;
  const idsParam = assignmentMode ? (assignment?.itemIds ?? []).join(',') : itemsParam;
  const title = assignmentMode ? (assignment?.title ?? '') : titleParam;
  const backTo = assignmentMode ? '/classroom' : backParam;
  const latest = useRef({ title, backTo, token: '' });
  latest.current = { title, backTo, token: state.studentSession?.token || state.teacherSession?.token || '' };
  // Đang làm dở mà thầy cô xóa bài giao thì vẫn cho làm nốt; bộ rỗng thì tải lại khi danh sách bài giao về tới nơi
  const isLoaded = loaded?.key === setKey && (loaded.set.items.length > 0 || loaded.ids === idsParam);

  useEffect(() => {
    if (isLoaded) return;
    let cancelled = false;
    setFailedKey(null);
    void (async () => {
      const rawIds = idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const teacherIds = rawIds.filter((id) => id.startsWith('tb_'));
      const [teacherRes, systemMap] = await Promise.all([
        teacherIds.length > 0
          ? apiClient.bankItemsByIds(teacherIds, latest.current.token)
          : Promise.resolve({ items: [] as PublicBankItem[] }),
        loadSystemItemsByIds(rawIds),
      ]);
      if (cancelled) return;
      const teacherMap = new Map((teacherRes.items || []).map((it) => [it.id, it]));
      const items: Array<{ exercise: Exercise; level: ExerciseLevel }> = rawIds.flatMap((id) => {
        const found = systemMap.get(id) ?? teacherMap.get(id);
        return found ? [{ exercise: found.exercise, level: found.level }] : [];
      });
      setLoaded({
        key: setKey,
        ids: idsParam,
        set: { title: latest.current.title, items, backTo: latest.current.backTo, isAssignment: assignmentMode },
      });
    })().catch(() => {
      if (!cancelled) setFailedKey(setKey);
    });
    return () => {
      cancelled = true;
    };
  }, [isLoaded, setKey, idsParam, assignmentMode, retry]);

  const set = isLoaded ? loaded.set : null;

  if (failedKey === setKey) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
          <BibiMascot mood="thinking" size={104} className="justify-center" />
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Chưa tải được bộ bài tập</h1>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Kiểm tra kết nối mạng rồi thử lại nhé.</p>
          <div className="flex justify-center gap-2.5">
            <DuoButton variant="green" onClick={() => retryOrReload(() => setRetry((n) => n + 1))}>
              Thử lại
            </DuoButton>
            <DuoButton variant="outline" onClick={() => navigate(backTo)}>
              Quay lại
            </DuoButton>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <BibiMascot mood="thinking" size={100} bubbleText="Đang tải bộ bài tập từ đám mây..." />
      </div>
    );
  }

  if (!set || set.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
          <BibiMascot mood="happy" size={104} className="justify-center" />
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Không tìm thấy bài tập</h1>
          <DuoButton variant="green" onClick={() => navigate(backTo)}>
            Quay lại
          </DuoButton>
        </div>
      </div>
    );
  }

  return <LessonPage mode="set" set={set} />;
};
