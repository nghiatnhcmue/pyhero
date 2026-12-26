import React, { useState } from 'react';
import { MessageCircleQuestion } from 'lucide-react';
import { apiClient } from '../../lib/apiClient.ts';
import { questionTopic, type Question } from '../../lib/questions.ts';
import { SELF_STUDY_CODE } from '../../lib/roster.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { STEP_LINK } from '../trace/StepButton.tsx';
import { Check3DIcon } from '../icons/PyHeroIcons.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MessageForm } from './MessageForm.tsx';

/** Khóa phiên của học sinh đang ở trong lớp có thầy cô, null nếu tự học hoặc là giáo viên */
export function useAskToken(): string | null {
  const session = useAppStore().state.studentSession;
  return session && session.classroom.code !== SELF_STUDY_CODE ? session.token : null;
}

const CODE_STARTERS = ['Em chưa hiểu đề bài.', 'Em không biết code sai ở đâu.', 'Em không biết bắt đầu từ đâu.'];
const QUIZ_STARTERS = ['Em chưa hiểu đề bài.', 'Em chưa hiểu vì sao đáp án là như vậy.'];

interface AskDialogProps {
  token: string;
  /** Bài đang vướng. Bỏ trống là hỏi chung, học sinh tự gõ chủ đề. */
  item?: { id: string; title: string };
  code?: string;
  onSent?: (question: Question) => void;
  onClose: () => void;
}

export const AskDialog: React.FC<AskDialogProps> = ({ token, item, code = '', onSent, onClose }) => {
  const [topic, setTopic] = useState('');
  const [withCode, setWithCode] = useState(true);
  const [sent, setSent] = useState(false);
  const hasCode = Boolean(code.trim());

  const send = async (text: string) => {
    const { question } = await apiClient.studentAsk(token, {
      topic: questionTopic(item?.title ?? topic),
      itemId: item?.id,
      code: hasCode && withCode ? code : undefined,
      text,
    });
    onSent?.(question);
    setSent(true);
  };

  return (
    <Dialog label="Hỏi thầy cô" placement="sheet" closeOnEscape={sent} className="max-w-xl p-5 sm:p-6 space-y-4" onClose={onClose}>
      <DialogHeader
        title={sent ? 'Đã gửi câu hỏi' : 'Hỏi thầy cô'}
        note={sent ? undefined : 'Chỉ bạn và thầy cô của lớp đọc được.'}
        onClose={onClose}
      />
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            <Check3DIcon size={44} className="shrink-0" />
            <p className="text-sm font-semibold leading-relaxed">
              Khi thầy cô trả lời, mục <strong>Lớp học</strong> sẽ hiện số báo. Trong lúc chờ, bạn cứ làm tiếp bài khác nhé.
            </p>
          </div>
          <DuoButton data-autofocus variant="green" fullWidth onClick={onClose}>
            Học tiếp
          </DuoButton>
        </div>
      ) : (
        <>
          {item ? (
            <p className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-sm font-bold break-words">
              Về bài: {questionTopic(item.title)}
            </p>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-sm font-black">Hỏi về phần nào?</span>
              <input
                data-autofocus
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                placeholder="Ví dụ: vòng lặp while"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-sky-400"
              />
            </label>
          )}
          <MessageForm
            label="Bạn đang vướng ở đâu?"
            placeholder="Kể bạn đã thử cách nào và thấy gì. Kể càng rõ, thầy cô càng dễ chỉ đúng chỗ."
            sendLabel="Gửi câu hỏi"
            starters={item ? (code ? CODE_STARTERS : QUIZ_STARTERS) : []}
            autoFocus={Boolean(item)}
            onSend={send}
          >
            {hasCode && (
              <label className="flex items-center gap-2.5 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={withCode}
                  onChange={(e) => setWithCode(e.target.checked)}
                  className="h-5 w-5 accent-emerald-600"
                />
                Gửi kèm code đang viết
              </label>
            )}
          </MessageForm>
        </>
      )}
    </Dialog>
  );
};

/** Nút hỏi đặt ngay trong bài. Học sinh chưa vào lớp của thầy cô thì không hiện. */
export const AskTeacherButton: React.FC<{
  item: { id: string; title: string };
  code?: string;
  look?: 'link' | 'button';
}> = ({ item, code, look = 'link' }) => {
  const token = useAskToken();
  const [open, setOpen] = useState(false);
  if (!token) return null;
  return (
    <>
      {look === 'button' ? (
        <DuoButton type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <MessageCircleQuestion className="h-4 w-4" /> Hỏi thầy cô
        </DuoButton>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className={STEP_LINK}>
          <MessageCircleQuestion className="h-4 w-4" /> Hỏi thầy cô
        </button>
      )}
      {open && <AskDialog token={token} item={item} code={code} onClose={() => setOpen(false)} />}
    </>
  );
};
