import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { isBusyRoute } from '../../lib/busyRoute.ts';
import { addBadges } from '../../lib/engine/activity.ts';
import { TIER_NAMES, newBadges, type NewBadge } from '../../lib/engine/badges.ts';
import { useFocusPhase } from '../../lib/focusTimer.ts';
import { playVictorySound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { BadgeMedal } from './Badges.tsx';

const VISIBLE_MS = 7000;

/** Theo dõi tiến độ, đạt huy hiệu mới thì ghi lại và báo một lần */
export const BadgeToast: React.FC = () => {
  const { state, changeActivity } = useAppStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [waiting, setWaiting] = useState<NewBadge[]>([]);
  const isStudent = Boolean(state.studentSession);
  const { completedNodes, itemResults, mistakes, activity, streak, soundEnabled } = state;

  useEffect(() => {
    if (!isStudent) return;
    const fresh = newBadges({ ...state });
    if (fresh.length === 0) return;
    changeActivity((current, today) => ({
      activity: addBadges(current, fresh.map((b) => b.key), today),
      xp: 0,
    }));
    setWaiting((old) => [...old, ...fresh.filter((b) => !old.some((o) => o.key === b.key))]);
    // Chỉ xét lại khi phần tiến độ dùng để tính huy hiệu thay đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStudent, completedNodes, itemResults, mistakes, activity, streak, changeActivity]);

  useEffect(() => {
    if (!isStudent) setWaiting([]);
  }, [isStudent]);

  // Đồng hồ tập trung đang báo đủ giờ ở đúng chỗ này thì chờ tới lượt
  const focusPhase = useFocusPhase();
  const covered = focusPhase === 'done' || focusPhase === 'rested';
  const visible = waiting.length > 0 && !covered && !isBusyRoute(pathname);
  useEffect(() => {
    if (!visible) return;
    playVictorySound(soundEnabled);
    const timer = window.setTimeout(() => setWaiting([]), VISIBLE_MS);
    return () => window.clearTimeout(timer);
    // Có thêm huy hiệu trong lúc đang báo thì báo gộp và tính giờ lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, waiting.length]);

  if (!visible) return null;
  // Lên thẳng bậc cao thì chỉ khoe bậc cao nhất của mỗi huy hiệu
  const best = waiting.filter((b) => !waiting.some((o) => o.info.id === b.info.id && o.tier > b.tier));
  const [first] = best;
  return (
    <div className="fixed inset-x-0 top-3 z-[60] flex justify-center px-3 pointer-events-none">
      <div
        role="status"
        className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-white dark:bg-[#131F2E] text-slate-900 dark:text-slate-100 p-3 shadow-xl animate-pop"
      >
        <button
          type="button"
          onClick={() => {
            setWaiting([]);
            navigate('/progress#badges');
          }}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <span className="flex -space-x-5">
            {best.slice(0, 3).map((b) => (
              <BadgeMedal key={b.key} id={b.info.id} tier={b.tier} size={52} />
            ))}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-black">
              {best.length === 1 ? `Huy hiệu mới: ${first.info.title}` : `Bạn vừa nhận ${best.length} huy hiệu`}
            </span>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              {best.length === 1
                ? `Bậc ${TIER_NAMES[first.tier - 1]}. ${first.info.goal(first.info.steps[first.tier - 1])}.`
                : 'Bấm để xem trong trang Tiến bộ.'}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setWaiting([])}
          aria-label="Đóng thông báo huy hiệu"
          className="shrink-0 self-start rounded-lg p-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
