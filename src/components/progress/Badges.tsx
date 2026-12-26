import React from 'react';
import { Lock } from 'lucide-react';
import { formatDueDate } from '../../lib/dates.ts';
import { TIER_NAMES, type BadgeId, type BadgeView } from '../../lib/engine/badges.ts';
import {
  Cards3DIcon,
  Daily3DIcon,
  Exam3DIcon,
  Focus3DIcon,
  Lab3DIcon,
  NavGames3DIcon,
  NavVideo3DIcon,
  Project3DIcon,
  Robot3DIcon,
  Trace3DIcon,
} from '../icons/GameIcons.tsx';
import {
  Flame3DIcon,
  NavMap3DIcon,
  NodeBoltReview3DIcon,
  NodeCodeBlocks3DIcon,
  NodeCrownSword3DIcon,
  NodeStar3DIcon,
  QuestTarget3DIcon,
  TrophyPodium3DIcon,
} from '../icons/PyHeroIcons.tsx';

const ICONS: Record<BadgeId, React.FC<{ size?: number; className?: string }>> = {
  streak: Flame3DIcon,
  nodes: NavMap3DIcon,
  boss: NodeCrownSword3DIcon,
  perfect: NodeStar3DIcon,
  answers: QuestTarget3DIcon,
  code: NodeCodeBlocks3DIcon,
  mistakes: NodeBoltReview3DIcon,
  cards: Cards3DIcon,
  daily: Daily3DIcon,
  traces: Trace3DIcon,
  lab: Lab3DIcon,
  project: Project3DIcon,
  videos: NavVideo3DIcon,
  exam: Exam3DIcon,
  games: NavGames3DIcon,
  robot: Robot3DIcon,
  contest: TrophyPodium3DIcon,
  focus: Focus3DIcon,
};

/** Vành huy hiệu theo bậc: chưa có, Đồng, Bạc, Vàng */
const RIMS = [
  'from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-800',
  'from-orange-300 to-orange-700',
  'from-slate-200 to-slate-500',
  'from-yellow-200 to-amber-500',
];
const FACES = [
  'bg-slate-200 dark:bg-slate-900',
  'bg-gradient-to-br from-orange-500 to-orange-800',
  'bg-gradient-to-br from-slate-400 to-slate-500',
  'bg-gradient-to-br from-amber-400 to-amber-600',
];

export const BadgeMedal: React.FC<{ id: BadgeId; tier: number; size?: number }> = ({ id, tier, size = 60 }) => {
  const Icon = ICONS[id];
  return (
    <span
      className={`relative inline-flex shrink-0 rounded-full bg-gradient-to-br p-[4px] ${RIMS[tier]} ${
        tier > 0 ? 'shadow-[0_3px_0_rgba(15,23,42,0.2)]' : ''
      }`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span className={`flex h-full w-full items-center justify-center rounded-full ${FACES[tier]}`}>
        <Icon size={Math.round(size * 0.52)} className={tier === 0 ? 'opacity-45 grayscale' : ''} />
      </span>
      {tier === 0 && (
        <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white dark:border-[#131F2E] bg-slate-500 text-white">
          <Lock className="h-3 w-3 stroke-[3]" />
        </span>
      )}
    </span>
  );
};

const lowerFirst = (text: string): string => text[0].toLowerCase() + text.slice(1);

const BadgeCard: React.FC<{ badge: BadgeView }> = ({ badge: { info, tier, date, next, count } }) => (
  <li className="flex items-start gap-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3.5">
    <BadgeMedal id={info.id} tier={tier} />
    <div className="min-w-0 flex-1 space-y-1">
      <h3 className="text-sm font-black">
        {info.title}
        {tier > 0 && <span className="font-bold text-slate-600 dark:text-slate-300"> • {TIER_NAMES[tier - 1]}</span>}
      </h3>
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
        {next === null ? info.goal(info.steps[2]) : `Bậc ${TIER_NAMES[tier]}: ${lowerFirst(info.goal(next))}`}
      </p>
      {next === null ? (
        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
          Đã đủ ba bậc{date ? `, ngày ${formatDueDate(date)}` : ''}
        </p>
      ) : (
        <div className="flex items-center gap-2">
          <span
            role="progressbar"
            aria-label={`Tiến tới bậc ${TIER_NAMES[tier]} của ${info.title}`}
            aria-valuemin={0}
            aria-valuemax={next}
            aria-valuenow={count}
            className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          >
            <span className="block h-full rounded-full bg-amber-500" style={{ width: `${(100 * count) / next}%` }} />
          </span>
          <span className="text-xs font-black tabular-nums">
            {count}/{next}
          </span>
        </div>
      )}
    </div>
  </li>
);

/** Huy hiệu đã có đứng trước, bậc cao trước; phần chưa có xếp theo mức sắp đạt */
export const BadgeShelf: React.FC<{ badges: readonly BadgeView[] }> = ({ badges }) => {
  const share = (b: BadgeView) => (b.next === null ? 1 : b.count / b.next);
  const sorted = [...badges].sort((a, b) => b.tier - a.tier || share(b) - share(a));
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {sorted.map((badge) => (
        <BadgeCard key={badge.info.id} badge={badge} />
      ))}
    </ul>
  );
};
