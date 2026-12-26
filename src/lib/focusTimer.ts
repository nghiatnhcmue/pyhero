import { useSyncExternalStore } from 'react';
import type { FocusState } from './engine/focus.ts';

let current: FocusState = { phase: 'off' };
const listeners = new Set<() => void>();

/** Đồng hồ đang chạy, nằm ngoài trạng thái chung để mỗi giây không phải vẽ lại cả trang */
export const focusTimer = {
  get: (): FocusState => current,
  set(next: FocusState): void {
    current = next;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export const useFocusTimer = (): FocusState => useSyncExternalStore(focusTimer.subscribe, focusTimer.get);

/** Chỉ báo khi chuyển giai đoạn, không báo theo từng giây */
export const useFocusPhase = (): FocusState['phase'] => useSyncExternalStore(focusTimer.subscribe, () => current.phase);

/** Đồng hồ đang đếm trên thanh đầu trang: điện thoại phải cất bớt nút khác mới đủ chỗ */
export const useClockShown = (): boolean => {
  const phase = useFocusPhase();
  return phase === 'focus' || phase === 'rest';
};
