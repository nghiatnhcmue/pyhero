// Xem lại một lượt thi Đội tuyển: điểm từng bài, từng test, gợi ý và lời giải mẫu (chỉ mở sau giờ thi).
import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Lightbulb, RotateCcw } from 'lucide-react';
import type { ContestSet } from '../../data/contest/types.ts';
import { standingsOf, type ExamAttempt } from '../../lib/contest/examStore.ts';
import { examTotals, icpcProblemResult, problemOiScore } from '../../lib/contest/scoring.ts';
import { formatDateTime } from '../../lib/dates.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import { DuoButton } from '../ui/DuoButton.tsx';
import { FoldedList } from '../ui/FoldedList.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import { buildProblemViews, formatPoints, IoBlock, problemTitle, VERDICT_LABEL, VerdictChip, VerdictLegend } from './contestUi.tsx';

export interface ExamReviewProps {
  set: ContestSet;
  items: Map<string, CodeBossExercise>;
  attempt: ExamAttempt;
  /** Không có thì ẩn nút thi lại (đề giáo viên giao chỉ làm một lần) */
  onRetry?: () => void;
  onBack: () => void;
}

const PANEL = 'rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] shadow-[0_4px_0_#E2E8F0] dark:shadow-[0_4px_0_#090F1A]';

