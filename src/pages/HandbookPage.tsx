import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, NotebookPen, Pencil, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { CURRICULUM_UNITS } from '../data/curriculum/index.ts';
import {
  COMMAND_GROUPS,
  COMMANDS,
  COMMON_ERRORS,
  WORD_GROUPS,
  WORDS,
  type CommandEntry,
  type ErrorEntry,
} from '../data/reference/index.ts';
import { liveNotes, MAX_NOTES, putNote, type NoteDraft } from '../lib/engine/notes.ts';
import { learnedUnitIds } from '../lib/games/questions.ts';
import { ERROR_KINDS, errorKind, matchCard, matchCommand, matchError, matchNote, matchWord } from '../lib/search/match.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { PANEL } from '../components/games/GameFrame.tsx';
import { EMPTY_NOTE, NoteDialog } from '../components/handbook/NoteDialog.tsx';
import { RunnableCode } from '../components/handbook/RunnableCode.tsx';
import { SummarySheet, type SummaryItem } from '../components/handbook/SummarySheet.tsx';
import { TheoryContent, TipBox } from '../components/handbook/TheoryCard.tsx';
import { WordCard } from '../components/handbook/WordCard.tsx';
import { STEP_LINK } from '../components/trace/StepButton.tsx';
import { ConfirmDialog } from '../components/ui/Dialog.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../components/ui/MacCodeWindow.tsx';
import { Toast, type ToastMessage } from '../components/ui/Toast.tsx';

const TABS = [
  { id: 'theory', label: 'Lý thuyết' },
  { id: 'commands', label: 'Lệnh Python' },
  { id: 'errors', label: 'Lỗi hay gặp' },
  { id: 'words', label: 'Từ tiếng Anh' },
  { id: 'notes', label: 'Ghi chú của tôi' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const ALL_CARDS = CURRICULUM_UNITS.flatMap((unit) => unit.handbook.map((card) => ({ unit, card })));

const SELECT =
  'min-w-0 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-2 text-sm font-bold';

/** Một nhóm mục nằm chung khung */
const EntryList: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-2">
    {title && <h2 className="px-1 text-sm font-black text-slate-600 dark:text-slate-300">{title}</h2>}
    <ul className={`divide-y-2 divide-slate-100 dark:divide-slate-800 ${PANEL}`}>{children}</ul>
  </section>
);

/** Một mục bấm vào thì mở ra */
const Entry: React.FC<{
  id: string;
  open: boolean;
  onToggle: () => void;
  title: React.ReactNode;
  note?: React.ReactNode;
  tag?: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, open, onToggle, title, note, tag, children }) => (
  <li id={`muc-${id}`} className="scroll-mt-20">
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex w-full items-center gap-3 rounded-3xl px-4 py-3 sm:px-5 text-left cursor-pointer"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-black break-words">{title}</span>
        {note && <span className="mt-0.5 block text-sm font-semibold text-slate-600 dark:text-slate-300">{note}</span>}
      </span>
      {tag && (
        <span className="hidden sm:block shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300">
          {tag}
        </span>
      )}
      <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
    {open && <div className="px-4 pb-4 sm:px-5 sm:pb-5">{children}</div>}
  </li>
);

const CommandBody: React.FC<{ entry: CommandEntry; children: React.ReactNode }> = ({ entry, children }) => (
  <div className="space-y-3">
    {entry.form && (
      <pre className="rounded-xl bg-slate-100 dark:bg-[#0E1726] px-3.5 py-2.5 font-mono text-sm font-bold whitespace-pre-wrap break-words">
        {entry.form}
      </pre>
    )}
    <RunnableCode title={entry.name} code={entry.code} filename="vi_du.py" stdin={entry.stdin} expected={entry.output}>
      {children}
    </RunnableCode>
    {entry.note && <TipBox>{entry.note}</TipBox>}
  </div>
);

