import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import type { Exercise } from '../../types/curriculum.ts';
import type { AnswerRecord } from '../engine/learningState.ts';
import { shuffled } from '../engine/shuffle.ts';
import { learnedUnitIds, loadPool, type PoolItem } from './questions.ts';

/** Đếm ngược theo đồng hồ của máy, nên thẻ trình duyệt chạy chậm cũng không lệch */
export function useCountdown(onEnd: () => void, tickMs = 100) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const latest = useRef(onEnd);
  latest.current = onEnd;

  useEffect(() => {
    if (endAt === null) return;
    const id = window.setInterval(() => {
      const t = performance.now();
      setNow(t);
      if (t < endAt) return;
      setEndAt(null);
      latest.current();
    }, tickMs);
    return () => window.clearInterval(id);
  }, [endAt, tickMs]);

  const start = useCallback((seconds: number) => {
    const t = performance.now();
    setNow(t);
    setEndAt(t + seconds * 1000);
  }, []);
  const cut = useCallback((seconds: number) => setEndAt((e) => (e === null ? e : e - seconds * 1000)), []);
  const stop = useCallback(() => setEndAt(null), []);
  return { left: endAt === null ? 0 : Math.max(0, (endAt - now) / 1000), running: endAt !== null, start, cut, stop };
}

/** Số giây đã trôi qua kể từ khi running chuyển sang true */
export function useElapsed(running: boolean) {
  const [seconds, setSeconds] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!running) return;
    from.current = performance.now();
    setSeconds(0);
    const id = window.setInterval(() => setSeconds((performance.now() - from.current) / 1000), 250);
    return () => window.clearInterval(id);
  }, [running]);
  /** Đọc chính xác tại thời điểm gọi, không đợi lần nhảy tiếp theo */
  const read = useCallback(() => (performance.now() - from.current) / 1000, []);
  return { seconds, read };
}

/** Nghe phím trên cả trang, trừ lúc đang gõ trong ô nhập */
export function useKeyDown(onKey: (e: KeyboardEvent) => void) {
  const latest = useRef(onKey);
  latest.current = onKey;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      latest.current(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

/** Hẹn giờ một việc, tự hủy khi rời trang hoặc khi hẹn việc khác */
export function useDelay() {
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback((run: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, ms);
  }, []);
}

/** Gom các câu đã trả lời trong một ván, ghi một lần khi xong ván hoặc khi rời trang */
export function useAnswerLog() {
  const { recordAnswers } = useAppStore();
  const log = useRef<AnswerRecord[]>([]);
  const latest = useRef(recordAnswers);
  latest.current = recordAnswers;
  const note = useCallback((exercise: Exercise, right: boolean) => {
    log.current.push({ exercise, right });
  }, []);
  const flush = useCallback(() => {
    latest.current(log.current);
    log.current = [];
  }, []);
  useEffect(() => flush, [flush]);
  return { note, flush };
}

/** 'learned': các Unit đã học, 'all': mọi Unit, còn lại là mã của một Unit */
export type UnitScope = 'learned' | 'all' | string;

export function useUnitScope() {
  const [params] = useSearchParams();
  const { state } = useAppStore();
  const fromUrl = params.get('unit');
  const [scope, setScope] = useState<UnitScope>(() =>
    fromUrl && CURRICULUM_UNITS.some((u) => u.id === fromUrl) ? fromUrl : 'learned',
  );
  const learned = useMemo(() => learnedUnitIds(state.completedNodes), [state.completedNodes]);
  const unitIds = scope === 'learned' ? learned : scope === 'all' ? CURRICULUM_UNITS.map((u) => u.id) : [scope];
  return { scope, setScope, unitIds, learned };
}

/** Một ván chỉ cần vài chục câu, nên tải Kho bài của chừng này Unit là đủ */
const UNITS_PER_RUN = 8;

export const loadRunPool = (unitIds: readonly string[]): Promise<PoolItem[]> =>
  loadPool(shuffled(unitIds).slice(0, UNITS_PER_RUN));
