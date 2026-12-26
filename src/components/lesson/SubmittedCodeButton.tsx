import React, { useState } from 'react';
import { History } from 'lucide-react';
import { ConfirmDialog } from '../ui/Dialog.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

interface SubmittedCodeButtonProps {
  load: () => Promise<string>;
  /** Khung code đang có phần tự viết, thay thì mất nên phải hỏi trước */
  wouldLose: boolean;
  disabled?: boolean;
  onLoaded: (code: string) => void;
}

/** Đưa code của lần nộp trước trở lại khung soạn */
export const SubmittedCodeButton: React.FC<SubmittedCodeButtonProps> = ({ load, wouldLose, disabled, onLoaded }) => {
  const [asking, setAsking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState('');

  const take = async () => {
    setAsking(false);
    setLoading(true);
    setProblem('');
    try {
      onLoaded(await load());
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Chưa lấy được code. Bạn thử lại nhé.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DuoButton
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || loading}
        onClick={() => (wouldLose ? setAsking(true) : void take())}
      >
        <History className="h-4 w-4" /> {loading ? 'Đang lấy...' : 'Lấy lại bài đã nộp'}
      </DuoButton>
      {problem && (
        <p role="alert" className="basis-full text-xs font-bold text-rose-700 dark:text-rose-300">
          {problem}
        </p>
      )}
      {asking && (
        <ConfirmDialog
          title="Lấy lại bài đã nộp?"
          confirmLabel="Thay code"
          onConfirm={() => void take()}
          onClose={() => setAsking(false)}
        >
          Code đang có trong khung sẽ bị thay bằng code của lần nộp trước.
        </ConfirmDialog>
      )}
    </>
  );
};
