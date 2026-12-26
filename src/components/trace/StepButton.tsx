import React, { useState } from 'react';
import { ListOrdered } from 'lucide-react';
import type { LabeledProgram } from '../../lib/engine/programs.ts';
import { DuoButton } from '../ui/DuoButton.tsx';
import { StepDialog } from './StepDialog.tsx';

export const STEP_LINK =
  'inline-flex items-center gap-1.5 py-1 -my-1 text-xs sm:text-sm font-black text-sky-700 dark:text-sky-300 underline underline-offset-4 cursor-pointer';

/** Nút mở hộp thoại chạy code từng dòng. Danh sách chương trình chỉ được tính khi bấm. */
export const StepButton: React.FC<{ programs: () => LabeledProgram[]; look?: 'link' | 'button' }> = ({
  programs,
  look = 'link',
}) => {
  const [watching, setWatching] = useState<LabeledProgram[] | null>(null);
  const open = () => setWatching(programs());
  return (
    <>
      {look === 'button' ? (
        <DuoButton type="button" size="sm" variant="outline" onClick={open}>
          <ListOrdered className="h-3.5 w-3.5" /> Xem từng dòng
        </DuoButton>
      ) : (
        <button type="button" onClick={open} className={STEP_LINK}>
          <ListOrdered className="h-4 w-4" /> Xem code chạy từng dòng
        </button>
      )}
      {watching && <StepDialog programs={watching} onClose={() => setWatching(null)} />}
    </>
  );
};
