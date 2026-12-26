import { useEffect, useRef } from 'react';
import { loadContestItems } from '../../data/contest/index.ts';
import type { ContestSet } from '../../data/contest/types.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { loadContestStore, saveContestStore, type ExamAttempt } from './examStore.ts';
import { itemAttemptsOf, setRunOf } from './progress.ts';

/**
 * Tính các lượt thi đã xong vào tiến độ học, mỗi lượt đúng một lần. Lượt thi làm từ trước khi có phần này cũng được tính.
 * Lúc phòng thi đang mở thì truyền danh sách rỗng: phòng thi giữ bản lịch sử riêng và sẽ ghi đè lên.
 */
export function useCountAttempts(
  owner: string,
  history: readonly ExamAttempt[],
  setOf: (a: ExamAttempt) => ContestSet | undefined,
  onCounted: () => void,
): void {
  const { state, recordItemAttempt, finishGame } = useAppStore();
  const latest = useRef({ state, setOf, onCounted });
  latest.current = { state, setOf, onCounted };
  const waiting = history.filter((a) => a.xp === undefined && setOf(a)).map((a) => a.id).join(' ');

  useEffect(() => {
    if (!waiting) return;
    const ids = new Set(waiting.split(' '));
    // Làm trước thì tính trước
    const attempts = loadContestStore(owner).history.filter((a) => ids.has(a.id)).reverse();
    const problemIds = attempts.flatMap((a) => latest.current.setOf(a)?.problems.flatMap((p) => p.itemId ?? []) ?? []);
    let cancelled = false;
    loadContestItems(problemIds)
      .then((items) => {
        if (cancelled) return;
        const { state: now, setOf: findSet, onCounted: done } = latest.current;
        const solved = new Set(Object.keys(now.itemResults).filter((id) => now.itemResults[id].passed));
        const earned = new Map<string, number>();
        for (const attempt of attempts) {
          const set = findSet(attempt);
          if (!set) continue;
          let xp = 0;
          for (const result of itemAttemptsOf(set, attempt, items)) {
            if (result.passed && !solved.has(result.itemId)) {
              solved.add(result.itemId);
              xp += result.xp;
            }
            recordItemAttempt(result);
          }
          const run = setRunOf(set, attempt);
          if (run) finishGame(run);
          earned.set(attempt.id, xp);
        }
        const store = loadContestStore(owner);
        saveContestStore(owner, { ...store, history: store.history.map((a) => (earned.has(a.id) ? { ...a, xp: earned.get(a.id) } : a)) });
        done();
      })
      // Mất mạng thì lần sau mở trang sẽ tính
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [owner, waiting, recordItemAttempt, finishGame]);
}
