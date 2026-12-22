import React, { useEffect } from 'react';
import { CheckCircle2, TriangleAlert, X } from 'lucide-react';

export interface ToastMessage {
  text: string;
  ok: boolean;
}

const SUCCESS_VISIBLE_MS = 8000;

/** Nằm trên cả hộp thoại và luôn trong khung nhìn. Báo lỗi ở lại tới khi người dùng đóng hoặc có thông báo mới. */
export const Toast: React.FC<{ message: ToastMessage | null; onClose: () => void }> = ({ message, onClose }) => {
  useEffect(() => {
    if (!message?.ok) return;
    const timer = window.setTimeout(onClose, SUCCESS_VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;
  const Icon = message.ok ? CheckCircle2 : TriangleAlert;
  return (
    <div className="fixed inset-x-0 top-3 z-[60] flex justify-center px-3 pointer-events-none">
      <div
        role={message.ok ? 'status' : 'alert'}
        className={`pointer-events-auto flex max-w-lg items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-sm font-bold shadow-xl animate-pop ${
          message.ok
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
            : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200'
        }`}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <span className="min-w-0 break-words">{message.text}</span>
        <button type="button" onClick={onClose} aria-label="Đóng thông báo" className="shrink-0 cursor-pointer">
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