export const ExamReview: React.FC<ExamReviewProps> = ({ set, items, attempt, onRetry, onBack }) => {
  const views = useMemo(() => buildProblemViews(set, items), [set, items]);
  const standings = standingsOf(set, attempt);
  const totals = examTotals(set.scoring, standings);
  const firstGraded = Math.max(0, views.findIndex((v) => v.item));
  const [current, setCurrent] = useState(firstGraded);
  const [showSolution, setShowSolution] = useState(false);

  const usedMin = Math.round(((attempt.endedAt ?? attempt.startedAt) - attempt.startedAt) / 60_000);
  const view = views[current];
  // Đọc thẳng từ lượt thi: chỉ ở đây lần nộp cuối còn giữ chi tiết từng test
  const problem = attempt.problems[String(current)];
  const subs = problem?.submissions ?? [];
  const last = subs[subs.length - 1];
  const code = problem?.code ?? '';
  // Lượt thi cũ có thể được chấm bằng bộ test khác bộ hiện tại, khi đó dữ liệu và gợi ý theo số thứ tự sẽ sai chỗ
  const sameTests = last?.results?.length === view?.item?.testCases.length;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-5 sm:p-6 shadow-[0_6px_0_#4338CA]">
        <div className="text-xs font-black uppercase tracking-wider">Kết quả bài thi</div>
        <h1 className="text-2xl font-black mt-0.5">{set.title}</h1>
        <p className="text-sm font-bold mt-0.5">
          Bắt đầu {formatDateTime(attempt.startedAt)} • làm {usedMin}/{attempt.durationMin} phút
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <div className="rounded-2xl bg-white/15 px-4 py-2">
            <div className="text-2xs font-black uppercase">{set.scoring === 'oi' ? 'Tổng điểm' : 'Số bài đạt'}</div>
            <div className="text-2xl font-black tabular-nums">
              {set.scoring === 'oi' ? `${formatPoints(totals.score)}/${formatPoints(totals.maxScore)}` : `${totals.solvedCount}/${totals.gradedCount}`}
            </div>
          </div>
          {set.scoring === 'icpc' && (
            <div className="rounded-2xl bg-white/15 px-4 py-2">
              <div className="text-2xs font-black uppercase">Thời gian phạt</div>
              <div className="text-2xl font-black tabular-nums">{totals.penaltyMin} phút</div>
            </div>
          )}
          <div className="rounded-2xl bg-white/15 px-4 py-2">
            <div className="text-2xs font-black uppercase">Bài đúng hết test</div>
            <div className="text-2xl font-black tabular-nums">
              {totals.solvedCount}/{totals.gradedCount}
            </div>
          </div>
          {Boolean(attempt.xp) && (
            <div className="rounded-2xl bg-white/15 px-4 py-2">
              <div className="text-2xs font-black uppercase">XP nhận được</div>
              <div className="text-2xl font-black tabular-nums">+{attempt.xp}</div>
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {onRetry && (
            <DuoButton variant="amber" size="md" onClick={onRetry}>
              <RotateCcw className="h-4 w-4" /> Thi lại bộ này
            </DuoButton>
          )}
          <DuoButton variant="outline" size="md" onClick={onBack}>
            Về danh sách
          </DuoButton>
        </div>
      </div>

      <div className={`${PANEL} p-4 overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-2xs uppercase text-slate-500 dark:text-slate-400">
              <th className="py-1.5 pr-3">Bài</th>
              <th className="py-1.5 pr-3">Số lần nộp</th>
              <th className="py-1.5 pr-3">Lần cuối</th>
              <th className="py-1.5">{set.scoring === 'oi' ? 'Điểm' : 'Kết quả'}</th>
            </tr>
          </thead>
          <tbody>
            {views.map((v) => {
              const s = standings[v.index];
              const l = s.submissions[s.submissions.length - 1];
              const r = icpcProblemResult(s);
              return (
                <tr
                  key={v.index}
                  onClick={() => {
                    setCurrent(v.index);
                    setShowSolution(false);
                  }}
                  className={`border-t border-slate-100 dark:border-slate-800 cursor-pointer ${v.index === current ? 'bg-violet-50 dark:bg-violet-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}
                >
                  <td className="py-2 pr-3 font-bold">{problemTitle(v.ref)}</td>
                  <td className="py-2 pr-3 tabular-nums">{v.item ? s.submissions.length : '—'}</td>
                  <td className="py-2 pr-3 tabular-nums">{l ? `phút ${l.atMin}, ${l.passed}/${l.total} test` : v.item ? 'chưa nộp' : 'chưa có test'}</td>
                  <td className="py-2 font-black tabular-nums">
                    {!v.item
                      ? '—'
                      : set.scoring === 'oi'
                        ? `${formatPoints(problemOiScore(s))}/${formatPoints(v.ref.points)}`
                        : r.solved
                          ? `Đạt phút ${r.solvedAtMin}${r.wrong ? `, ${r.wrong} lần sai` : ''}`
                          : 'Chưa đạt'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {view && (
        <div className={`${PANEL} p-4 sm:p-5 space-y-4`}>
          <h2 className="text-lg font-black">{problemTitle(view.ref)}</h2>

          {!view.item && <p className="text-sm font-bold text-slate-500 dark:text-slate-400">PyHero chưa có bộ test cho bài này nên bài không được chấm.</p>}

          {view.item && last?.results && (
            <div className="space-y-2">
              <div className="text-sm font-black">Lần nộp cuối{last.auto && ' (tự nộp khi kết thúc)'}: từng test</div>
              <div className="flex flex-wrap gap-1.5">
                {last.verdicts.map((v, k) => (
                  <VerdictChip key={k} verdict={v} n={k + 1} />
                ))}
              </div>
              <VerdictLegend />
              <FoldedList
                open={3}
                more={(n) => `Xem thêm ${n} test chưa đạt`}
                items={(sameTests ? view.item.testCases : []).flatMap((tc, k) => {
                  const res = last.results![k];
                  if (res.verdict === 'AC' || res.verdict === 'SKIP') return [];
                  return [
                    <div key={tc.id} className="rounded-2xl border-2 border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 p-3 space-y-2 text-xs">
                      <div className="font-black text-sm">
                        Test {k + 1}: {VERDICT_LABEL[res.verdict]}
                        {tc.isLarge && ' • dữ liệu lớn'}
                        {tc.isHidden && !tc.isLarge && ' • test ẩn'}
                      </div>
                      {res.error && <div className="font-semibold">{res.error}</div>}
                      {res.verdict === 'TLE' && tc.isLarge && (
                        <div className="font-semibold">Chương trình đúng hướng nhưng chưa đủ nhanh với dữ liệu lớn: thử thuật toán có độ phức tạp thấp hơn.</div>
                      )}
                      {tc.isHidden || tc.isLarge ? (
                        tc.hintVi && (
                          <div className="font-semibold flex items-start gap-1.5">
                            <Lightbulb className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-500" /> {tc.hintVi}
                          </div>
                        )
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                          <IoBlock title="Dữ liệu vào" text={tc.stdin ?? ''} />
                          <IoBlock title="Kết quả đúng" text={tc.expectedStdout ?? ''} />
                          <IoBlock title="Bạn in ra" text={res.actual ?? ''} />
                        </div>
                      )}
                    </div>,
                  ];
                })}
              />
            </div>
          )}

          {view.item && code.trim() && (
            <div className="space-y-1.5">
              <div className="text-sm font-black">Bài làm lúc kết thúc</div>
              {problem?.dropped && (
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Code này đã sửa sau lần nộp cuối, chấm được {problem.dropped.passed}/{problem.dropped.total} test. Không cao hơn lần nộp cuối nên điểm giữ nguyên.
                </p>
              )}
              {problem?.dirty && last && (
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Code này đã sửa sau lần nộp cuối và chưa được chấm.</p>
              )}
              <MacCodeWindow filename={view.fileName} code={code} />
              {problem?.passedCode && problem.passedCode.trim() !== code.trim() && (
                <>
                  <div className="text-sm font-black pt-2">Bản đã đạt hết test</div>
                  <MacCodeWindow filename={view.fileName} code={problem.passedCode} />
                </>
              )}
            </div>
          )}

          {view.item && (
            <div className="space-y-2">
              <div className="text-sm font-black flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-amber-500" /> Gợi ý
              </div>
              <ol className="list-decimal pl-5 space-y-1 text-sm font-semibold">
                {view.item.hints.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
              <DuoButton variant="outline" size="sm" onClick={() => setShowSolution((v) => !v)}>
                {showSolution ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {showSolution ? 'Ẩn lời giải mẫu' : 'Xem lời giải mẫu'}
              </DuoButton>
              {showSolution && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{view.item.explanationVi}</p>
                  <MacCodeWindow filename={`${view.fileName.replace(/\.py$/, '')}_mau.py`} code={view.item.solutionCode} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
