import React, { useMemo, useState } from 'react';
import { BookOpen, Code2, FileText, Plus, Search, X } from 'lucide-react';
import {
  PLAYGROUND_SAMPLES,
  type PlaygroundSample,
  type PlaygroundSampleCategory,
} from '../../data/curriculum/playgroundSamples.ts';
import { PYTHON_CHEAT_SHEET } from '../../data/playground/cheatSheet.ts';

interface PlaygroundSideLibraryProps {
  open: boolean;
  onClose: () => void;
  selectedSampleId: string | null;
  onSelectSample: (sample: PlaygroundSample) => void;
  onInsertSnippet: (code: string) => void;
}

const CATEGORIES: Array<'Tất cả' | PlaygroundSampleCategory> = [
  'Tất cả',
  'Cơ bản',
  'Cấu trúc dữ liệu',
  'Thuật toán',
  'Tệp & Đề thi',
];

export const PlaygroundSideLibrary: React.FC<PlaygroundSideLibraryProps> = ({
  open,
  onClose,
  selectedSampleId,
  onSelectSample,
  onInsertSnippet,
}) => {
  const [tab, setTab] = useState<'samples' | 'cheat'>('samples');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Tất cả' | PlaygroundSampleCategory>('Tất cả');

  const filteredSamples = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLAYGROUND_SAMPLES.filter((s) => {
      if (category !== 'Tất cả' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.unitLabel.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white dark:bg-[#131F2E] border-l-2 border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b-2 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#58CC02]" />
            <h2 className="text-base font-black text-slate-900 dark:text-white">
              Thư viện & Sổ tay
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Đóng thư viện"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chuyển tab Mẫu / Sổ tay */}
        <div className="grid grid-cols-2 gap-1.5 p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1220]">
          <button
            type="button"
            onClick={() => setTab('samples')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black cursor-pointer transition-all ${
              tab === 'samples'
                ? 'bg-[#58CC02] text-white shadow-[0_2px_0_#46A302]'
                : 'bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" /> Kho mẫu ({PLAYGROUND_SAMPLES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cheat')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black cursor-pointer transition-all ${
              tab === 'cheat'
                ? 'bg-sky-500 text-white shadow-[0_2px_0_#0284C7]'
                : 'bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" /> Sổ tay cú pháp
          </button>
        </div>

        {tab === 'samples' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 space-y-2 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm theo Unit, thuật toán, từ khóa..."
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] pl-9 pr-3 py-2 text-xs font-bold focus:outline-none focus:border-[#58CC02]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-black cursor-pointer ${
                      category === c
                        ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredSamples.map((s) => {
                const active = s.id === selectedSampleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSelectSample(s);
                      onClose();
                    }}
                    className={`w-full text-left rounded-2xl border-2 p-3 transition-all cursor-pointer ${
                      active
                        ? 'border-[#58CC02] bg-emerald-50/70 dark:bg-emerald-950/40 dark:border-emerald-500'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:border-sky-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-black uppercase ${
                            active
                              ? 'bg-[#58CC02] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {s.unitLabel}
                        </span>
                        {s.ioFile && (
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-200">
                            <FileText className="h-2.5 w-2.5" /> {s.ioFile}.INP/.OUT
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">{s.category}</span>
                    </div>
                    <div className="mt-1.5 text-sm font-black text-slate-900 dark:text-white">{s.title}</div>
                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {s.description}
                    </p>
                  </button>
                );
              })}

              {filteredSamples.length === 0 && (
                <p className="py-10 text-center text-xs font-bold text-slate-400">
                  Không tìm thấy mẫu code nào khớp "{query}".
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {PYTHON_CHEAT_SHEET.map((cat) => (
              <div key={cat.id} className="space-y-2">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-1">
                  {cat.label}
                </h3>
                {cat.items.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-black text-slate-900 dark:text-white">{item.title}</div>
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onInsertSnippet(item.code);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-white px-2.5 py-1 text-[10px] font-black shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Chèn
                      </button>
                    </div>
                    <pre className="rounded-xl bg-slate-950 p-2 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                      {item.code.trimEnd()}
                    </pre>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
};
