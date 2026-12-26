import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { CURRICULUM_UNITS, isNodeUnlocked, isUnitUnlocked } from '../../data/curriculum/index.ts';
import {
  buildCatalog,
  KIND_TITLE,
  loadItemEntries,
  noteEntries,
  rolePages,
  searchCatalog,
  type SearchEntry,
  type SearchKind,
} from '../../lib/search/catalog.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { useAskToken } from '../questions/AskTeacher.tsx';
import { Dialog } from '../ui/Dialog.tsx';

const CATALOG = buildCatalog();
/** Gợi ý khi chưa gõ gì */
const IDEAS = ['vòng lặp', 'sắp xếp', 'IndexError', 'số nguyên tố', 'f-string', 'đệ quy'];

/** Tải Kho bài một lần, mở lại ô tìm vẫn còn */
let itemEntries: SearchEntry[] | null = null;

/** Ô tìm nhanh: gõ gì cũng ra, từ lệnh Python, bài học tới đề thi */
export const SearchDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const { state, allUnlockedUnitIds } = useAppStore();
  const [query, setQuery] = useState('');
  const [only, setOnly] = useState<SearchKind | null>(null);
  const [items, setItems] = useState(itemEntries);
  const [loading, setLoading] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [at, setAt] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);

  const canAsk = Boolean(useAskToken());
  const role = state.teacherSession ? 'teacher' : canAsk ? 'class_student' : 'self_study';
  const all = useMemo(
    () => [...noteEntries(state.activity.notes), ...rolePages(role), ...CATALOG, ...(items ?? [])],
    [state.activity.notes, role, items],
  );
  const groups = useMemo(() => {
    const found = searchCatalog(all, query, only ? 40 : 5);
    return only ? found.filter((g) => g.kind === only) : found;
  }, [all, query, only]);
  const flat = groups.flatMap((g) => g.entries);
  const typed = query.trim() !== '';

  useEffect(() => {
    setAt(0);
    listRef.current?.scrollTo({ top: 0 });
  }, [query, only]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const isOpen = (nodeId: string): boolean => {
    const index = CURRICULUM_UNITS.findIndex((u) => u.nodes.some((n) => n.id === nodeId));
    const unit = CURRICULUM_UNITS[index];
    const unitOpen = isUnitUnlocked(index, state.completedNodes, allUnlockedUnitIds);
    return isNodeUnlocked(unit, unit.nodes.findIndex((n) => n.id === nodeId), unitOpen, state.completedNodes);
  };

  const open = (e: SearchEntry) => {
    onClose();
    if (e.nodeId && !isOpen(e.nodeId)) navigate(`/#unit-${e.nodeId.split('-')[1]}`);
    else navigate(e.to);
  };

  const searchBank = () => {
    setLoading('busy');
    loadItemEntries()
      .then((loaded) => {
        itemEntries = loaded;
        setItems(loaded);
        setLoading('idle');
        setOnly('item');
      })
      .catch(() => setLoading('failed'));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || flat.length === 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setAt((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length);
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      open(flat[at]);
    }
  };

  let index = -1;
  return (
    <Dialog label="Tìm nhanh" onClose={onClose} placement="top" className="max-w-2xl flex flex-col">
      <div className="relative border-b-2 border-slate-200 dark:border-slate-700">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
        <input
          data-autofocus
          role="combobox"
          aria-expanded={flat.length > 0}
          aria-controls="ket-qua-tim"
          aria-activedescendant={flat[at] ? `kq-${at}` : undefined}
          aria-label="Tìm nhanh"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOnly(null);
          }}
          onKeyDown={onKeyDown}
          placeholder="Tìm lệnh, bài học, video, lỗi, đề thi…"
          className="w-full bg-transparent py-4 pl-12 pr-20 text-base font-semibold outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg border border-slate-300 dark:border-slate-600 px-2 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          Đóng
        </button>
      </div>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
        {!typed && (
          <div className="space-y-2.5">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Gõ không dấu cũng tìm được. Thử với:</p>
            <div className="flex flex-wrap gap-2">
              {IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setQuery(idea)}
                  className="rounded-xl border-2 border-slate-200 dark:border-slate-700 px-3 py-1.5 text-sm font-bold cursor-pointer hover:border-sky-400"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>
        )}

        {only && (
          <button
            type="button"
            onClick={() => setOnly(null)}
            className="text-sm font-black text-sky-700 dark:text-sky-300 underline underline-offset-4 cursor-pointer"
          >
            Xem mọi loại kết quả
          </button>
        )}

        {typed && flat.length === 0 && (
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Không thấy gì khớp với "{query.trim()}".</p>
        )}

        <div id="ket-qua-tim" role="listbox" aria-label="Kết quả" className="space-y-4">
          {groups.map((group) => (
            <div key={group.kind} role="group" aria-label={KIND_TITLE[group.kind]} className="space-y-1">
              <div className="flex items-baseline justify-between px-2.5 text-xs font-extrabold text-slate-500 dark:text-slate-400">
                <span>{KIND_TITLE[group.kind]}</span>
                {group.hidden > 0 && !only && (
                  <button type="button" onClick={() => setOnly(group.kind)} className="underline underline-offset-4 cursor-pointer">
                    Xem thêm {group.hidden}
                  </button>
                )}
              </div>
              {group.entries.map((e) => {
                index += 1;
                const mine = index;
                const active = mine === at;
                return (
                  <div
                    key={e.id}
                    id={`kq-${mine}`}
                    role="option"
                    aria-selected={active}
                    onClick={() => open(e)}
                    onMouseMove={() => setAt(mine)}
                    className={`flex items-center gap-3 rounded-xl px-2.5 py-2 cursor-pointer ${
                      active ? 'bg-sky-100 dark:bg-sky-950/70' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className={`font-bold break-words line-clamp-2 ${e.kind === 'command' ? 'font-mono text-sm' : 'text-[0.9375rem]'}`}>
                        {e.title}
                      </div>
                      {e.note && <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 line-clamp-1">{e.note}</div>}
                    </div>
                    {active && <CornerDownLeft className="hidden sm:block h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {typed && !items && (
          <button
            type="button"
            disabled={loading === 'busy'}
            onClick={searchBank}
            className="w-full rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 px-3 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer disabled:cursor-wait"
          >
            {loading === 'busy'
              ? 'Đang mở Kho bài…'
              : loading === 'failed'
                ? 'Chưa mở được Kho bài. Bấm để thử lại.'
                : `Tìm "${query.trim()}" trong cả Kho bài`}
          </button>
        )}
      </div>
    </Dialog>
  );
};
