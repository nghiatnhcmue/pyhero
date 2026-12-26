import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { CurriculumUnit, HandbookCard, LessonNode } from '../../types/curriculum.ts';
import { warmupPyodide } from '../../lib/pyodide/pythonRunner.ts';
import { TheoryCard } from '../handbook/TheoryCard.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

interface TheoryIntroProps {
  unit: CurriculumUnit;
  node: LessonNode;
  cards: HandbookCard[];
  onStart: () => void;
}

/** Học lý thuyết trước khi vào câu hỏi: từng thẻ một, có ví dụ chạy thử, bỏ qua được */
export const TheoryIntro: React.FC<TheoryIntroProps> = ({ unit, node, cards, onStart }) => {
  const [index, setIndex] = useState(0);
  const card = cards[index];
  const isLast = index === cards.length - 1;

  useEffect(() => {
    warmupPyodide();
  }, []);
  // Phải có ngoặc nhọn: Chrome và Edge mới trả về Promise cho lệnh cuộn, React sẽ gọi nó như hàm dọn dẹp và làm sập màn hình
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [index]);

  return (
    <>
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 pb-36 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-2xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
              Lý thuyết {index + 1}/{cards.length}
            </div>
            <h1 className="text-lg font-black text-slate-900 dark:text-white">{node.title}</h1>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="shrink-0 py-2 -my-2 text-xs font-extrabold text-slate-500 dark:text-slate-400 underline underline-offset-4 cursor-pointer"
          >
            Bỏ qua, làm bài luôn
          </button>
        </div>

        <TheoryCard key={card.id} card={card} badgeClass={unit.theme.badgeClass} />
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 border-t-2 bg-white/95 border-slate-200 dark:bg-[#101927]/95 dark:border-slate-800">
        <div className="max-w-3xl mx-auto px-4 py-4 flex gap-3">
          {index > 0 && (
            <DuoButton variant="outline" size="lg" onClick={() => setIndex(index - 1)} aria-label="Thẻ trước">
              <ArrowLeft className="h-5 w-5" />
            </DuoButton>
          )}
          <DuoButton variant="green" size="lg" fullWidth onClick={isLast ? onStart : () => setIndex(index + 1)}>
            {isLast ? (
              'BẮT ĐẦU LÀM BÀI'
            ) : (
              <>
                THẺ TIẾP THEO <ArrowRight className="h-5 w-5" />
              </>
            )}
          </DuoButton>
        </div>
      </div>
    </>
  );
};
