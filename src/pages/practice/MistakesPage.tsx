import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Clock, RotateCcw } from 'lucide-react';
import { conceptLabel } from '../../data/curriculum/conceptLabels.ts';
import { getUnitById } from '../../data/curriculum/index.ts';
import { TEACHER_ITEM_ID, itemPlace } from '../../data/curriculum/unitIds.ts';
import { playLink } from '../../lib/bank/loadItems.ts';
import { useAskedExercises } from '../../lib/bank/useAskedExercises.ts';
import { useSystemItems } from '../../lib/bank/useSystemItems.ts';
import type { MistakeRecord } from '../../lib/engine/mistakes.ts';
import { MISTAKE_DRILL_SIZE, orderUnresolvedMistakes, pickMistakeDrill } from '../../lib/engine/practice.ts';
import { REVIEWS_TO_MASTER, isMastered, isReviewDue, toDateStr } from '../../lib/engine/progress.ts';
import { weakConcepts } from '../../lib/weakConcepts.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { Exercise } from '../../types/curriculum.ts';
import { PANEL } from '../../components/games/GameFrame.tsx';
import { QuestionReview } from '../../components/lesson/QuestionReview.tsx';
import { placeLabel } from '../../components/progress/MyCode.tsx';
import { AskTeacherButton } from '../../components/questions/AskTeacher.tsx';
import { BibiMascot } from '../../components/ui/BibiMascot.tsx';
import { DuoButton } from '../../components/ui/DuoButton.tsx';
import { FoldedList } from '../../components/ui/FoldedList.tsx';
import { FullScreenLoading, FullScreenNotice } from '../../components/ui/FullScreenNotice.tsx';
import { LessonPage } from '../LessonPage.tsx';

const NOTEBOOK = '/practice/mistakes';
const PAGE_SIZE = 20;
/** Mỗi bài phải tải đề về mới biết tên, nên chỉ hiện các bài làm gần đây */
const UNFINISHED_LIMIT = 30;
const TAG = 'rounded-lg px-2.5 py-0.5 text-2xs font-black';

const unitLabel = (unitId: string): string => `Unit ${getUnitById(unitId)?.number ?? '?'}`;

const LoadProblem: React.FC<{ retry: () => void }> = ({ retry }) => (
  <p role="alert" className="flex flex-wrap items-center gap-3 text-sm font-bold text-amber-800 dark:text-amber-300">
    Chưa tải được nội dung một số câu.
    <DuoButton size="sm" variant="outline" onClick={retry}>
      Thử lại
    </DuoButton>
  </p>
);

const MistakeRow: React.FC<{ mistake: MistakeRecord; exercise?: Exercise; today: string }> = ({
  mistake: m,
  exercise,
  today,
}) => {
  const navigate = useNavigate();
  const known = isMastered(m);
  const due = isReviewDue(m, today);
  return (
    <details className="group rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726]">
      <summary className="cursor-pointer list-none p-4 space-y-1.5 [&::-webkit-details-marker]:hidden">
        <span className="flex flex-wrap items-center gap-2">
          <span className={`${TAG} bg-slate-200 dark:bg-slate-800`}>{unitLabel(m.unitId)}</span>
          <span className="text-2xs font-bold text-slate-600 dark:text-slate-300">
            {conceptLabel(exercise?.conceptTag ?? m.conceptTag)}
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-2xs font-black">
            {known ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <Check className="h-3.5 w-3.5" /> Đã nhớ
              </span>
            ) : due ? (
              <span className="text-amber-800 dark:text-amber-300">
                Đến hạn, đã đúng {m.consecutiveCorrect}/{REVIEWS_TO_MASTER}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" /> Mai ôn tiếp
              </span>
            )}
          </span>
        </span>
        <span className="block text-sm font-bold">{exercise?.prompt ?? 'Đang tải câu hỏi…'}</span>
        <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
          Sai {m.wrongCount} lần, gần nhất ngày {new Date(m.lastWrongAt).toLocaleDateString('vi-VN')}
        </span>
      </summary>
      {exercise && (
        <div className="border-t-2 border-slate-200 dark:border-slate-700 p-4">
          <QuestionReview exercise={exercise}>
            {!known && (
              <DuoButton size="sm" variant="blue" onClick={() => navigate(`${NOTEBOOK}/drill?only=${m.exerciseId}`)}>
                <RotateCcw className="h-3.5 w-3.5" /> Làm lại câu này
              </DuoButton>
            )}
            <AskTeacherButton item={{ id: m.exerciseId, title: `${unitLabel(m.unitId)}: ${exercise.prompt}` }} />
          </QuestionReview>
        </div>
      )}
    </details>
  );
};

