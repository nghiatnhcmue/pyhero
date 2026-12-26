import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDueDate } from '../../lib/dates.ts';
import { formatPoints } from '../../lib/practice/exam.ts';
import { CERTIFICATE_POINTS, partResult, unitRange, type CoursePart } from '../../lib/practice/parts.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { CertificateDialog } from './Certificate.tsx';

interface PartReviewProps {
  part: CoursePart;
  /** Trang quay về sau khi thi xong */
  backTo: string;
}

/** Đề tổng ôn của một phần: điểm cao nhất, nút làm đề, giấy chứng nhận */
export const PartReview: React.FC<PartReviewProps> = ({ part, backTo }) => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const [showing, setShowing] = useState(false);
  const result = partResult(state.activity, part);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-black">
          Tổng ôn Phần {part.id}: {part.title}
        </h3>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {result
            ? `Điểm cao nhất ${formatPoints(result.points)}, ngày ${formatDueDate(result.date)}.`
            : `Đề 45 phút, hỏi đủ từ ${unitRange(part)}.`}
          {!result?.certified && ` Từ ${CERTIFICATE_POINTS} điểm có giấy chứng nhận.`}
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5 shrink-0">
        {result?.certified && (
          <DuoButton variant="outline" size="sm" onClick={() => setShowing(true)}>
            Giấy chứng nhận
          </DuoButton>
        )}
        <DuoButton
          variant={result ? 'outline' : 'blue'}
          size="sm"
          onClick={() => navigate(`/practice/exam?${new URLSearchParams({ part: part.id, back: backTo })}`)}
        >
          {result ? 'Làm đề khác' : 'Làm đề'}
        </DuoButton>
      </div>
      {showing && result && <CertificateDialog part={part} result={result} onClose={() => setShowing(false)} />}
    </div>
  );
};
