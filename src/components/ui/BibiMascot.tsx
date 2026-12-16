import React, { useState } from 'react';
import { resolveMascot } from '../../data/mascots.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { Heart3DIcon, NodeCrownSword3DIcon, NodeStar3DIcon } from '../icons/PyHeroIcons.tsx';

export type BibiMood = 'happy' | 'thinking' | 'cheering' | 'encouraging' | 'boss';

const BIBI_MOOD_SRC: Record<BibiMood, string> = {
  happy: '/mascot/bibi-happy.png',
  thinking: '/mascot/bibi-thinking.png',
  cheering: '/mascot/bibi-cheering.png',
  encouraging: '/mascot/bibi-encouraging.png',
  boss: '/mascot/bibi-boss.png',
};

interface BibiMascotProps {
  mood?: BibiMood;
  size?: number;
  bubbleText?: string;
  mascotId?: string;
  onClickCharacter?: () => void;
  className?: string;
}

export const BibiMascot: React.FC<BibiMascotProps> = ({
  mood = 'happy',
  size = 76,
  bubbleText,
  mascotId,
  onClickCharacter,
  className = '',
}) => {
  const { state } = useAppStore();
  const activeMascot = resolveMascot(mascotId || state.selectedMascot);
  const [imgError, setImgError] = useState(false);

  const src = activeMascot.id === 'bibi' ? BIBI_MOOD_SRC[mood] : activeMascot.imageSrc;
  const showFloatingMoodBadge = activeMascot.id !== 'bibi' && mood !== 'happy';

  const characterEl = (
    <div className="relative shrink-0 flex flex-col items-center">
      {!imgError ? (
        <img
          src={src}
          alt={`${activeMascot.name} (${mood})`}
          width={size}
          height={size}
          onError={() => setImgError(true)}
          style={{ width: size, height: size }}
          className="object-contain select-none drop-shadow-[0_6px_10px_rgba(15,23,42,0.18)] animate-float"
        />
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          className="animate-float"
          aria-label={activeMascot.name}
        >
          <circle cx="40" cy="40" r="28" fill={activeMascot.accentColor} stroke="#0F172A" strokeWidth="3" />
          <text x="40" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
            {activeMascot.name}
          </text>
        </svg>
      )}

      {showFloatingMoodBadge && (
        <div className="absolute -top-1 -right-1 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 p-1 shadow-md animate-pop">
          {mood === 'thinking' && (
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[11px] font-black text-white">
              ?
            </span>
          )}
          {mood === 'cheering' && <NodeStar3DIcon size={16} />}
          {mood === 'encouraging' && <Heart3DIcon size={16} filled />}
          {mood === 'boss' && <NodeCrownSword3DIcon size={18} />}
        </div>
      )}

      <div
        style={{ width: Math.round(size * 0.65) }}
        className="h-2 -mt-1.5 rounded-full bg-slate-900/15 dark:bg-black/40 blur-[2px]"
      />
    </div>
  );

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      {onClickCharacter ? (
        <button
          type="button"
          onClick={onClickCharacter}
          title="Bấm để chọn trong 50 Linh Vật PyHero"
          className="cursor-pointer transition-transform hover:scale-105"
        >
          {characterEl}
        </button>
      ) : (
        characterEl
      )}

      {bubbleText && (
        <div className="relative flex-1 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-4 py-3 shadow-[0_3px_0_#E2E8F0] dark:shadow-[0_3px_0_#090F1A]">
          <svg
            width="12"
            height="18"
            viewBox="0 0 12 18"
            className="hidden sm:block absolute -left-[11px] top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            <path
              d="M12 1L2 9L12 17"
              className="fill-white dark:fill-[#131F2E] stroke-slate-200 dark:stroke-slate-700"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-sm sm:text-[15px] font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
            {bubbleText}
          </p>
        </div>
      )}
    </div>
  );
};
