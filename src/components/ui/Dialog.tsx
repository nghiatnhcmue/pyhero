import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { DuoButton } from './DuoButton.tsx';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Các hộp thoại đang mở, hộp mở sau nằm cuối: phím bấm chỉ tác động lên hộp trên cùng */
const openDialogs: HTMLElement[] = [];

const PLACEMENT = {
  center: {
    backdrop: 'items-center justify-center p-4',
    panel: 'max-h-[92vh] overflow-y-auto rounded-3xl border-2 animate-pop',
  },
  sheet: {
    backdrop: 'items-end sm:items-center justify-center sm:p-4',
    panel: 'max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border-2 animate-pop',
  },
  side: { backdrop: 'justify-end', panel: 'h-full border-l-2' },
  top: {
    backdrop: 'items-start justify-center p-3 sm:pt-[10vh]',
    panel: 'max-h-[85dvh] overflow-hidden rounded-3xl border-2 animate-pop',
  },
};

interface DialogProps {
  /** Tên hộp thoại cho trình đọc màn hình */
  label: string;
  onClose: () => void;
  /** Tắt ở hộp có nhiều nội dung đang gõ, để lỡ bấm Esc không mất bài */
  closeOnEscape?: boolean;
  tone?: 'default' | 'danger';
  /**
   * center: giữa màn hình. sheet: như center, riêng điện thoại nằm sát mép dưới.
   * side: ngăn kéo bên phải. top: sát mép trên, bàn phím điện thoại không che. Hai kiểu này bấm ra ngoài là đóng.
   */
  placement?: keyof typeof PLACEMENT;
  /** Chiều rộng và khoảng đệm của khung */
  className?: string;
  children: React.ReactNode;
}

/** Khung hộp thoại dùng chung: giữ con trỏ ở trong hộp, Esc để đóng, đóng xong trả con trỏ về nút đã mở nó. */
export const Dialog: React.FC<DialogProps> = ({
  label,
  onClose,
  closeOnEscape = true,
  tone = 'default',
  placement = 'center',
  className = 'max-w-md p-6 space-y-4',
  children,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [opener] = useState(() => document.activeElement);
  const latest = useRef({ onClose, closeOnEscape });
  latest.current = { onClose, closeOnEscape };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    openDialogs.push(panel);
    (panel.querySelector<HTMLElement>('[data-autofocus]') ?? panel).focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (openDialogs[openDialogs.length - 1] !== panel || e.isComposing) return;
      if (e.key === 'Escape' && latest.current.closeOnEscape) {
        e.preventDefault();
        latest.current.onClose();
      }
      if (e.key !== 'Tab') return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      const inside = panel.contains(document.activeElement) && document.activeElement !== panel;
      if (!first) e.preventDefault();
      else if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(openDialogs.indexOf(panel), 1);
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [opener]);

  // Gắn thẳng vào body để không bị khoảng cách, cuộn hay lớp chồng của nơi mở nó ảnh hưởng
  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex bg-slate-950/65 backdrop-blur-sm ${PLACEMENT[placement].backdrop}`}
      onClick={(e) => {
        if ((placement === 'side' || placement === 'top') && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`w-full overscroll-contain bg-white dark:bg-[#131F2E] text-slate-900 dark:text-slate-100 shadow-2xl outline-none ${
          PLACEMENT[placement].panel
        } ${tone === 'danger' ? 'border-rose-300 dark:border-rose-800' : 'border-slate-200 dark:border-slate-700'} ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};

export const DialogHeader: React.FC<{ title: React.ReactNode; note?: React.ReactNode; onClose: () => void }> = ({
  title,
  note,
  onClose,
}) => (
  <div className="flex items-start justify-between gap-3">
    <div className="min-w-0">
      <h2 className="text-lg font-black break-words">{title}</h2>
      {note && <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{note}</p>}
    </div>
    <button
      type="button"
      onClick={onClose}
      aria-label="Đóng"
      className="shrink-0 rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
    >
      <X className="h-5 w-5" />
    </button>
  </div>
);

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  busy?: boolean;
  /** Bắt gõ lại chuỗi này mới bấm được, dành cho việc xóa nhiều dữ liệu cùng lúc */
  typeToConfirm?: string;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

/** Hỏi lại trước việc không hoàn tác được. Con trỏ nằm ở nút Hủy để lỡ bấm Enter không xóa nhầm. */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  confirmLabel,
  busy = false,
  typeToConfirm,
  onConfirm,
  onClose,
  children,
}) => {
  const [typed, setTyped] = useState('');
  const ready = !typeToConfirm || typed.trim().toUpperCase() === typeToConfirm.toUpperCase();
  return (
    <Dialog label={title} onClose={onClose} tone="danger" className="max-w-sm p-6">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !busy) onConfirm();
        }}
      >
        <h2 className="text-lg font-black text-rose-600 dark:text-rose-400">{title}</h2>
        <div className="space-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{children}</div>
        {typeToConfirm && (
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
            Gõ <strong className="font-mono">{typeToConfirm}</strong> để xác nhận
            <input
              data-autofocus
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="mt-1 w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] px-3.5 py-2.5 font-mono text-sm font-bold uppercase"
            />
          </label>
        )}
        <div className="flex justify-end gap-2.5">
          <DuoButton type="button" variant="outline" size="sm" onClick={onClose} data-autofocus={typeToConfirm ? undefined : true}>
            Hủy
          </DuoButton>
          <DuoButton type="submit" variant="red" size="sm" disabled={busy || !ready}>
            {confirmLabel}
          </DuoButton>
        </div>
      </form>
    </Dialog>
  );
};
