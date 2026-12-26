import React, { useEffect, useMemo, useState } from 'react';
import { Code2, Download } from 'lucide-react';
import { loadSystemItemsByIds } from '../../data/bank/loader.ts';
import { getNodeById } from '../../data/curriculum/index.ts';
import { apiClient, type AssignmentInfo, type AssignmentResults } from '../../lib/apiClient.ts';
import { itemTitle } from '../../lib/bank/itemContent.ts';
import { csvText, downloadCsv } from '../../lib/csv.ts';
import { formatDueDate, isPastDue } from '../../lib/dates.ts';
import {
  assignmentNodeIds,
  describeAssignment,
  isDoneLate,
  unitLabel,
  type AssignmentTarget,
} from '../../lib/engine/assignments.ts';
import type { ServerItemResult } from '../../lib/engine/learningState.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

type StudentRow = AssignmentResults['students'][number];

const PILL = 'inline-flex items-center gap-1 rounded-lg px-2 py-1 font-black whitespace-nowrap';
const TONE = {
  done: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  late: 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300',
  doing: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  todo: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

function statusOf(st: StudentRow, target: AssignmentTarget, dueAt: string | null): { tone: keyof typeof TONE; text: string } {
  const total = assignmentNodeIds(target).length + target.itemIds.length;
  const done = st.doneNodes.length + target.itemIds.filter((id) => st.results[id]?.passed).length;
  if (total > 0 && done === total) {
    if (!isDoneLate(st.doneAt, dueAt)) return { tone: 'done', text: 'Xong' };
    return { tone: 'late', text: `Xong muộn ${formatDueDate(toDateStr(new Date(st.doneAt!)))}` };
  }
  const started = done > 0 || target.itemIds.some((id) => st.results[id]);
  return started ? { tone: 'doing', text: `Đang làm ${done}/${total}` } : { tone: 'todo', text: 'Chưa làm' };
}

/** Các chặng của một Unit mà học sinh còn thiếu */
function missingNodes(st: StudentRow, unitNodeIds: string[]): string {
  return unitNodeIds
    .filter((id) => !st.doneNodes.includes(id))
    .map((id) => getNodeById(id)?.node.title ?? id)
    .join(', ');
}

export const AssignmentResultsModal: React.FC<{
  token: string;
  assignment: AssignmentInfo;
  onClose: () => void;
}> = ({ token, assignment, onClose }) => {
  const [data, setData] = useState<AssignmentResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [codeView, setCodeView] = useState<{ studentName: string; itemId: string; code: string; result: ServerItemResult } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    setError(null);
    apiClient
      .teacherAssignmentResults(token, assignment.id)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được kết quả bài giao.');
      });
    return () => {
      cancelled = true;
    };
  }, [token, assignment.id, reload]);

  // Tên bài chỉ để dễ đọc: tải không được thì vẫn hiện mã bài
  useEffect(() => {
    let cancelled = false;
    const teacherIds = assignment.itemIds.filter((id) => id.startsWith('tb_'));
    void Promise.allSettled([
      loadSystemItemsByIds(assignment.itemIds),
      teacherIds.length > 0 ? apiClient.bankItemsByIds(teacherIds, token) : Promise.resolve({ items: [] }),
    ]).then(([system, own]) => {
      if (cancelled) return;
      const next: Record<string, string> = {};
      if (system.status === 'fulfilled') for (const it of system.value.values()) next[it.id] = itemTitle(it.exercise);
      if (own.status === 'fulfilled') for (const it of own.value.items) next[it.id] = itemTitle(it.exercise);
      setTitles(next);
    });
    return () => {
      cancelled = true;
    };
  }, [token, assignment.itemIds]);

  const target: AssignmentTarget = data ?? assignment;
  const rows = useMemo(
    () => (data?.students ?? []).map((st) => ({ st, status: statusOf(st, data!, assignment.dueAt) })),
    [data, assignment.dueAt],
  );
  const units = target.unitIds.map((id) => ({
    id,
    nodeIds: assignmentNodeIds({ unitIds: [id], itemIds: [], requireBoss: target.requireBoss }),
  }));
  const count = (tone: keyof typeof TONE) => rows.filter((r) => r.status.tone === tone).length;
  const finished = count('done') + count('late');

  const inspectCode = async (st: StudentRow, itemId: string) => {
    setError(null);
    try {
      const res = await apiClient.teacherAssignmentCode(token, assignment.id, st.id, itemId);
      setCodeView({ studentName: st.displayName, itemId, code: res.code, result: res.result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa có bài nộp code.');
    }
  };

  const exportCsv = () => {
    const header = [
      'STT',
      'Họ và tên',
      'Tên đăng nhập',
      'Trạng thái',
      'Ngày xong',
      ...units.map((u) => `${unitLabel(u.id)} (chặng đã xong trên ${u.nodeIds.length})`),
      ...target.itemIds.map((id) => csvText(titles[id] ?? id)),
    ];
    const body = rows.map(({ st, status }, idx) => [
      idx + 1,
      csvText(st.displayName),
      csvText(st.username),
      status.tone === 'late' ? 'Xong muộn' : status.tone === 'doing' ? 'Đang làm' : status.text,
      st.doneAt ? toDateStr(new Date(st.doneAt)) : '',
      ...units.map((u) => u.nodeIds.filter((id) => st.doneNodes.includes(id)).length),
      ...target.itemIds.map((id) => (st.results[id] ? (st.results[id].passed ? 'Đạt' : 'Chưa đạt') : 'Chưa làm')),
    ]);
    downloadCsv(`ket-qua-${assignment.id}.csv`, [header, ...body]);
  };

  return (
    <Dialog label={`Kết quả bài giao ${assignment.title}`} onClose={onClose} className="max-w-5xl p-5 space-y-4">
      <DialogHeader
        title={assignment.title}
        note={[
          describeAssignment(target),
          assignment.dueAt
            ? `Hạn ${formatDueDate(assignment.dueAt)}${isPastDue(assignment.dueAt, toDateStr(new Date())) ? ' (đã qua)' : ''}`
            : '',
        ]
          .filter(Boolean)
          .join(' • ')}
        onClose={onClose}
      />

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200"
        >
          <span>{error}</span>
          {!data && (
            <button type="button" onClick={() => setReload((n) => n + 1)} className="underline cursor-pointer">
              Thử lại
            </button>
          )}
        </div>
      )}

      {!data ? (
        !error && <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Đang tải bảng kết quả lớp…</p>
      ) : rows.length === 0 ? (
        <p className="text-xs font-bold text-slate-600 dark:text-slate-400">Lớp chưa có học sinh nào.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <p className="text-sm font-black">
              {finished}/{rows.length} học sinh đã xong
              <span className="font-bold text-slate-600 dark:text-slate-400">
                {count('late') > 0 && ` (${count('late')} xong muộn)`}
                {count('doing') > 0 && ` • ${count('doing')} đang làm`}
                {count('todo') > 0 && ` • ${count('todo')} chưa làm`}
              </span>
            </p>
            <DuoButton type="button" variant="outline" size="sm" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Tải CSV
            </DuoButton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 align-bottom">
                  <th className="py-2 pr-3 font-black">Học sinh</th>
                  <th className="py-2 px-2 font-black">Trạng thái</th>
                  {units.map((u) => (
                    <th key={u.id} className="py-2 px-2 font-black whitespace-nowrap">
                      {unitLabel(u.id)}
                    </th>
                  ))}
                  {target.itemIds.map((id) => (
                    <th key={id} className="py-2 px-2 font-black min-w-28 max-w-44" title={titles[id]}>
                      <span className="line-clamp-2">{titles[id] ?? id}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map(({ st, status }) => (
                  <tr key={st.id}>
                    <td className="py-2.5 pr-3 font-black">
                      {st.displayName}
                      <div className="font-mono font-semibold text-slate-500 dark:text-slate-400">@{st.username}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <span className={`${PILL} ${TONE[status.tone]}`}>{status.text}</span>
                    </td>
                    {units.map((u) => {
                      const missing = missingNodes(st, u.nodeIds);
                      const done = u.nodeIds.filter((id) => st.doneNodes.includes(id)).length;
                      return (
                        <td
                          key={u.id}
                          title={missing ? `Còn thiếu: ${missing}` : 'Đã xong hết'}
                          className={`py-2.5 px-2 font-black ${missing ? '' : 'text-emerald-700 dark:text-emerald-300'}`}
                        >
                          {done}/{u.nodeIds.length}
                        </td>
                      );
                    })}
                    {target.itemIds.map((id) => {
                      const r = st.results[id];
                      return (
                        <td key={id} className="py-2.5 px-2">
                          {r ? (
                            <button
                              type="button"
                              onClick={() => void inspectCode(st, id)}
                              aria-label={`Xem bài ${titles[id] ?? id} của ${st.displayName}`}
                              className={`${PILL} ${TONE[r.passed ? 'done' : 'late']} cursor-pointer`}
                            >
                              <Code2 className="h-3 w-3" />
                              {r.passed ? `Đạt (${r.attempts} lần)` : `${r.passedTests}/${r.totalTests}`}
                            </button>
                          ) : (
                            <span className="font-bold text-slate-500 dark:text-slate-400" aria-label="Chưa làm">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {codeView && (
        <Dialog
          label={`Bài làm của ${codeView.studentName}`}
          onClose={() => setCodeView(null)}
          className="max-w-2xl p-5 space-y-3"
        >
          <DialogHeader
            title={titles[codeView.itemId] ?? codeView.itemId}
            note={`${codeView.studentName} • ${codeView.result.passed ? 'Đạt' : 'Chưa đạt'} (${codeView.result.passedTests}/${codeView.result.totalTests} test, ${codeView.result.attempts} lần làm)`}
            onClose={() => setCodeView(null)}
          />
          {codeView.code ? (
            <MacCodeWindow filename={`${codeView.itemId}.py`} code={codeView.code} />
          ) : (
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Bài này là câu hỏi nhanh nên chỉ lưu kết quả đạt hay chưa.
            </p>
          )}
        </Dialog>
      )}
    </Dialog>
  );
};
