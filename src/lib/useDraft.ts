import { useCallback, useRef, useState } from 'react';
import { useAppStore } from '../store/useAppStore.tsx';
import { loadDraft, saveDraft } from './drafts.ts';
import { useSaveOnLeave } from './useSaveOnLeave.ts';

const SAVE_DELAY_MS = 400;

/** Giữ code đang viết dở của một bài: ngừng gõ là lưu, ẩn hoặc rời trang cũng lưu. Mỗi bài phải có key riêng. */
export function useDraft(id: string) {
  const { accountId } = useAppStore();
  const [initial] = useState(() => loadDraft(accountId, id));
  const waiting = useRef<{ code: string | null; timer: number } | null>(null);
  const flush = useCallback(() => {
    if (!waiting.current) return;
    window.clearTimeout(waiting.current.timer);
    saveDraft(accountId, id, waiting.current.code);
    waiting.current = null;
  }, [accountId, id]);
  useSaveOnLeave(flush);
  /** null là bỏ bản nháp */
  const keep = useCallback(
    (code: string | null) => {
      window.clearTimeout(waiting.current?.timer);
      waiting.current = { code, timer: window.setTimeout(flush, SAVE_DELAY_MS) };
    },
    [flush],
  );
  return { initial, keep };
}
