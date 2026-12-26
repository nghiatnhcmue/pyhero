import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LEVEL_NAMES } from '../../data/bank/levelNames.ts';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { useUnitScope } from '../../lib/games/hooks.ts';
import { loadBankPool, type PoolItem } from '../../lib/games/questions.ts';
import { practiceInfo } from '../../lib/practice/catalog.ts';
import {
  CUSTOM_COUNTS,
  CUSTOM_FILTERS,
  CUSTOM_KINDS,
  customSet,
  matchingItems,
  type CustomFilter,
  type CustomKind,
} from '../../lib/practice/sets.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { ExerciseLevel } from '../../types/curriculum.ts';
import { GameFrame, PANEL } from '../../components/games/GameFrame.tsx';
import { LoadFailed } from '../../components/games/LoadFailed.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { LessonPage, type LessonSet } from '../LessonPage.tsx';

const INFO = practiceInfo('custom');
const LEVELS: ExerciseLevel[] = [1, 2, 3, 4, 5];

interface Choices {
  unitIds: string[];
  kinds: CustomKind[];
  levels: ExerciseLevel[];
  filter: CustomFilter;
  count: number;
}

/** Lựa chọn của lần luyện trước, giữ tới khi đóng trang */
let lastChoices: Choices | null = null;

const toggled = <T,>(list: readonly T[], value: T): T[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

const Chip: React.FC<{ on: boolean; onClick: () => void; title?: string; children: React.ReactNode }> = ({
  on,
  onClick,
  title,
  children,
}) => (
  <button
    type="button"
    aria-pressed={on}
    title={title}
    onClick={onClick}
    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
      on
        ? 'border-sky-700 bg-sky-700 text-white'
        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726] text-slate-700 dark:text-slate-200 hover:border-sky-400'
    }`}
  >
    {children}
  </button>
);

const Group: React.FC<{ title: string; action?: React.ReactNode; children: React.ReactNode }> = ({
  title,
  action,
  children,
}) => (
  <div role="group" aria-label={title} className="space-y-2.5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-black">{title}</h2>
      {action}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const CustomPage: React.FC = () => {
  const { state } = useAppStore();
  const { scope, learned } = useUnitScope();
  const [params] = useSearchParams();
  const onlyKind = CUSTOM_KINDS.find((k) => k.id === params.get('kind'))?.id;
  const [choices, setChoices] = useState<Choices>(
    () =>
      (scope === 'learned' && !onlyKind ? lastChoices : null) ?? {
        unitIds: scope === 'learned' ? learned : [scope],
        kinds: onlyKind ? [onlyKind] : CUSTOM_KINDS.filter((k) => k.id !== 'code').map((k) => k.id),
        // Bài viết code nằm ở cả mức 4 và 5
        levels: onlyKind === 'code' ? LEVELS : [1, 2, 3],
        filter: 'all',
        count: onlyKind === 'code' ? 5 : 10,
      },
  );
  const [pool, setPool] = useState<PoolItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [set, setSet] = useState<LessonSet | null>(null);

  const unitKey = choices.unitIds.join();
  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    setPool(null);
    loadBankPool(unitKey ? unitKey.split(',') : [])
      .then((items) => {
        if (!cancelled) setPool(items);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [unitKey, retry]);

  const matching = useMemo(
    () => (pool ? matchingItems(pool, choices, state.itemResults) : null),
    [pool, choices, state.itemResults],
  );
  const total = matching ? Math.min(matching.length, choices.count) : 0;

  const change = (part: Partial<Choices>) => setChoices({ ...choices, ...part });
  const start = () => {
    if (failed) {
      setRetry(retry + 1);
      return;
    }
    if (!matching) return;
    lastChoices = choices;
    setSet({ title: INFO.title, items: customSet(matching, choices.count), backTo: '/practice', isAssignment: false });
  };

  if (set) return <LessonPage mode="set" set={set} />;

  const presets = [
    { label: `Đã học (${learned.length})`, ids: learned },
    { label: 'Tất cả', ids: CURRICULUM_UNITS.map((u) => u.id) },
    { label: 'Bỏ chọn', ids: [] },
  ];
  return (
    <GameFrame title={INFO.title} backTo="/practice">
      <div className={`p-5 sm:p-7 space-y-6 ${PANEL}`}>
        <Group
          title="Unit"
          action={
            <span className="flex gap-3">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => change({ unitIds: p.ids })}
                  className="py-2 -my-2 text-xs font-extrabold text-sky-700 dark:text-sky-300 underline underline-offset-4 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </span>
          }
        >
          {CURRICULUM_UNITS.map((u) => (
            <Chip
              key={u.id}
              on={choices.unitIds.includes(u.id)}
              title={u.title}
              onClick={() => change({ unitIds: toggled(choices.unitIds, u.id) })}
            >
              <span className="sr-only">Unit </span>
              <span className="tabular-nums">{u.number}</span>
              <span className="sr-only">: {u.title}</span>
            </Chip>
          ))}
        </Group>
        {choices.unitIds.length > 0 && choices.unitIds.length <= 4 && (
          <p className="!mt-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {CURRICULUM_UNITS.filter((u) => choices.unitIds.includes(u.id))
              .map((u) => `Unit ${u.number}: ${u.title}`)
              .join(' • ')}
          </p>
        )}

        <Group title="Kiểu câu">
          {CUSTOM_KINDS.map((k) => (
            <Chip key={k.id} on={choices.kinds.includes(k.id)} onClick={() => change({ kinds: toggled(choices.kinds, k.id) })}>
              {k.label}
            </Chip>
          ))}
        </Group>

        <Group title="Độ khó">
          {LEVELS.map((level) => (
            <Chip key={level} on={choices.levels.includes(level)} onClick={() => change({ levels: toggled(choices.levels, level) })}>
              {LEVEL_NAMES[level]}
            </Chip>
          ))}
        </Group>

        <Group title="Chọn trong">
          {CUSTOM_FILTERS.map((f) => (
            <Chip key={f.id} on={choices.filter === f.id} onClick={() => change({ filter: f.id })}>
              {f.label}
            </Chip>
          ))}
        </Group>

        <Group title="Số câu">
          {CUSTOM_COUNTS.map((n) => (
            <Chip key={n} on={choices.count === n} onClick={() => change({ count: n })}>
              {n} câu
            </Chip>
          ))}
        </Group>

        {failed && <LoadFailed />}
        <div className="space-y-2.5">
          <DuoButton variant="green" size="lg" fullWidth disabled={!failed && total === 0} onClick={start}>
            {failed ? 'THỬ LẠI' : total > 0 ? `LUYỆN ${total} CÂU` : 'BẮT ĐẦU'}
          </DuoButton>
          <p role="status" className="min-h-4 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
            {matching &&
              (matching.length > 0
                ? `Có ${matching.length} câu hợp với lựa chọn này.`
                : 'Chưa có câu nào hợp. Bạn chọn thêm Unit, kiểu câu hoặc độ khó nhé.')}
          </p>
        </div>
      </div>
    </GameFrame>
  );
};