/** Bài viết code đã nộp mà chưa đạt hết test */
const UnfinishedCode: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const tried = useMemo(
    () =>
      Object.entries(state.itemResults)
        // Bài thầy cô soạn làm trong trang Lớp học, theo từng bài giao
        .filter(([id, r]) => !r.passed && r.totalTests > 1 && !TEACHER_ITEM_ID.test(id))
        .sort(([, a], [, b]) => (a.updatedAt < b.updatedAt ? 1 : -1))
        .slice(0, UNFINISHED_LIMIT),
    [state.itemResults],
  );
  const exercises = useAskedExercises(
    tried.map(([id]) => id),
    '',
  );
  const rows = tried.flatMap(([id, result]) => {
    const exercise = exercises.get(id);
    return exercise?.type === 'code_boss' ? [{ id, result, exercise }] : [];
  });
  if (rows.length === 0) return null;
  return (
    <section className={`p-5 sm:p-6 space-y-4 ${PANEL}`}>
      <div className="space-y-1">
        <h2 className="text-lg font-black">Bài viết code còn dở</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Bài đã nộp nhưng chưa đạt hết test. Mở lại là lấy được code của lần nộp trước.
        </p>
      </div>
      <FoldedList
        open={5}
        more={(hidden) => `Xem thêm ${hidden} bài`}
        items={rows.map(({ id, result, exercise }) => (
          <div
            key={id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3.5"
          >
            <span className="min-w-0 flex-1 basis-48 space-y-1">
              <span className={`${TAG} inline-block bg-slate-200 dark:bg-slate-800`}>{placeLabel(id)}</span>
              <span className="block text-sm font-bold">{exercise.title}</span>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Đạt {result.passedTests}/{result.totalTests} test, đã nộp {result.attempts} lần
              </span>
            </span>
            <DuoButton size="sm" variant="outline" onClick={() => navigate(playLink(id, NOTEBOOK, 'Bài còn dở'))}>
              Làm tiếp
            </DuoButton>
          </div>
        ))}
      />
    </section>
  );
};

