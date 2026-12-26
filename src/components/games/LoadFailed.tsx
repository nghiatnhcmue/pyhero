import React from 'react';

/** Không lấy được câu hỏi vì mất mạng. Bấm lại nút bắt đầu là thử lại. */
export const LoadFailed: React.FC = () => (
  <p
    role="alert"
    className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm font-bold text-amber-900 dark:text-amber-200"
  >
    Chưa lấy được câu hỏi. Bạn kiểm tra mạng rồi bấm lại nhé.
  </p>
);
