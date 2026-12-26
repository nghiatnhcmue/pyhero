import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, CircleDashed, Lock, PencilLine, Play, Search } from 'lucide-react';
import { LEVEL_BADGE, LEVEL_NAMES } from '../../data/bank/levelNames.ts';
import { CONTEST_TOPICS, type ContestTopic } from '../../data/contest/topics.ts';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { playLink } from '../../lib/bank/loadItems.ts';
import { filterProblems, inTopic, problemStatus, type ProblemStatus, type TopicProblem } from '../../lib/contest/topics.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { ExerciseLevel } from '../../types/curriculum.ts';
import { MeterBar, PANEL } from '../games/GameFrame.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

/** Giá trị ?topic= khi xem chung mọi chủ đề */
const ALL = 'all';
const PAGE_SIZE = 24;
const SET_SIZE = 5;

const STATUS_NAMES: Record<ProblemStatus, string> = { todo: 'Chưa làm', trying: 'Đang dở', passed: 'Đã đạt' };
const STATUS_ICONS: Record<ProblemStatus, React.ReactNode> = {
  todo: <CircleDashed aria-label="Chưa làm" className="h-5 w-5 text-slate-400" />,
  trying: <PencilLine aria-label="Đang dở" className="h-5 w-5 text-amber-600 dark:text-amber-400" />,
  passed: <CheckCircle2 aria-label="Đã đạt" className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />,
};

const isOneOf = <T extends string>(value: string | null, names: Record<T, unknown>): value is T => value !== null && value in names;

const ProblemRow: React.FC<{ problem: TopicProblem; status: ProblemStatus; locked: boolean; onOpen: () => void }> = ({
  problem,
  status,
  locked,
  onOpen,
}) => (
  <button
    type="button"
    disabled={locked}
    onClick={onOpen}
    className="flex w-full items-center gap-3 px-4 py-3 text-left enabled:cursor-pointer enabled:hover:bg-slate-50 dark:enabled:hover:bg-slate-800/40"
  >
    <span className="shrink-0">{locked ? <Lock aria-hidden className="h-5 w-5 text-slate-400" /> : STATUS_ICONS[status]}</span>
    <span className="min-w-0 flex-1">
      <span className="block font-black leading-snug">{problem.name}</span>
      <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
        {locked ? 'Đang có trong đề thầy cô giao, nộp bài thi xong mới luyện được' : problem.source}
      </span>
    </span>
    <span className={`shrink-0 rounded-lg px-2 py-0.5 text-2xs font-black ${LEVEL_BADGE[problem.level]}`}>Mức {problem.level}</span>
    {!locked && <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />}
  </button>
);

const Choice: React.FC<{ on: boolean; onPick: () => void; children: React.ReactNode }> = ({ on, onPick, children }) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onPick}
    className={`rounded-xl border px-3 py-1.5 text-xs font-black cursor-pointer ${
      on
        ? 'border-violet-600 bg-violet-600 text-white'
        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] text-slate-600 dark:text-slate-300'
    }`}
  >
    {children}
  </button>
);

interface ListProps {
  /** null: mọi chủ đề */
  topic: ContestTopic | null;
  locked: ReadonlySet<string>;
}

