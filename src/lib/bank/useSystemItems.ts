import { useEffect, useState } from 'react';
import { loadSystemItemsByIds, type ResolvedBankItem } from '../../data/bank/loader.ts';
import { retryOrReload } from '../chunks.ts';

const NONE: ReadonlyMap<string, ResolvedBankItem> = new Map();

/** Nội dung của các câu có sẵn theo mã. Câu trong Kho nằm ở tệp riêng của từng Unit nên tới sau. */
export function useSystemItems(ids: readonly string[]) {
  const key = ids.join(',');
  const [loaded, setLoaded] = useState<{ key: string; items: ReadonlyMap<string, ResolvedBankItem> }>({ key: '', items: NONE });
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    loadSystemItemsByIds(key ? key.split(',') : []).then(
      (items) => {
        if (alive) setLoaded({ key, items });
      },
      () => {
        if (alive) setFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [key, attempt]);
  return {
    items: loaded.items,
    ready: loaded.key === key,
    failed,
    retry: () => retryOrReload(() => setAttempt((n) => n + 1)),
  };
}
