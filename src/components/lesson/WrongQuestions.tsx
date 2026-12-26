import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronDown, CirclePlay } from 'lucide-react';
import { getUnitById } from '../../data/curriculum/index.ts';
import { itemPlace } from '../../data/curriculum/unitIds.ts';
import { loadBankPool } from '../../lib/games/questions.ts';
import { KIND_LABEL } from '../../lib/kindLabels.ts';
import { closestCardIds, SIMILAR_SIZE, similarItems } from '../../lib/practice/similar.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { CurriculumUnit, Exercise } from '../../types/curriculum.ts';
import { HandbookModal } from '../handbook/HandbookModal.tsx';
import { AskTeacherButton } from '../questions/AskTeacher.tsx';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { QuestionReview } from './QuestionReview.tsx';

/** Bài thầy cô tự soạn không gắn với Unit nào */
const unitOf = (ex: Exercise): CurriculumUnit | undefined => getUnitById(itemPlace(ex.id)?.unitId ?? '');

interface WrongQuestionsProps {
  exercises: Exercise[];
  /** Trang quay về sau khi luyện thêm */
  backTo: string;
}

/** Cuối bài: xem lại từng câu đã sai, đọc đúng thẻ lý thuyết, xem video, rồi luyện thêm câu gần giống */
export const WrongQuestions: React.FC<WrongQuestionsProps> = ({ exercises, backTo }) => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const [reading, setReading] = useState<Exercise | null>(null);
  const [practice, setPractice] = useState<'idle' | 'loading' | 'failed'>('idle');
  const units = [...new Set(exercises.flatMap((ex) => unitOf(ex)?.id ?? []))];
  const readingUnit = reading && unitOf(reading);

  const practiceMore = async () => {
    setPractice('loading');
    try {
      const items = similarItems(exercises, await loadBankPool(units), state.itemResults);
      const ids = items.map((item) => item.exercise.id).join(',');
      navigate(`/play?${new URLSearchParams({ items: ids, back: backTo, title: 'Luyện thêm câu gần giống' })}`);
    } catch {
      setPractice('failed');
    }
  };

  return (
    <section
      id="wrong"
      className="w-full max-w-2xl scroll-mt-4 space-y-4 rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-4 sm:p-6 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#090F1A]"
    >
      <div>
        <h2 className="text-lg font-black">Xem lại {exercises.length} câu vừa sai</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Thử tự trả lời lại trước khi mở đáp án. Các câu này đã vào Sổ lỗi sai để ôn lại sau.
        </p>
      </div>

      <div className="space-y-3">
        {exercises.map((ex, i) => {
          const unit = unitOf(ex);
          return (
            <details key={ex.id} open={i === 0} className="group rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726]">
              <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    {unit && `Unit ${unit.number} • `}
                    {KIND_LABEL[ex.type]}
                  </span>
                  <span className="block text-sm font-bold">{ex.prompt}</span>
                </span>
                <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="border-t-2 border-slate-200 dark:border-slate-700 p-4">
                <QuestionReview exercise={ex}>
                  {unit && (
                    <>
                      <button type="button" onClick={() => setReading(ex)} className={STEP_LINK}>
                        <BookOpen className="h-4 w-4" /> Đọc lại lý thuyết
                      </button>
                      <button type="button" onClick={() => navigate(`/videos?unit=${unit.id}`)} className={STEP_LINK}>
                        <CirclePlay className="h-4 w-4" /> Video Unit {unit.number}
                      </button>
                    </>
                  )}
                  <AskTeacherButton item={{ id: ex.id, title: `${unit ? `Unit ${unit.number}: ` : ''}${ex.prompt}` }} />
                </QuestionReview>
              </div>
            </details>
          );
        })}
      </div>

      {units.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <DuoButton variant="blue" size="md" disabled={practice === 'loading'} onClick={() => void practiceMore()}>
            {practice === 'loading' ? 'Đang chọn câu…' : `Luyện thêm ${SIMILAR_SIZE} câu gần giống`}
          </DuoButton>
          {practice === 'failed' && (
            <p role="alert" className="text-sm font-bold text-amber-800 dark:text-amber-300">
              Chưa tải được Kho bài, kiểm tra mạng rồi bấm lại nhé.
            </p>
          )}
        </div>
      )}

      {reading && readingUnit && (
        <HandbookModal
          unit={readingUnit}
          firstCardIds={closestCardIds(reading, readingUnit)}
          closeLabel="ĐÃ HIỂU, XEM LẠI CÂU HỎI"
          onClose={() => setReading(null)}
        />
      )}
    </section>
  );
};
