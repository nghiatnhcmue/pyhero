import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Đường dẫn có #phần-nào thì cuộn tới phần đó, bấm lại đúng đường dẫn cũ cũng cuộn */
export function useScrollToHash(): void {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash, key]);
}
