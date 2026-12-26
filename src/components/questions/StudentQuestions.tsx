import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, MessageCircleQuestion, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../lib/apiClient.ts';
import { formatDateTime } from '../../lib/dates.ts';
import { parseStepId } from '../../lib/practice/projects.ts';
import type { Question } from '../../lib/questions.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { PANEL } from '../games/GameFrame.tsx';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { ConfirmDialog, Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { FoldedList } from '../ui/FoldedList.tsx';
import { AskDialog } from './AskTeacher.tsx';
import { MessageForm } from './MessageForm.tsx';
import { QuestionStatusChip, QuestionThread } from './QuestionThread.tsx';

/** Trang mở lại bài đang hỏi. Bước của dự án nằm trong trang dự án, các bài khác mở bằng mã bài. */
function itemLink(question: Question): string | null {
  if (!question.itemId) return null;
  const step = parseStepId(question.itemId);
  return step
    ? `/practice/project?id=${step.projectId}`
    : `/play?items=${encodeURIComponent(question.itemId)}&back=/classroom&title=${encodeURIComponent('Làm lại bài đã hỏi')}`;
}

const QuestionDialog: React.FC<{
  token: string;
  question: Question;
  onChange: (question: Question) => void;
  onDelete: () => void;
  onClose: () => void;
}> = ({ token, question, onChange, onDelete, onClose }) => {
  const navigate = useNavigate();
  const { updateClassroom } = useAppStore();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const link = itemLink(question);

  const mark = useCallback(
    async (done: boolean) => {
      const res = await apiClient.studentMarkQuestion(token, question.id, done);
      updateClassroom({ newAnswers: res.newAnswers });
      onChange(res.question);
    },
    [token, question.id, updateClassroom, onChange],
  );

  // Mở ra là đã đọc. Chưa báo được cho máy chủ thì lần mở sau báo lại.
  const unread = !question.seen;
  useEffect(() => {
    if (unread) mark(false).catch(() => {});
  }, [unread, mark]);

  const fail = (err: unknown) => setError(err instanceof Error ? err.message : 'Chưa làm được, bạn thử lại nhé.');

  return (
    <Dialog label="Câu hỏi của bạn" placement="sheet" className="max-w-2xl p-5 sm:p-6 space-y-4" onClose={onClose}>
      <DialogHeader title={question.topic} onClose={onClose} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <QuestionStatusChip question={question} />
        {link && (
          <button type="button" onClick={() => navigate(link)} className={STEP_LINK}>
            Mở lại bài này
          </button>
        )}
        <button type="button" onClick={() => setAsking(true)} className={STEP_LINK}>
          <Trash2 className="h-4 w-4" /> Xóa câu hỏi
        </button>
      </div>
      <QuestionThread
        question={question}
        names={{ student: 'Bạn', teacher: 'Thầy cô' }}
        foldCode={question.messages.some((m) => m.from === 'teacher')}
      />
      {error && (
        <p role="alert" className="text-sm font-bold text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <MessageForm
        label={question.status === 'waiting' ? 'Viết thêm cho rõ' : 'Vẫn chưa hiểu? Hỏi tiếp nhé'}
        placeholder="Phần nào còn chưa rõ?"
        sendLabel="Gửi"
        onSend={async (text) => {
          const res = await apiClient.studentAskMore(token, question.id, text);
          updateClassroom({ newAnswers: res.newAnswers });
          onChange(res.question);
        }}
        extra={
          question.status !== 'done' && (
            <DuoButton type="button" variant="outline" size="sm" onClick={() => mark(true).then(onClose, fail)}>
              Mình hiểu rồi
            </DuoButton>
          )
        }
      />
      {asking && (
        <ConfirmDialog
          title="Xóa câu hỏi này?"
          confirmLabel="Xóa"
          onConfirm={async () => {
            setAsking(false);
            try {
              const res = await apiClient.studentDeleteQuestion(token, question.id);
              updateClassroom({ newAnswers: res.newAnswers });
              onDelete();
            } catch (err) {
              fail(err);
            }
          }}
          onClose={() => setAsking(false)}
        >
          Câu hỏi và các câu trả lời bên trong sẽ mất hẳn, thầy cô cũng không xem được nữa.
        </ConfirmDialog>
      )}
    </Dialog>
  );
};

/** Khung hỏi đáp trong trang Lớp học */
export const StudentQuestions: React.FC<{ token: string }> = ({ token }) => {
  const { state } = useAppStore();
  const newAnswers = state.studentSession?.newAnswers ?? 0;
  /** null là đang tải */
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // Có thêm câu trả lời mới thì tải lại danh sách
  const load = useCallback(() => {
    setFailed(false);
    apiClient.studentQuestions(token).then(
      (res) => setQuestions(res.questions),
      () => setFailed(true),
    );
  }, [token]);
  useEffect(load, [load, newAnswers]);

  const replace = useCallback(
    (next: Question) => setQuestions((list) => list?.map((q) => (q.id === next.id ? next : q)) ?? null),
    [],
  );
  const opened = questions?.find((q) => q.id === openId);

  return (
    <section id="questions" className={`scroll-mt-20 p-5 space-y-4 ${PANEL}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-black">
          <MessageCircleQuestion className="h-5 w-5 text-sky-500" /> Hỏi thầy cô
        </h2>
        <DuoButton variant="blue" size="sm" onClick={() => setAsking(true)}>
          Đặt câu hỏi
        </DuoButton>
      </div>
      {questions === null ? (
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          {failed ? 'Chưa tải được các câu hỏi của bạn.' : 'Đang tải câu hỏi…'}
          {failed && (
            <button type="button" onClick={load} className={`ml-2 ${STEP_LINK}`}>
              Thử lại
            </button>
          )}
        </p>
      ) : questions.length === 0 ? (
        <p className="text-sm font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
          Vướng ở bài nào thì bấm <strong>Hỏi thầy cô</strong> ngay trong bài đó, code bạn đang viết sẽ được gửi kèm.
        </p>
      ) : (
        <FoldedList
          open={5}
          more={(n) => `Xem ${n} câu hỏi cũ hơn`}
          items={questions.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => setOpenId(q.id)}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3 text-left cursor-pointer hover:border-sky-400"
            >
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-black break-words">{q.topic}</span>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{formatDateTime(q.updatedAt)}</span>
              </span>
              <QuestionStatusChip question={q} forStudent />
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />
            </button>
          ))}
        />
      )}
      {asking && (
        <AskDialog
          token={token}
          onSent={(question) => setQuestions((list) => [question, ...(list ?? [])])}
          onClose={() => setAsking(false)}
        />
      )}
      {opened && (
        <QuestionDialog
          key={opened.id}
          token={token}
          question={opened}
          onChange={replace}
          onDelete={() => {
            setOpenId(null);
            setQuestions((list) => list?.filter((q) => q.id !== opened.id) ?? null);
          }}
          onClose={() => setOpenId(null)}
        />
      )}
    </section>
  );
};
