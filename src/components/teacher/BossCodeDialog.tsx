import React, { useEffect, useState } from 'react';
import { getNodeById } from '../../data/curriculum/index.ts';
import { apiClient, type BossSubmission } from '../../lib/apiClient.ts';
import { formatDueDate } from '../../lib/dates.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

/** Code Ải Boss của một học sinh, chỉ tải khi thầy cô mở xem */
export const BossCodeDialog: React.FC<{
  token: string;
  student: { id: string; displayName: string };
  onClose: () => void;
}> = ({ token, student, onClose }) => {
  const [submissions, setSubmissions] = useState<BossSubmission[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    apiClient
      .teacherStudentBossCode(token, student.id)
      .then((res) => {
        if (!cancelled) setSubmissions(res.submissions);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được bài nộp.');
      });
    return () => {
      cancelled = true;
    };
  }, [token, student.id, attempt]);

  return (
    <Dialog label={`Bài nộp Ải Boss của ${student.displayName}`} onClose={onClose} className="max-w-2xl p-5 space-y-4">
      <DialogHeader title={`Bài nộp Ải Boss — ${student.displayName}`} onClose={onClose} />
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
          {error}
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="underline cursor-pointer">
            Thử lại
          </button>
        </div>
      ) : !submissions ? (
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Đang tải bài nộp…</p>
      ) : submissions.length === 0 ? (
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Học sinh này chưa nộp bài Ải Boss nào.</p>
      ) : (
        submissions.map((sub) => (
          <div key={sub.id} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
              <span>{getNodeById(sub.nodeId)?.node.title ?? sub.nodeId}</span>
              <span className={sub.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'}>
                {sub.passed ? 'Đạt' : 'Chưa đạt'} ({sub.passedTests}/{sub.totalTests} test) •{' '}
                {formatDueDate(toDateStr(new Date(sub.createdAt)))}
              </span>
            </div>
            <MacCodeWindow filename={`${sub.nodeId}.py`} code={sub.code} />
          </div>
        ))
      )}
    </Dialog>
  );
};
