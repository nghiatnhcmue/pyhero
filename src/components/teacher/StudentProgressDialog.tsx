import React, { useEffect, useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { apiClient, type CloudStudentProgress } from '../../lib/apiClient.ts';
import { formatDueDate } from '../../lib/dates.ts';
import { currentStreak, hydrateCloudProgress } from '../../lib/engine/learningState.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { weakConcepts } from '../../lib/weakConcepts.ts';
import { ProgressOverview } from '../progress/ProgressOverview.tsx';
import { ReportSheet } from '../progress/ReportSheet.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { StudentProjects } from './StudentProjects.tsx';

/** Trang Tiến bộ của một học sinh, thầy cô xem và in được. Chỉ tải khi mở. */
export const StudentProgressDialog: React.FC<{
  token: string;
  student: { id: string; displayName: string; username: string };
  className: string;
  onClose: () => void;
}> = ({ token, student, className, onClose }) => {
  const [saved, setSaved] = useState<{ progress: CloudStudentProgress | null } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const today = toDateStr(new Date());

  useEffect(() => {
    let cancelled = false;
    setError(null);
    apiClient
      .teacherStudentProgress(token, student.id)
      .then((res) => {
        if (!cancelled) setSaved({ progress: res.progress });
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được tiến bộ của học sinh.');
      });
    return () => {
      cancelled = true;
    };
  }, [token, student.id, attempt]);

  const progress = useMemo(() => (saved ? hydrateCloudProgress(saved.progress, undefined, today) : null), [saved, today]);
  const weak = progress ? weakConcepts(Object.values(progress.mistakes), 5) : [];

  return (
    <Dialog
      label={`Tiến bộ của ${student.displayName}`}
      onClose={onClose}
      className="max-w-4xl p-5 sm:p-6 space-y-6 bg-[#F7F9FC] dark:bg-[#0B1220]"
    >
      <DialogHeader
        title={`Tiến bộ của ${student.displayName}`}
        note={
          progress &&
          (progress.lastActiveDate
            ? `Học gần nhất ngày ${formatDueDate(progress.lastActiveDate)}, đang học liền ${currentStreak(progress, today)} ngày`
            : 'Chưa học lần nào')
        }
        onClose={onClose}
      />
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
          {error}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="underline cursor-pointer">
            Thử lại
          </button>
        </div>
      ) : !progress ? (
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Đang tải…</p>
      ) : (
        <>
          <ProgressOverview progress={progress} today={today} withLinks={false} />
          {weak.length > 0 && (
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Hay sai nhất: <strong className="font-black">{weak.join(', ')}</strong>.
            </p>
          )}
          <StudentProjects projects={progress.activity.projects} />
          <DuoButton variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> In báo cáo
          </DuoButton>
          <ReportSheet
            progress={progress}
            student={student}
            className={className}
            streak={currentStreak(progress, today)}
            today={today}
          />
        </>
      )}
    </Dialog>
  );
};
