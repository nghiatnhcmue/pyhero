import React, { useState } from 'react';
import type { LabeledProgram } from '../../lib/engine/programs.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { ProgramSteps } from './ProgramSteps.tsx';

/** Hộp thoại chạy code từng dòng: thấy biến đổi giá trị ra sao và máy đi qua những dòng nào */
export const StepDialog: React.FC<{ programs: LabeledProgram[]; onClose: () => void }> = ({ programs, onClose }) => {
  const [at, setAt] = useState(0);
  return (
    <Dialog label="Xem code chạy từng dòng" onClose={onClose} placement="sheet" className="max-w-4xl p-4 sm:p-6 space-y-4">
      <DialogHeader title="Xem code chạy từng dòng" note="Bấm mũi tên, hoặc phím ← →, để đi từng bước." onClose={onClose} />
      {programs.length > 1 && (
        <div role="tablist" className="flex flex-wrap gap-2">
          {programs.map((p, i) => (
            <button
              key={p.label}
              type="button"
              role="tab"
              aria-selected={i === at}
              onClick={() => setAt(i)}
              className={`rounded-xl border-2 px-3.5 py-1.5 text-sm font-black cursor-pointer ${
                i === at
                  ? 'border-sky-500 bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-100'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <ProgramSteps key={at} program={programs[at]} arrowKeys />
    </Dialog>
  );
};
