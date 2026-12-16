import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { conceptLabel } from '../data/curriculum/conceptLabels.ts';
import { getExerciseById } from '../data/curriculum/index.ts';
import { MAX_HEARTS } from '../lib/engine/grader.ts';
import { REVIEWS_TO_MASTER, isMastered, isReviewDue, toDateStr } from '../lib/engine/progress.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { Heart3DIcon, NavPractice3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';

export const PracticePage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();

  const mistakeItems = Object.values(state.mistakes).sort(
    (a, b) => a.consecutiveCorrect - b.consecutiveCorrect || b.wrongCount - a.wrongCount,
  );
  const today = toDateStr(new Date());
  const unresolved = mistakeItems.filter((m) => !isMastered(m));
  const dueCount = unresolved.filter((m) => isReviewDue(m, today)).length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Thẻ Hồi Tim 3D */}
      <div className="rounded-3xl border-2 border-rose-200 dark:border-rose-900 bg-white dark:bg-[#131F2E] p-6 shadow-[0_4px_0_#FECDD3] dark:shadow-[0_4px_0_#4C0519] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-rose-600 dark:text-rose-400 font-black text-xs uppercase tracking-wider">
              <NavPractice3DIcon size={24} />
              <span>Phòng luyện Hồi tim</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Hiện có {state.hearts}/{MAX_HEARTS} Tim năng lượng
            </h1>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Hoàn thành phiên luyện nhanh 5 câu để nhận ngay <strong>+1 Tim</strong> và ôn lại những chặng đã học.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-200 dark:border-rose-800 px-4 py-3">
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <Heart3DIcon key={i} size={32} filled={i < state.hearts} />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <DuoButton variant="green" size="lg" onClick={() => navigate('/practice/hearts')}>
            <NavPractice3DIcon size={22} /> LUYỆN 5 CÂU HỒI +1 TIM
          </DuoButton>
          {unresolved.length > 0 && (
            <DuoButton variant="blue" size="lg" onClick={() => navigate('/practice/mistakes')}>
              {dueCount > 0 ? `Ôn Kho lỗi sai (${dueCount} câu đến hạn)` : 'Xem lại trước hạn'}
            </DuoButton>
          )}
        </div>
      </div>

      {/* Kho lỗi sai */}
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 space-y-4 shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" />
            Kho Lỗi Sai (Mistake Vault)
          </h2>
          <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
            Đúng lại {REVIEWS_TO_MASTER} lần ở 2 ngày khác nhau để nhớ lâu
          </span>
        </div>

        {mistakeItems.length === 0 ? (
          <div className="py-4">
            <BibiMascot
              mood="cheering"
              size={88}
              bubbleText="Kho lỗi sai của bạn đang trống trơn! Hãy chinh phục thêm các Unit trên Bản đồ nhé."
            />
          </div>
        ) : (
          <div className="space-y-3">
            {mistakeItems.map((m) => {
              const found = getExerciseById(m.exerciseId);
              const mastered = isMastered(m);
              const waiting = !mastered && !isReviewDue(m, today);
              return (
                <div
                  key={m.exerciseId}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 p-4 ${
                    mastered
                      ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800'
                      : 'bg-slate-50 border-slate-200 dark:bg-[#0E1726] dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="rounded-lg bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-black">
                        {found ? `Unit ${found.unit.number}` : m.unitId}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {conceptLabel(found?.exercise.conceptTag ?? m.conceptTag)}
                      </span>
                      <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                        Sai {m.wrongCount} lần
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {found?.exercise.prompt || m.exerciseId}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {mastered ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" /> Đã khắc phục
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-xl bg-amber-100 dark:bg-amber-950/60 px-3 py-1 text-xs font-black text-amber-800 dark:text-amber-300">
                        {waiting
                          ? `Ôn đúng ${m.consecutiveCorrect}/${REVIEWS_TO_MASTER}, ôn tiếp từ ngày mai`
                          : `Ôn đúng ${m.consecutiveCorrect}/${REVIEWS_TO_MASTER}`}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
