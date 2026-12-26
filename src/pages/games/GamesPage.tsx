import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ROBOT_LEVELS } from '../../data/games/robotLevels.ts';
import { BONUS_XP_PER_DAY, bonusXpLeft, type ActivityState } from '../../lib/engine/activity.ts';
import { toDateStr } from '../../lib/engine/progress.ts';
import { GAMES, type GameId } from '../../lib/games/catalog.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import {
  Boss3DIcon,
  Climb3DIcon,
  Duel3DIcon,
  Memory3DIcon,
  Race3DIcon,
  Robot3DIcon,
  Typing3DIcon,
} from '../../components/icons/GameIcons.tsx';
import { BoltGem3DIcon, NodeBugRadar3DIcon } from '../../components/icons/PyHeroIcons.tsx';
import { MeterBar, PANEL } from '../../components/games/GameFrame.tsx';
import { BibiMascot } from '../../components/ui/BibiMascot.tsx';

export const GAME_ICONS: Record<GameId, React.FC<{ size?: number; className?: string }>> = {
  robot: Robot3DIcon,
  boss: Boss3DIcon,
  race: Race3DIcon,
  bugs: NodeBugRadar3DIcon,
  climb: Climb3DIcon,
  memory: Memory3DIcon,
  typing: Typing3DIcon,
  duel: Duel3DIcon,
};

/** Thành tích ghi dưới mỗi trò. Chưa chơi thì trả về null. */
export function recordText(id: GameId, activity: ActivityState): string | null {
  if (id === 'robot') {
    const stars = Object.values(activity.robot).reduce((a, b) => a + b, 0);
    return stars > 0 ? `${stars}/${ROBOT_LEVELS.length * 3} sao` : null;
  }
  if (id === 'boss') {
    const beaten = Object.entries(activity.games).filter(([key, r]) => key.startsWith('boss:') && r.best > 0).length;
    return beaten > 0 ? `Đã hạ ${beaten} trùm` : null;
  }
  const best = activity.games[id]?.best;
  if (best === undefined) return null;
  if (id === 'climb') return `Cao nhất: tầng ${best}`;
  return `Kỷ lục: ${best} điểm`;
}

export const GamesPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const earned = BONUS_XP_PER_DAY - bonusXpLeft(state.activity, toDateStr(new Date()));

  return (
    <div className="space-y-6">
      <div className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5 ${PANEL}`}>
        <BibiMascot
          mood="cheering"
          size={88}
          className="flex-1"
          bubbleText="Chơi để nhớ lâu hơn! Câu hỏi trong trò chơi lấy từ chính các Unit bạn đã học."
        />
        <div className="sm:w-60 space-y-2">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="inline-flex items-center gap-1.5">
              <BoltGem3DIcon size={18} /> XP trò chơi hôm nay
            </span>
            <span className="tabular-nums">
              {earned}/{BONUS_XP_PER_DAY}
            </span>
          </div>
          <MeterBar value={earned / BONUS_XP_PER_DAY} label="XP trò chơi hôm nay" color="bg-[#1CB0F6]" className="h-3.5" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {GAMES.map((game) => {
          const Icon = GAME_ICONS[game.id];
          const record = recordText(game.id, state.activity);
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => navigate(`/games/${game.id}`)}
              className={`group flex sm:flex-col items-center sm:items-stretch gap-4 p-4 sm:p-5 text-left cursor-pointer transition-transform hover:-translate-y-1 active:translate-y-0.5 ${PANEL}`}
            >
              <span
                className={`h-18 w-18 sm:h-28 sm:w-full shrink-0 rounded-2xl bg-gradient-to-br ${game.tile} flex items-center justify-center`}
              >
                <Icon size={52} className="transition-transform group-hover:scale-110" />
              </span>
              <span className="min-w-0 flex-1 space-y-1">
                <span className="block text-lg font-black">{game.title}</span>
                <span className="block text-sm font-semibold text-slate-600 dark:text-slate-300">{game.tagline}</span>
                {record && (
                  <span className="block pt-1 text-xs font-black text-amber-700 dark:text-amber-300">{record}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