const ErrorBody: React.FC<{ entry: ErrorEntry; children: React.ReactNode }> = ({ entry, children }) => (
  <div className="space-y-4">
    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{entry.why}</p>
    <div className="space-y-2">
      <h3 className="text-sm font-black text-rose-700 dark:text-rose-300">Code sai</h3>
      <MacCodeWindow filename="code_sai.py" code={entry.bad} />
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        {entry.type === 'hang' && 'Chạy mãi không dừng.'}
        {entry.type === 'wrong' && 'In ra:'}
        {entry.type !== 'hang' && entry.type !== 'wrong' && 'Python báo:'}
      </p>
      {entry.type !== 'hang' && (
        <pre className="font-mono text-xs font-bold whitespace-pre-wrap break-words text-rose-700 dark:text-rose-300">
          {entry.type === 'wrong' ? entry.badOutput : [entry.type, entry.message].filter(Boolean).join(': ')}
        </pre>
      )}
    </div>
    <div className="space-y-2">
      <h3 className="text-sm font-black text-emerald-700 dark:text-emerald-300">Sửa lại</h3>
      <RunnableCode title={entry.title} code={entry.fixed} filename="da_sua.py" stdin={entry.stdin} expected={entry.output}>
        {children}
      </RunnableCode>
    </div>
  </div>
);

