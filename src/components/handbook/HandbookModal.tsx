import React from 'react';
import { X } from 'lucide-react';
import type { CurriculumUnit } from '../../types/curriculum.ts';
import { Book3DIcon } from '../icons/PyHeroIcons.tsx';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { TheoryCard } from './TheoryCard.tsx';

interface HandbookModalProps {
  unit: CurriculumUnit;
  onClose: () => void;
}

export const HandbookModal: React.FC<HandbookModalProps> = ({ unit, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4">
      <div className="relative flex flex-col w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-t-3xl sm:rounded-3xl bg-slate-50 dark:bg-[#0E1726] border-2 border-slate-200 dark:border-slate-700 shadow-2xl animate-pop">
        {/* Header gradient 3D */}
        <div className={`flex items-center justify-between px-5 py-4 bg-gradient-to-r ${unit.theme.bgClass} text-white`}>
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shadow-inner">
              <Book3DIcon size={26} />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider opacity-90">
                Sổ tay kiến thức nhanh
              </div>
              <h2 className="text-lg font-black">
                Unit {unit.number}: {unit.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng sổ tay"
            className="h-9 w-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#131F2E] border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <Book3DIcon size={16} />
            <span>{unit.tinHoc10Ref}</span>
          </div>

          <BibiMascot
            mood="happy"
            size={76}
            bubbleText={`Xem nhanh ${unit.handbook.length} khái niệm cốt lõi của Unit ${unit.number} trước khi làm bài để ghi điểm 100% chính xác nhé! Bấm "Chạy thử ví dụ" ngay trên từng thẻ.`}
          />

          {unit.handbook.map((card) => (
            <TheoryCard key={card.id} card={card} badgeClass={unit.theme.badgeClass} />
          ))}
        </div>

        {/* Footer sticky */}
        <div className="p-4 border-t-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E]">
          <DuoButton variant="green" size="lg" fullWidth onClick={onClose}>
            ĐÃ HIỂU, QUAY LẠI BẢN ĐỒ HỌC!
          </DuoButton>
        </div>
      </div>
    </div>
  );
};
