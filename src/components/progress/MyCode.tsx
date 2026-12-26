import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, ListOrdered, Play, RotateCcw } from 'lucide-react';
import { CONTEST_ITEM_ID } from '../../data/contest/types.ts';
import { getUnitById } from '../../data/curriculum/index.ts';
import { itemPlace } from '../../data/curriculum/unitIds.ts';
import { playLink } from '../../lib/bank/loadItems.ts';
import { submittedCode } from '../../lib/bank/submittedCode.ts';
import { useAskedExercises } from '../../lib/bank/useAskedExercises.ts';
import { formatDateTime } from '../../lib/dates.ts';
import { MAX_SAVED_CODE, type ItemResultRecord } from '../../lib/engine/learningState.ts';
import { testProgram, type LabeledProgram } from '../../lib/engine/programs.ts';
import { playgroundLink } from '../../lib/playground/shareLink.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { StepDialog } from '../trace/StepDialog.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

const FIRST = 5;
const MORE = 10;

/** Bài này nằm ở đâu, để phân biệt các bài trùng tên */
export function placeLabel(itemId: string): string {
  const place = itemPlace(itemId);
  if (place) return `Unit ${getUnitById(place.unitId)?.number ?? '?'}`;
  return CONTEST_ITEM_ID.test(itemId) ? 'Đội tuyển' : 'Thầy cô soạn';
}

export const scoreLabel = (r: Pick<ItemResultRecord, 'passed' | 'passedTests' | 'totalTests'>): string =>
  r.passed ? 'Đã đạt' : `Đạt ${r.passedTests}/${r.totalTests} test`;

interface Opened {
  id: string;
  exercise: CodeBossExercise;
  code: string;
}

const CodeDialog: React.FC<{ opened: Opened; onClose: () => void }> = ({ opened, onClose }) => {
  const { id, exercise, code } = opened;
  const [watching, setWatching] = useState<LabeledProgram[] | null>(null);
  const example = exercise.testCases.find((t) => !t.isHidden) ?? {};
  const program = testProgram(exercise, code, example);
  return (
    <Dialog label={exercise.title} onClose={onClose} placement="sheet" className="max-w-2xl p-4 sm:p-6 space-y-4">
      <DialogHeader title={exercise.title} note={placeLabel(id)} onClose={onClose} />
      <MacCodeWindow filename="bai_da_nop.py" code={code.trimEnd()} />
      {code.length >= MAX_SAVED_CODE && (
        <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
          Bài này dài hơn {MAX_SAVED_CODE.toLocaleString('vi-VN')} ký tự nên chỉ giữ được phần đầu.
        </p>
      )}
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        <button type="button" onClick={() => setWatching([{ label: 'Bài đã nộp', ...program }])} className={STEP_LINK}>
          <ListOrdered className="h-4 w-4" /> Xem chạy từng dòng
        </button>
        <Link to={playgroundLink(code, program.stdin, exercise.ioFile)} className={STEP_LINK}>
          <Play className="h-4 w-4" /> Mở trong Viết code
        </Link>
        <Link to={playLink(id, '/progress#code', exercise.title)} className={STEP_LINK}>
          <RotateCcw className="h-4 w-4" /> Làm lại bài này
        </Link>
      </div>
      {watching && <StepDialog programs={watching} onClose={() => setWatching(null)} />}
    </Dialog>
  );
};

/** Các bài viết code đã nộp, mở lại được trên mọi máy */
export const MyCode: React.FC = () => {
  const { state } = useAppStore();
  const token = state.studentSession?.token;
  const [shown, setShown] = useState(FIRST);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [problem, setProblem] = useState('');

  const rows = useMemo(
    () =>
      Object.entries(state.itemResults)
        // Bài viết code nào cũng có nhiều test, câu hỏi nhanh thì chỉ một
        .filter(([, r]) => r.totalTests > 1)
        .sort(([, a], [, b]) => (a.updatedAt < b.updatedAt ? 1 : -1)),
    [state.itemResults],
  );
  const visible = rows.slice(0, shown);
  const exercises = useAskedExercises(
    visible.map(([id]) => id),
    token ?? '',
  );

  const open = async (id: string, exercise: CodeBossExercise) => {
    setProblem('');
    setLoadingId(id);
    try {
      setOpened({ id, exercise, code: await submittedCode(id, state.itemResults[id], token) });
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Chưa mở được code. Bạn thử lại nhé.');
    } finally {
      setLoadingId(null);
    }
  };

  if (rows.length === 0) {
    return (
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        Nộp bài viết code đầu tiên là code được giữ ở đây để bạn mở lại.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <ul className="space-y-2.5">
        {visible.map(([id, result]) => {
          const exercise = exercises.get(id);
          return (
            <li
              key={id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3.5"
            >
              <span className="rounded-lg bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-black">{placeLabel(id)}</span>
              <span className="min-w-0 flex-1 basis-48">
                <span className="block text-sm font-bold break-words">
                  {exercise?.type === 'code_boss' ? exercise.title : 'Đang tải tên bài…'}
                </span>
                <span
                  className={`block text-xs font-bold ${
                    result.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {scoreLabel(result)}
                  <span className="text-slate-600 dark:text-slate-300">, {formatDateTime(result.updatedAt)}</span>
                </span>
              </span>
              <DuoButton
                size="sm"
                variant="outline"
                disabled={exercise?.type !== 'code_boss' || loadingId === id}
                onClick={() => exercise?.type === 'code_boss' && void open(id, exercise)}
              >
                <Code2 className="h-4 w-4" /> {loadingId === id ? 'Đang mở...' : 'Xem code'}
              </DuoButton>
            </li>
          );
        })}
      </ul>
      {problem && (
        <p role="alert" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          {problem}
        </p>
      )}
      {rows.length > shown && (
        <DuoButton size="sm" variant="outline" onClick={() => setShown((n) => n + MORE)}>
          Xem thêm {Math.min(MORE, rows.length - shown)} bài
        </DuoButton>
      )}
      {opened && <CodeDialog opened={opened} onClose={() => setOpened(null)} />}
    </div>
  );
};
