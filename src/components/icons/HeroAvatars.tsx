import React, { useId, useState } from 'react';
import { MASCOTS, resolveMascot } from '../../data/mascots.ts';

export const AVATAR_CATALOG = MASCOTS;

export const StudentAvatarMedallion: React.FC<{
  avatar?: string;
  size?: number;
  className?: string;
}> = ({ avatar = 'bibi', size = 40, className = '' }) => {
  const mascot = resolveMascot(avatar);
  const [imgError, setImgError] = useState(false);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderColor: mascot.accentColor,
        backgroundColor: mascot.bgTint,
        boxShadow: `0 2px 0 ${mascot.accentColor}`,
      }}
      className={`shrink-0 rounded-full border-2 overflow-hidden flex items-center justify-center p-0.5 dark:brightness-95 ${className}`}
      title={`${mascot.name} — ${mascot.speciesVi}`}
    >
      {!imgError ? (
        <img
          src={mascot.imageSrc}
          alt={mascot.name}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain select-none"
        />
      ) : (
        <span className="text-[10px] font-black text-slate-800">{mascot.name}</span>
      )}
    </div>
  );
};

export const RankCrestIcon: React.FC<{ xp: number; size?: number; className?: string }> = ({
  xp,
  size = 44,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const tier = xp < 100 ? 1 : xp < 300 ? 2 : xp < 700 ? 3 : xp < 1200 ? 4 : 5;
  const palettes = {
    1: { rim: '#86EFAC', fill: '#22C55E', dark: '#15803D' },
    2: { rim: '#7DD3FC', fill: '#0EA5E9', dark: '#0369A1' },
    3: { rim: '#FDE047', fill: '#10B981', dark: '#047857' },
    4: { rim: '#E9D5FF', fill: '#9333EA', dark: '#581C87' },
    5: { rim: '#FEF08A', fill: '#F59E0B', dark: '#92400E' },
  }[tier];

  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-rk`} x1="10" y1="6" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palettes.fill} />
          <stop offset="100%" stopColor={palettes.dark} />
        </linearGradient>
      </defs>
      <path d="M28 5L48 12.5V27C48 39.5 39 48.5 28 52C17 48.5 8 39.5 8 27V12.5L28 5Z" fill={palettes.rim} stroke={palettes.dark} strokeWidth="2" />
      <path d="M28 10L43 16V27C43 36.8 36 44 28 47C20 44 13 36.8 13 27V16L28 10Z" fill={`url(#${uid}-rk)`} />
      {tier === 1 && <path d="M28 35V22M28 24C28 20 33 18 35 20C34 24 31 26 28 24ZM28 26C28 22 23 20 21 22C22 26 25 28 28 26Z" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" />}
      {tier === 2 && <path d="M21 34L35 20M21 20L35 34" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />}
      {tier === 3 && <path d="M28 17L32 24L38 25L33 30L34 36L28 33L22 36L23 30L18 25L24 24L28 17Z" fill="#FEF08A" />}
      {tier === 4 && <path d="M28 16L36 27L28 38L20 27L28 16Z" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.5" />}
      {tier === 5 && <path d="M18 21L23 27L28 17L33 27L38 21L36 33H20L18 21Z" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" strokeLinejoin="round" />}
    </svg>
  );
};
