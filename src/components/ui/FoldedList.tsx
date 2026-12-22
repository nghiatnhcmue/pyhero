import React from 'react';

interface FoldedListProps {
  items: React.ReactNode[];
  /** Số mục luôn hiện */
  open: number;
  /** Chữ trên dòng bấm để xem phần còn lại, nhận số mục đang ẩn */
  more: (hidden: number) => string;
}

/** Danh sách dài chỉ hiện vài mục đầu, phần còn lại bấm mới mở */
export const FoldedList: React.FC<FoldedListProps> = ({ items, open, more }) => (
  <div className="space-y-2">
    {items.slice(0, open)}
    {items.length > open && (
      <details>
        <summary className="cursor-pointer py-1 text-xs font-black text-slate-600 dark:text-slate-300">
          {more(items.length - open)}
        </summary>
        <div className="mt-2 space-y-2">{items.slice(open)}</div>
      </details>
    )}
  </div>
);
