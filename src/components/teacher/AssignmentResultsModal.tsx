import React, { useEffect, useState } from 'react';
import { Code2, X } from 'lucide-react';
import { loadSystemItemsByIds, type ResolvedBankItem } from '../../data/bank/loader.ts';
import { apiClient, type AssignmentInfo } from '../../lib/apiClient.ts';
import type { ServerItemResult } from '../../lib/engine/learningState.ts';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

export const AssignmentResultsModal: React.FC<{
  token: string;
  assignment: AssignmentInfo;
  onClose: () => void;
}> = ({ token, assignment, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemIds, setItemIds] = useState<string[]>(assignment.itemIds);
  const [systemItems, setSystemItems] = useState<Map<string, ResolvedBankItem>>(() => new Map());
  const [students, setStudents] = useState<
    Array<{ id: string; displayName: string; username: string; results: Record<string, ServerItemResult> }>
  >([]);
  const [codeView, setCodeView] = useState<{
    studentName: string;
    itemId: string;
    code: string;
    result: ServerItemResult;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void apiClient
      .teacherAssignmentResults(token, assignment.id)
      .then(async (res) => {
        if (cancelled) return;
        setItemIds(res.itemIds);
        setStudents(res.students);
        const sysMap = await loadSystemItemsByIds(res.itemIds);
        if (!cancelled) setSystemItems(sysMap);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Không tải được kết quả bài giao.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, assignment.id]);

  const inspectCode = async (studentId: string, studentName: string, itemId: string) => {
    try {
      const res = await apiClient.teacherAssignmentCode(token, assignment.id, studentId, itemId);
      setCodeView({ studentName, itemId, code: res.code, result: res.result });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chưa có bài nộp code.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#131F2E] border-2 border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-pop">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-black">{assignment.title}</h3>
            <p className="text-xs font-semibold text-slate-500">
              {itemIds.length} bài tập • Bấm vào ô kết quả để xem code học sinh
            </p>
          </div>
          <button type="button" onClick={onClose} className="cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-xs font-bold text-slate-500">Đang tải bảng kết quả lớp...</div>
          ) : students.length === 0 ? (
            <div className="text-xs font-bold text-slate-500">Lớp chưa có học sinh nào.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-100 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3 font-black">Học sinh</th>
                    {itemIds.map((id) => {
                      const sys = systemItems.get(id);
                      const shortLabel = sys?.exercise.type === 'code_boss' ? sys.exercise.title : id;
                      return (
                        <th key={id} className="py-2 px-2 font-black whitespace-nowrap" title={shortLabel}>
                          {id}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {students.map((st) => (
                    <tr key={st.id}>
                      <td className="py-2.5 pr-3 font-black whitespace-nowrap">
                        {st.displayName} <span className="font-mono text-slate-400">@{st.username}</span>
                      </td>
                      {itemIds.map((id) => {
                        const r = st.results[id];
                        if (!r) {
                          return (
                            <td key={id} className="py-2.5 px-2 text-slate-400 font-bold">
                              —
                            </td>
                          );
                        }
                        return (
                          <td key={id} className="py-2.5 px-2">
                            <button
                              type="button"
                              onClick={() => void inspectCode(st.id, st.displayName, id)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-black cursor-pointer ${
                                r.passed
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              }`}
                            >
                              <Code2 className="h-3 w-3" />
                              {r.passed ? `Đạt (${r.attempts}l)` : `${r.passedTests}/${r.totalTests}`}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {codeView && (
            <div className="rounded-2xl border-2 border-sky-200 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-black">
                <span>
                  Bài <code className="font-mono">{codeView.itemId}</code> — {codeView.studentName} (
                  {codeView.result.passedTests}/{codeView.result.totalTests} test)
                </span>
                <button
                  type="button"
                  onClick={() => setCodeView(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Đóng code
                </button>
              </div>
              {codeView.code ? (
                <MacCodeWindow filename={`${codeView.itemId}.py`} code={codeView.code} />
              ) : (
                <div className="text-xs font-semibold text-slate-500">
                  Bài này là câu hỏi nhanh nên chỉ lưu trạng thái {codeView.result.passed ? 'Đạt' : 'Chưa đạt'}.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
