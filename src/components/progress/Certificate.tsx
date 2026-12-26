import React from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { formatDueDate } from '../../lib/dates.ts';
import { formatPoints } from '../../lib/practice/exam.ts';
import { unitRange, type CoursePart, type PartResult } from '../../lib/practice/parts.ts';
import { classLabel } from '../../lib/text.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { PyHeroCrestIcon } from '../icons/PyHeroIcons.tsx';
import { Dialog } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

interface CertificateProps {
  part: CoursePart;
  result: PartResult;
}

/** Tờ giấy nền trắng, trên màn hình hay khi in đều như nhau */
const Certificate: React.FC<CertificateProps & { name: string; classroom?: string }> = ({ part, result, name, classroom }) => (
  <div className="rounded-2xl border-4 border-double border-amber-500 bg-white p-6 text-center text-slate-900 sm:p-10">
    <PyHeroCrestIcon size={60} className="mx-auto" />
    <p className="mt-1 text-sm font-black tracking-wide">PyHero</p>
    <h2 className="mt-3 text-2xl font-black sm:text-4xl">Giấy chứng nhận</h2>
    <p className="mt-5 text-2xl font-black break-words sm:text-3xl">{name}</p>
    {classroom && <p className="mt-1 text-sm font-semibold">{classLabel(classroom)}</p>}
    <p className="mt-4 text-base font-semibold leading-relaxed">
      đã đạt <strong className="font-black">{formatPoints(result.points)}/10 điểm</strong> ở đề tổng ôn
      <br />
      <strong className="font-black">{part.title}</strong>
      <br />
      ({unitRange(part)})
    </p>
    <div className="mt-7 grid grid-cols-2 gap-6 text-sm font-semibold">
      <p>
        Ngày đạt
        <br />
        <strong className="font-black">{formatDueDate(result.date)}</strong>
      </p>
      <p className="pb-16">
        Thầy cô xác nhận
        <br />
        <span className="text-xs">(ký và ghi rõ họ tên)</span>
      </p>
    </div>
  </div>
);

export const CertificateDialog: React.FC<CertificateProps & { onClose: () => void }> = ({ part, result, onClose }) => {
  const { state } = useAppStore();
  const { studentSession, teacherSession } = state;
  const paper = (
    <Certificate
      part={part}
      result={result}
      name={(studentSession?.student ?? teacherSession?.teacher)?.displayName ?? ''}
      classroom={studentSession?.classroom.name}
    />
  );
  return (
    <>
      <Dialog label="Giấy chứng nhận" onClose={onClose} className="max-w-xl p-4 sm:p-6 space-y-4">
        {paper}
        <div className="flex gap-3">
          <DuoButton variant="outline" fullWidth onClick={onClose}>
            Đóng
          </DuoButton>
          <DuoButton variant="green" fullWidth onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> In
          </DuoButton>
        </div>
      </Dialog>
      {createPortal(<div className="print-sheet">{paper}</div>, document.body)}
    </>
  );
};
