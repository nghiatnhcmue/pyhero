import React, { useCallback, useEffect, useState } from 'react';
import { CheckCheck, RefreshCw } from 'lucide-react';
import { apiClient } from '../../lib/apiClient.ts';
import { useAskedExercises } from '../../lib/bank/useAskedExercises.ts';
import type { ClassQuestion, Question } from '../../lib/questions.ts';
import type { Exercise } from '../../types/curriculum.ts';
import { StudentAvatarMedallion } from '../icons/HeroAvatars.tsx';
import { QuestionReview } from '../lesson/QuestionReview.tsx';
import { MessageForm } from '../questions/MessageForm.tsx';
import { QuestionStatusChip, QuestionThread } from '../questions/QuestionThread.tsx';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { FoldedList } from '../ui/FoldedList.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';

/** Đang mở thẻ này thì cứ chừng này lại hỏi máy chủ một lần, để câu hỏi mới tự hiện ra */
const REFRESH_MS = 30_000;

const FOLD = 'rounded-2xl border-2 border-slate-200 dark:border-slate-700 px-3.5 py-3';
const FOLD_TITLE = 'cursor-pointer text-sm font-black';

/** Đề bài và lời giải của bài học sinh đang hỏi */
const ItemSheet: React.FC<{ exercise: Exercise }> = ({ exercise }) => (
  <details className={FOLD}>
    <summary className={FOLD_TITLE}>Xem đề bài và lời giải</summary>
    <div className="mt-3 space-y-3 text-sm font-semibold">
      <p className="whitespace-pre-line leading-relaxed">{exercise.prompt}</p>
      {exercise.type === 'code_boss' ? (
        <>
          {exercise.requirements.length > 0 && (
            <ul className="list-disc space-y-1 pl-5">
              {exercise.requirements.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <MacCodeWindow filename="loi_giai.py" code={exercise.solutionCode} />
          <p>{exercise.explanationVi}</p>
        </>
      ) : (
        <QuestionReview exercise={exercise} />
      )}
    </div>
  </details>
);

interface QuestionsTabProps {
  token: string;
  classId: string;
  notify: (text: string, ok?: boolean) => void;
  notifyError: (err: unknown, fallback: string) => void;
  /** Số câu đang chờ vừa đổi */
  onWaitingChange: (waiting: number) => void;
}

/** Câu hỏi của học sinh trong lớp: câu đang chờ mở sẵn, trả lời ngay tại chỗ */
export const QuestionsTab: React.FC<QuestionsTabProps> = ({ token, classId, notify, notifyError, onWaitingChange }) => {
  const [questions, setQuestions] = useState<ClassQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);
  const exercises = useAskedExercises(questions?.flatMap((q) => q.itemId ?? []) ?? [], token);

  const load = useCallback(async () => {
    try {
      const res = await apiClient.teacherQuestions(token, classId);
      setQuestions(res.questions);
      setFailed(false);
    } catch (err) {
      setFailed(true);
      throw err;
    }
  }, [token, classId]);

  useEffect(() => {
    load().catch((err) => notifyError(err, 'Không tải được câu hỏi của lớp.'));
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load().catch(() => {});
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load, notifyError]);

  const waiting = questions?.filter((q) => q.status === 'waiting') ?? [];
  const rest = questions?.filter((q) => q.status !== 'waiting') ?? [];
  const waitingCount = questions === null ? null : waiting.length;
  useEffect(() => {
    if (waitingCount !== null) onWaitingChange(waitingCount);
  }, [waitingCount, onWaitingChange]);

  const replace = (next: Question) =>
    setQuestions((list) => list?.map((q) => (q.id === next.id ? { ...q, ...next } : q)) ?? null);

  if (questions === null) {
    return (
      <p className="py-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
        {failed ? 'Chưa tải được câu hỏi của lớp.' : 'Đang tải câu hỏi…'}
        {failed && (
          <button
            type="button"
            onClick={() => load().catch((err) => notifyError(err, 'Không tải được câu hỏi của lớp.'))}
            className={`ml-2 ${STEP_LINK}`}
          >
            Thử lại
          </button>
        )}
      </p>
    );
  }

  const content = (q: ClassQuestion) => {
    const exercise = q.itemId ? exercises.get(q.itemId) : undefined;
    return (
      <>
        {exercise && <ItemSheet exercise={exercise} />}
        <QuestionThread question={q} names={{ student: q.student.displayName, teacher: 'Thầy cô' }} />
        <MessageForm
          label={q.status === 'waiting' ? `Trả lời ${q.student.displayName}` : 'Viết thêm'}
          placeholder="Gợi ý để em tự tìm ra chỗ sai sẽ giúp em nhớ lâu hơn là đưa luôn đáp án."
          sendLabel="Gửi trả lời"
          code={q.code}
          onSend={async (text) => {
            const { question } = await apiClient.teacherAnswer(token, q.id, text);
            replace(question);
            notify(`Đã gửi trả lời cho ${q.student.displayName}`);
          }}
          extra={
            q.status === 'waiting' && (
              <DuoButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  apiClient.teacherCloseQuestion(token, q.id).then(
                    ({ question }) => replace(question),
                    (err) => notifyError(err, 'Chưa đóng được câu hỏi.'),
                  )
                }
              >
                <CheckCheck className="h-4 w-4" /> Đã trả lời trên lớp
              </DuoButton>
            )
          }
        />
      </>
    );
  };

  const heading = (q: ClassQuestion) => (
    <>
      <StudentAvatarMedallion avatar={q.student.avatar} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-black">{q.student.displayName}</span>
        <span className="block break-words text-xs font-semibold text-slate-600 dark:text-slate-300">{q.topic}</span>
      </span>
      <QuestionStatusChip question={q} />
    </>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-black">
          {waiting.length > 0 ? `${waiting.length} câu đang chờ trả lời` : 'Không còn câu nào đang chờ'}
        </h3>
        <DuoButton
          variant="outline"
          size="sm"
          onClick={() => load().catch((err) => notifyError(err, 'Không tải được câu hỏi của lớp.'))}
        >
          <RefreshCw className="h-4 w-4" /> Tải lại
        </DuoButton>
      </div>
      {questions.length === 0 && (
        <p className="text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
          Học sinh bấm "Hỏi thầy cô" trong bài đang làm hoặc ở trang Lớp học thì câu hỏi hiện ở đây, kèm code em đó đang viết.
        </p>
      )}
      {waiting.map((q) => (
        <article key={q.id} className="rounded-3xl border-2 border-amber-300 dark:border-amber-800 p-4 sm:p-5 space-y-3.5">
          <header className="flex items-center gap-3">{heading(q)}</header>
          {content(q)}
        </article>
      ))}
      {rest.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-base font-black">Đã trả lời</h3>
          <FoldedList
            open={10}
            more={(n) => `Xem ${n} câu cũ hơn`}
            items={rest.map((q) => (
              <details key={q.id} className={FOLD}>
                <summary className="flex cursor-pointer items-center gap-3">{heading(q)}</summary>
                <div className="mt-3.5 space-y-3.5">{content(q)}</div>
              </details>
            ))}
          />
        </section>
      )}
    </div>
  );
};