export const MistakesPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const [unitId, setUnitId] = useState('all');
  const [showKnown, setShowKnown] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const today = toDateStr(new Date());

  const { due, notDue } = orderUnresolvedMistakes(state.mistakes, today);
  const open = [...due, ...notDue] as MistakeRecord[];
  const known = Object.values(state.mistakes)
    .filter(isMastered)
    .sort((a, b) => ((a.lastCorrectDate ?? '') < (b.lastCorrectDate ?? '') ? 1 : -1));
  const list = showKnown ? known : open;
  const inUnit = (m: { exerciseId: string }) => unitId === 'all' || itemPlace(m.exerciseId)?.unitId === unitId;
  const picked = list.filter(inUnit);
  const shown = picked.slice(0, limit);
  const { items, failed, retry } = useSystemItems(shown.map((m) => m.exerciseId));

  const perUnit = new Map<string, number>();
  for (const m of list) perUnit.set(m.unitId, (perUnit.get(m.unitId) ?? 0) + 1);
  const units = [...perUnit].sort(([a], [b]) => (getUnitById(a)?.number ?? 0) - (getUnitById(b)?.number ?? 0));

  const weakest = weakConcepts(open, 3);

  const dueHere = due.filter(inUnit).length;
  const drill = Math.min(MISTAKE_DRILL_SIZE, dueHere || open.filter(inUnit).length);
  const choose = (id: string) => {
    setUnitId(id);
    setLimit(PAGE_SIZE);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <section className={`p-5 sm:p-6 space-y-5 ${PANEL}`}>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/practice')}
            className="inline-flex items-center gap-1.5 py-2 -my-2 text-xs font-black text-slate-500 dark:text-slate-400 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Ôn tập
          </button>
          <h1 className="text-2xl font-black">Sổ lỗi sai</h1>
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Câu nào làm sai ở bài học, Kho bài, trò chơi hay thi thử đều được ghi vào đây. Làm đúng lại {REVIEWS_TO_MASTER}{' '}
            lần ở {REVIEWS_TO_MASTER} ngày khác nhau thì coi như đã nhớ.
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-2.5 text-center">
          {[
            ['Cần ôn', open.length],
            ['Đến hạn hôm nay', due.length],
            ['Đã nhớ', known.length],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col-reverse rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-2.5"
            >
              <dt className="text-2xs font-bold text-slate-600 dark:text-slate-300">{label}</dt>
              <dd className="text-xl font-black tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {weakest.length > 0 && (
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Hay sai nhất: <strong>{weakest.join(', ')}</strong>.
          </p>
        )}
        {drill > 0 && (
          <DuoButton
            variant="green"
            size="lg"
            onClick={() => navigate(`${NOTEBOOK}/drill${unitId === 'all' ? '' : `?unit=${unitId}`}`)}
          >
            {dueHere > drill ? `ÔN ${drill} TRONG ${dueHere} CÂU` : dueHere > 0 ? `ÔN ${drill} CÂU` : 'ÔN TRƯỚC HẠN'}
            {unitId !== 'all' && ` CỦA ${unitLabel(unitId).toUpperCase()}`}
          </DuoButton>
        )}
      </section>

      <section className={`p-5 sm:p-6 space-y-4 ${PANEL}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          {[
            { label: `Cần ôn (${open.length})`, value: false },
            { label: `Đã nhớ (${known.length})`, value: true },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={showKnown === tab.value}
              onClick={() => {
                setShowKnown(tab.value);
                choose('all');
              }}
              className={`rounded-xl border-2 px-3.5 py-1.5 text-sm font-black cursor-pointer ${
                showKnown === tab.value
                  ? 'border-sky-500 bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
          {units.length > 1 && (
            <select
              aria-label="Lọc theo Unit"
              value={unitId}
              onChange={(e) => choose(e.target.value)}
              className="ml-auto max-w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726] px-3 py-1.5 text-sm font-bold"
            >
              <option value="all">Mọi Unit</option>
              {units.map(([id, n]) => (
                <option key={id} value={id}>
                  {unitLabel(id)}: {getUnitById(id)?.title} ({n})
                </option>
              ))}
            </select>
          )}
        </div>
        {failed && <LoadProblem retry={retry} />}
        {picked.length === 0 ? (
          <BibiMascot
            mood={showKnown ? 'encouraging' : 'cheering'}
            size={84}
            bubbleText={
              showKnown
                ? 'Chưa có câu nào được gạch khỏi sổ. Ôn đúng 2 ngày là được!'
                : 'Sổ đang trống. Cứ làm bài thoải mái, sai câu nào mình ghi lại câu đó cho.'
            }
          />
        ) : (
          <div className="space-y-3">
            {shown.map((m) => (
              <MistakeRow key={m.exerciseId} mistake={m} exercise={items.get(m.exerciseId)?.exercise} today={today} />
            ))}
            {picked.length > shown.length && (
              <DuoButton variant="outline" fullWidth onClick={() => setLimit(limit + PAGE_SIZE)}>
                Xem thêm {Math.min(PAGE_SIZE, picked.length - shown.length)} câu
              </DuoButton>
            )}
          </div>
        )}
      </section>

      <UnfinishedCode />
    </div>
  );
};

/** Một lượt ôn: chốt danh sách câu lúc mở trang, tải nội dung rồi vào làm như bài học */
export const MistakeDrillPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const [ids] = useState(() =>
    pickMistakeDrill(state.mistakes, toDateStr(new Date()), { unitId: params.get('unit'), only: params.get('only') }),
  );
  const { items, ready, failed, retry } = useSystemItems(ids);
  const drill = useMemo(
    () =>
      ids.flatMap((id) => {
        const exercise = items.get(id)?.exercise;
        return exercise && exercise.type !== 'code_boss' ? [exercise] : [];
      }),
    [ids, items],
  );
  if (failed) {
    return (
      <FullScreenNotice mood="thinking" title="Chưa tải được câu hỏi" note="Kiểm tra kết nối mạng rồi thử lại nhé.">
        <DuoButton variant="green" onClick={retry}>
          Thử lại
        </DuoButton>
        <DuoButton variant="outline" onClick={() => navigate(NOTEBOOK)}>
          Quay lại
        </DuoButton>
      </FullScreenNotice>
    );
  }
  return ready ? <LessonPage mode="mistake_drill" drill={drill} /> : <FullScreenLoading text="Đang tải câu hỏi..." />;
};