const ProblemList: React.FC<ListProps> = ({ topic, locked }) => {
  const { state } = useAppStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [level, setLevel] = useState<ExerciseLevel | null>(() => {
    const saved = Number(params.get('level'));
    return saved in LEVEL_NAMES ? (saved as ExerciseLevel) : null;
  });
  const [status, setStatus] = useState<ProblemStatus | null>(() => {
    const saved = params.get('status');
    return isOneOf(saved, STATUS_NAMES) ? saved : null;
  });
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [limit, setLimit] = useState(Math.max(PAGE_SIZE, Number(params.get('n')) || 0));

  const all = useMemo(() => inTopic(topic?.id ?? null), [topic]);
  const levels = [...new Set(all.map((p) => p.level))];
  const found = filterProblems(all, { level, status, query }, state.itemResults);
  const passed = filterProblems(all, { level: null, status: 'passed', query: '' }, state.itemResults).length;
  const next = found.filter((p) => !locked.has(p.id) && problemStatus(p.id, state.itemResults) !== 'passed').slice(0, SET_SIZE);

  /** Ghi bộ lọc vào địa chỉ, để làm xong hay bấm Quay lại đều về đúng danh sách đang xem */
  const saveView = (): string => {
    const view = new URLSearchParams({ tab: 'topic', topic: topic?.id ?? ALL });
    if (level) view.set('level', String(level));
    if (status) view.set('status', status);
    if (query.trim()) view.set('q', query.trim());
    if (limit > PAGE_SIZE) view.set('n', String(limit));
    setParams(view, { replace: true });
    return `/team?${view}`;
  };

  const change = (update: () => void) => {
    update();
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setParams({ tab: 'topic' })}
        className="inline-flex items-center gap-1.5 py-1 text-sm font-black text-violet-700 dark:text-violet-300 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Tất cả chủ đề
      </button>

      <div className={`${PANEL} p-4 sm:p-5 space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-black">{topic?.title ?? 'Mọi bài chấm được'}</h2>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {topic ? `${topic.about}. ` : ''}Đã đạt {passed}/{all.length} bài.
            </p>
            {topic && topic.units.length > 0 && (
              <p className="mt-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
                Nên học trước:{' '}
                {topic.units.map((n, i) => (
                  <React.Fragment key={n}>
                    {i > 0 && ', '}
                    <button
                      type="button"
                      onClick={() => {
                        saveView();
                        navigate(`/handbook?unit=unit-${n}`);
                      }}
                      className="font-black text-violet-700 dark:text-violet-300 underline underline-offset-4 cursor-pointer"
                    >
                      Unit {n}: {CURRICULUM_UNITS[n - 1].title}
                    </button>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>
          {next.length > 1 && (
            <DuoButton
              variant="purple"
              size="sm"
              onClick={() => {
                const back = saveView();
                const title = `Luyện ${next.length} bài${topic ? `: ${topic.title}` : ''}`;
                navigate(`/play?${new URLSearchParams({ items: next.map((p) => p.id).join(','), back, title })}`);
              }}
            >
              <Play className="h-4 w-4 fill-current" /> Luyện {next.length} bài chưa đạt
            </DuoButton>
          )}
        </div>

        <label className="relative block">
          <span className="sr-only">Tìm theo tên bài hoặc tên đề</span>
          <Search aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder="Tìm theo tên bài hoặc tên đề"
            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm font-semibold"
          />
        </label>

        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div role="group" aria-label="Trạng thái" className="flex flex-wrap gap-1.5">
            <Choice on={status === null} onPick={() => change(() => setStatus(null))}>
              Tất cả
            </Choice>
            {(Object.keys(STATUS_NAMES) as ProblemStatus[]).map((s) => (
              <Choice key={s} on={status === s} onPick={() => change(() => setStatus(s))}>
                {STATUS_NAMES[s]}
              </Choice>
            ))}
          </div>
          <div role="group" aria-label="Độ khó" className="flex flex-wrap gap-1.5">
            <Choice on={level === null} onPick={() => change(() => setLevel(null))}>
              Mọi mức
            </Choice>
            {levels.map((lv) => (
              <Choice key={lv} on={level === lv} onPick={() => change(() => setLevel(lv))}>
                Mức {lv}
              </Choice>
            ))}
          </div>
        </div>
      </div>

      <p role="status" className="text-xs font-bold text-slate-500 dark:text-slate-400">
        {found.length === all.length && `${all.length} bài, dễ xếp trước`}
        {found.length > 0 && found.length < all.length && `Tìm được ${found.length} bài`}
        {found.length === 0 && 'Không có bài nào khớp. Bạn thử bỏ bớt bộ lọc hoặc gõ tên khác.'}
      </p>
      {found.length > 0 && (
        <div className={`${PANEL} overflow-hidden divide-y divide-slate-100 dark:divide-slate-800`}>
          {found.slice(0, limit).map((p) => (
            <ProblemRow
              key={p.id}
              problem={p}
              status={problemStatus(p.id, state.itemResults)}
              locked={locked.has(p.id)}
              onOpen={() => navigate(playLink(p.id, saveView(), p.name))}
            />
          ))}
        </div>
      )}
      {found.length > limit && (
        <div className="text-center">
          <DuoButton variant="outline" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
            Xem thêm {Math.min(PAGE_SIZE, found.length - limit)} bài
          </DuoButton>
        </div>
      )}
    </div>
  );
};

/** Thẻ "Theo chủ đề" của mục Đội tuyển: làm từng bài, không tính giờ */
export const TopicPractice: React.FC<{ locked: ReadonlySet<string> }> = ({ locked }) => {
  const { state } = useAppStore();
  const [params, setParams] = useSearchParams();
  const picked = params.get('topic');
  const topic = CONTEST_TOPICS.find((t) => t.id === picked) ?? null;
  const counts = useMemo(() => {
    const tally = (id: string | null) => {
      const problems = inTopic(id);
      const of = (status: ProblemStatus) => problems.filter((p) => problemStatus(p.id, state.itemResults) === status).length;
      return { total: problems.length, passed: of('passed'), trying: of('trying') };
    };
    return new Map([null, ...CONTEST_TOPICS.map((t) => t.id)].map((id) => [id, tally(id)]));
  }, [state.itemResults]);

  if (topic || picked === ALL) return <ProblemList key={picked} topic={topic} locked={locked} />;

  const all = counts.get(null)!;
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
        Làm từng bài, không tính giờ. Khi bí thì có gợi ý, xếp code và xem code chạy từng dòng.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <DuoButton variant="outline" size="sm" onClick={() => setParams({ tab: 'topic', topic: ALL })}>
          <Search className="h-4 w-4" /> Tìm trong {all.total} bài
        </DuoButton>
        {all.trying > 0 && (
          <DuoButton variant="amber" size="sm" onClick={() => setParams({ tab: 'topic', topic: ALL, status: 'trying' })}>
            <PencilLine className="h-4 w-4" /> {all.trying} bài đang dở
          </DuoButton>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {CONTEST_TOPICS.map((t) => {
          const { total, passed } = counts.get(t.id)!;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setParams({ tab: 'topic', topic: t.id })}
              className={`${PANEL} flex flex-col gap-1.5 px-4 py-3 text-left transition-colors cursor-pointer hover:border-violet-300 dark:hover:border-violet-700`}
            >
              <span className="flex w-full items-baseline justify-between gap-3">
                <span className="text-base font-black leading-snug">{t.title}</span>
                <span className="shrink-0 text-xs font-black tabular-nums text-slate-600 dark:text-slate-300">
                  {passed > 0 ? `${passed}/${total}` : total} bài
                </span>
              </span>
              <span className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-slate-300">{t.about}</span>
              {passed > 0 && (
                <MeterBar
                  value={passed / total}
                  label={`Đã đạt trong chủ đề ${t.title}`}
                  color="bg-violet-500"
                  className="mt-auto h-2.5 w-full"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