export const HandbookPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, changeActivity } = useAppStore();
  const [params, setParams] = useSearchParams();
  const tab: TabId = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'theory';
  const openParam = params.get('open');
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set(openParam ? [openParam] : []));
  const [writing, setWriting] = useState<{ id: string | null; draft: NoteDraft } | null>(null);
  const [removing, setRemoving] = useState<{ id: string; title: string } | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // Vào từ ô tìm nhanh hay đường dẫn có sẵn mục cần xem: mở ra và cuộn tới. Đang lọc thì bỏ lọc để mục đó hiện ra.
  const jumped = useRef<string | null>(null);
  useEffect(() => {
    if (!openParam || jumped.current === openParam) return;
    setQuery('');
    setOpened((old) => new Set(old).add(openParam));
    const timer = window.setTimeout(() => {
      jumped.current = openParam;
      document.getElementById(`muc-${openParam}`)?.scrollIntoView({ block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [openParam]);

  const learned = learnedUnitIds(state.completedNodes);
  const currentUnit = learned[learned.length - 1];
  const searching = query.trim() !== '';
  const notes = liveNotes(state.activity.notes);
  const found = useMemo(
    () => ({
      theory: ALL_CARDS.filter(({ unit, card }) => matchCard(card, unit, query)),
      commands: COMMANDS.filter((c) => matchCommand(c, query)),
      errors: COMMON_ERRORS.filter((e) => matchError(e, query)),
      words: WORDS.filter((w) => matchWord(w, query)),
    }),
    [query],
  );
  const counts: Record<TabId, number> = {
    theory: found.theory.length,
    commands: found.commands.length,
    errors: found.errors.length,
    words: found.words.length,
    notes: notes.filter((n) => matchNote(n, query)).length,
  };

  const setTab = (id: TabId) => setParams(id === 'theory' ? {} : { tab: id }, { replace: true });
  // Mở mục ở một Unit khác bằng đường dẫn thì chọn luôn Unit đó
  const openedUnit = openParam && ALL_CARDS.find((c) => c.card.id === openParam)?.unit.id;
  const unitId = params.get('unit') ?? openedUnit ?? currentUnit;
  const groupId = params.get('group') ?? 'all';
  const kind = params.get('kind') ?? 'all';
  const pick = (key: string, value: string) =>
    setParams(
      (old) => {
        const next = new URLSearchParams(old);
        next.set(key, value);
        next.delete('open');
        return next;
      },
      { replace: true },
    );
  const toggle = (id: string) =>
    setOpened((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // Đang tìm thì xét hết mọi Unit, mọi nhóm
  const cards = searching || unitId === 'all' ? found.theory : found.theory.filter((c) => c.unit.id === unitId);
  const commands = searching || groupId === 'all' ? found.commands : found.commands.filter((c) => c.group === groupId);
  const errors = searching || kind === 'all' ? found.errors : found.errors.filter((e) => errorKind(e) === kind);
  const words = searching || groupId === 'all' ? found.words : found.words.filter((w) => w.group === groupId);
  const shownNotes = notes.filter((n) => matchNote(n, query));

  const noteButton = (draft: NoteDraft) => (
    <DuoButton type="button" size="sm" variant="outline" onClick={() => setWriting({ id: null, draft })}>
      <NotebookPen className="h-3.5 w-3.5" /> Ghi chú
    </DuoButton>
  );

  const unit = CURRICULUM_UNITS.find((u) => u.id === unitId);
  const summary: { title: string; items: SummaryItem[] } | null =
    tab === 'theory' && unit && !searching
      ? {
          title: `Unit ${unit.number}: ${unit.title}`,
          items: cards.map(({ card }) => ({
            title: card.title,
            note: card.explanation,
            code: card.code,
            output: card.expectedOutput,
            tip: card.tip,
          })),
        }
      : tab === 'commands' && groupId !== 'all' && !searching
        ? {
            title: `Lệnh Python: ${COMMAND_GROUPS.find((g) => g.id === groupId)?.title}`,
            items: commands.map((c) => ({ title: c.name, note: c.meaning, code: c.code, output: c.output, tip: c.note })),
          }
        : null;

  const total = { theory: cards, commands, errors, words, notes: shownNotes }[tab].length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black">Sổ tay</h1>
        {summary && (
          <DuoButton variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> In tờ tóm tắt
          </DuoButton>
        )}
      </header>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Tìm trong sổ tay"
          placeholder="Tìm lệnh, khái niệm, lỗi…"
          className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] py-3 pl-12 pr-11 text-base font-semibold [&::-webkit-search-cancel-button]:hidden"
        />
        {searching && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Xóa ô tìm"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-2xl border-2 px-3.5 py-2 text-sm font-extrabold cursor-pointer ${
              tab === t.id
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label} <span className="font-bold tabular-nums text-slate-500 dark:text-slate-400">{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {tab === 'theory' && !searching && (
        <select value={unitId} onChange={(e) => pick('unit', e.target.value)} aria-label="Chọn Unit" className={`${SELECT} w-full sm:w-auto`}>
          <option value="all">Tất cả Unit</option>
          {CURRICULUM_UNITS.map((u) => (
            <option key={u.id} value={u.id}>
              Unit {u.number}: {u.title}
            </option>
          ))}
        </select>
      )}
      {tab === 'commands' && !searching && (
        <select value={groupId} onChange={(e) => pick('group', e.target.value)} aria-label="Chọn nhóm lệnh" className={`${SELECT} w-full sm:w-auto`}>
          <option value="all">Tất cả nhóm lệnh</option>
          {COMMAND_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
      )}
      {tab === 'errors' && !searching && (
        <select value={kind} onChange={(e) => pick('kind', e.target.value)} aria-label="Chọn loại lỗi" className={`${SELECT} w-full sm:w-auto`}>
          <option value="all">Tất cả lỗi</option>
          {ERROR_KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.title}
            </option>
          ))}
        </select>
      )}
      {tab === 'words' && !searching && (
        <select value={groupId} onChange={(e) => pick('group', e.target.value)} aria-label="Chọn nhóm từ" className={`${SELECT} w-full sm:w-auto`}>
          <option value="all">Tất cả từ</option>
          {WORD_GROUPS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
      )}
      {tab === 'notes' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Chỉ mình bạn xem được. Đã viết {notes.length}/{MAX_NOTES}.
          </p>
          <DuoButton variant="green" size="sm" onClick={() => setWriting({ id: null, draft: EMPTY_NOTE })}>
            <Plus className="h-4 w-4" /> Ghi chú mới
          </DuoButton>
        </div>
      )}

      {total === 0 && (
        <p className={`p-6 text-center text-sm font-semibold text-slate-600 dark:text-slate-300 ${PANEL}`}>
          {searching
            ? 'Mục này không có gì khớp. Xem số ở các mục bên cạnh, hoặc thử một từ khác.'
            : 'Chưa có ghi chú nào. Khi đọc lý thuyết hay tra lệnh, bấm nút "Ghi chú" để lưu lại điều bạn muốn nhớ.'}
        </p>
      )}

      {tab === 'theory' &&
        CURRICULUM_UNITS.map((u) => {
          const mine = cards.filter((c) => c.unit === u);
          return (
            mine.length > 0 && (
              <EntryList key={u.id} title={u === unit && !searching ? undefined : `Unit ${u.number}: ${u.title}`}>
                {mine.map(({ card }) => (
                  <Entry key={card.id} id={card.id} open={opened.has(card.id)} onToggle={() => toggle(card.id)} title={card.title}>
                    <TheoryContent card={card}>
                      {noteButton({ title: card.title, text: '', code: card.code, unit: u.number })}
                    </TheoryContent>
                  </Entry>
                ))}
              </EntryList>
            )
          );
        })}

      {tab === 'commands' &&
        COMMAND_GROUPS.map((group) => {
          const mine = commands.filter((c) => c.group === group.id);
          return (
            mine.length > 0 && (
              <EntryList key={group.id} title={group.id === groupId && !searching ? undefined : group.title}>
                {mine.map((c) => (
                  <Entry
                    key={c.id}
                    id={c.id}
                    open={opened.has(c.id)}
                    onToggle={() => toggle(c.id)}
                    title={c.group === 'pattern' ? c.name : <code className="font-mono text-[0.9375rem]">{c.name}</code>}
                    note={c.meaning}
                    tag={c.unit && `Unit ${c.unit}`}
                  >
                    <CommandBody entry={c}>{noteButton({ title: c.name, text: '', code: c.code, unit: c.unit ?? 0 })}</CommandBody>
                    {c.unit && (
                      <button
                        type="button"
                        onClick={() => navigate(`/practice/custom?unit=unit-${c.unit}`)}
                        className={`mt-3 ${STEP_LINK}`}
                      >
                        Luyện câu hỏi của Unit {c.unit}
                      </button>
                    )}
                  </Entry>
                ))}
              </EntryList>
            )
          );
        })}

      {tab === 'errors' &&
        ERROR_KINDS.map((group) => {
          const mine = errors.filter((e) => errorKind(e) === group.id);
          return (
            mine.length > 0 && (
              <EntryList key={group.id} title={group.id === kind && !searching ? undefined : group.title}>
                {mine.map((e) => (
                  <Entry
                    key={e.id}
                    id={e.id}
                    open={opened.has(e.id)}
                    onToggle={() => toggle(e.id)}
                    title={e.title}
                    note={
                      group.id === 'message' && (
                        <code className="font-mono text-xs break-words">{[e.type, e.message].filter(Boolean).join(': ')}</code>
                      )
                    }
                    tag={`Unit ${e.unit}`}
                  >
                    <ErrorBody entry={e}>{noteButton({ title: e.title, text: e.why, code: e.fixed, unit: e.unit })}</ErrorBody>
                  </Entry>
                ))}
              </EntryList>
            )
          );
        })}

      {tab === 'words' &&
        WORD_GROUPS.map((group) => {
          const mine = words.filter((w) => w.group === group.id);
          return (
            mine.length > 0 && (
              <section key={group.id} className="space-y-2">
                {(group.id !== groupId || searching) && (
                  <h2 className="px-1 text-sm font-black text-slate-600 dark:text-slate-300">{group.title}</h2>
                )}
                <ul className="grid gap-3 md:grid-cols-2">
                  {mine.map((w) => (
                    <WordCard key={w.id} entry={w} marked={w.id === openParam} />
                  ))}
                </ul>
              </section>
            )
          );
        })}

      {tab === 'notes' && (
        <ul className="space-y-3">
          {shownNotes.map((n) => (
            <li key={n.id} id={`muc-${n.id}`} className={`scroll-mt-20 p-4 sm:p-5 space-y-3 ${PANEL}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-black break-words">{n.title || 'Không có tên'}</h2>
                  {n.unit > 0 && <p className="text-xs font-bold text-slate-500 dark:text-slate-400">Unit {n.unit}</p>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setWriting({ id: n.id, draft: { title: n.title, text: n.text, code: n.code, unit: n.unit } })}
                    aria-label={`Sửa ghi chú ${n.title}`}
                    className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving({ id: n.id, title: n.title })}
                    aria-label={`Xóa ghi chú ${n.title}`}
                    className="rounded-lg p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {n.text && <p className="text-sm font-medium whitespace-pre-wrap break-words">{n.text}</p>}
              {/* Sửa code trong ghi chú xong thì ô chạy thử phải nhận code mới */}
              {n.code && <RunnableCode key={n.at} title={n.title || 'Ghi chú'} code={n.code} filename="ghi_chu.py" />}
            </li>
          ))}
        </ul>
      )}

      {writing && (
        <NoteDialog
          id={writing.id}
          start={writing.draft}
          onSaved={() => {
            if (tab !== 'notes') setToast({ text: 'Đã lưu vào Ghi chú của tôi.', ok: true });
          }}
          onClose={() => setWriting(null)}
        />
      )}
      {removing && (
        <ConfirmDialog
          title="Xóa ghi chú?"
          confirmLabel="Xóa"
          onConfirm={() => {
            changeActivity((activity) => ({
              activity: { ...activity, notes: putNote(activity.notes, removing.id, null, new Date()) },
              xp: 0,
            }));
            setRemoving(null);
          }}
          onClose={() => setRemoving(null)}
        >
          <p>
            Ghi chú <strong>{removing.title || 'không có tên'}</strong> sẽ bị xóa và không lấy lại được.
          </p>
        </ConfirmDialog>
      )}
      {summary && <SummarySheet {...summary} />}
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
};
