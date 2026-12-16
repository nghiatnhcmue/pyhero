import React, { useId } from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export const PyHeroCrestIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-tile`} x1="10" y1="4" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="52%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`${uid}-cape`} x1="14" y1="37" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id={`${uid}-coil`} x1="16.5" y1="36.5" x2="47.5" y2="49.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#65E014" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id={`${uid}-belly`} x1="23.5" y1="37" x2="40.5" y2="49" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <linearGradient id={`${uid}-head`} x1="18" y1="19" x2="46" y2="41.5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A3E635" />
          <stop offset="50%" stopColor="#58CC02" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id={`${uid}-crown`} x1="20" y1="8.6" x2="44" y2="21.2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      {/* 3D Sapphire Squircle Tile */}
      <rect x="4" y="7.5" width="56" height="52.5" rx="16" fill="#1E3A8A" />
      <rect x="4" y="3.5" width="56" height="52.5" rx="16" fill={`url(#${uid}-tile)`} />
      <path
        d="M20 5.5H44C51.4 5.5 57.3 11 57.9 18.2C47.5 13.8 16.5 13.8 6.1 18.2C6.7 11 12.6 5.5 20 5.5Z"
        fill="#FFFFFF"
        opacity="0.22"
      />
      <rect x="5" y="4.5" width="54" height="50.5" rx="15" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.4" />

      {/* Ambient shadow + crimson mini-cape */}
      <ellipse cx="32" cy="50" rx="18" ry="3.8" fill="#0B1536" opacity="0.34" />
      <path d="M18 37C13.5 40 12 45.5 14 48.5C18.5 50 45.5 50 50 48.5C52 45.5 50.5 40 46 37H18Z" fill={`url(#${uid}-cape)`} />

      {/* Coiled Emerald-Lime Python Body & Golden Belly */}
      <rect x="16.5" y="36.5" width="31" height="13" rx="6.5" fill={`url(#${uid}-coil)`} />
      <rect x="23.5" y="37" width="17" height="12" rx="5.5" fill={`url(#${uid}-belly)`} />
      <path d="M26.5 41.2H37.5M27.5 45H36.5" stroke="#D97706" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />

      {/* Glossy 3D Chibi Python Head */}
      <ellipse cx="32" cy="40.5" rx="14" ry="3.2" fill="#14532D" opacity="0.32" />
      <rect x="14.5" y="19" width="35" height="22.5" rx="11.25" fill={`url(#${uid}-head)`} />
      <ellipse cx="23.5" cy="23.2" rx="5.5" ry="2" transform="rotate(-10 23.5 23.2)" fill="#FFFFFF" opacity="0.48" />

      {/* Expressive glossy eyes, rosy cheeks & cheerful smile */}
      <ellipse cx="19" cy="34.2" rx="2.7" ry="1.6" fill="#FB7185" opacity="0.72" />
      <ellipse cx="45" cy="34.2" rx="2.7" ry="1.6" fill="#FB7185" opacity="0.72" />
      <circle cx="24.5" cy="30" r="4.6" fill="#0F172A" />
      <circle cx="39.5" cy="30" r="4.6" fill="#0F172A" />
      <circle cx="23.1" cy="28.5" r="1.85" fill="#FFFFFF" />
      <circle cx="38.1" cy="28.5" r="1.85" fill="#FFFFFF" />
      <circle cx="25.9" cy="31.4" r="0.85" fill="#FFFFFF" opacity="0.9" />
      <circle cx="40.9" cy="31.4" r="0.85" fill="#FFFFFF" opacity="0.9" />
      <path d="M28.6 33.8Q32 37.2 35.4 33.8" stroke="#064E3B" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Gleaming 3D Golden Hero Crown + Sparkle */}
      <path
        d="M21.5 20L19.8 11.8L26.8 15.6L32 8.6L37.2 15.6L44.2 11.8L42.5 20H21.5Z"
        fill={`url(#${uid}-crown)`}
        stroke="#B45309"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="21" y="18.2" width="22" height="3" rx="1.5" fill="#F59E0B" />
      <circle cx="32" cy="15.4" r="1.7" fill="#38BDF8" />
      <circle cx="32" cy="8.3" r="1.4" fill="#FEF9C3" />
      <circle cx="19.8" cy="11.5" r="1.2" fill="#FEF9C3" />
      <circle cx="44.2" cy="11.5" r="1.2" fill="#FEF9C3" />
      <path d="M51.5 9.2L52.4 11.8L55 12.7L52.4 13.6L51.5 16.2L50.6 13.6L48 12.7L50.6 11.8L51.5 9.2Z" fill="#FEF08A" />
    </svg>
  );
};

export const PyHeroWordmark: React.FC<{ size?: 'sm' | 'lg'; className?: string }> = ({
  size = 'lg',
  className = '',
}) => {
  const sizeClass = size === 'sm' ? 'text-lg sm:text-xl' : 'text-[26px]';
  return (
    <span className={`inline-flex items-baseline font-black tracking-tight leading-none select-none ${sizeClass} ${className}`}>
      <span className="bg-gradient-to-b from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] dark:from-[#7DD3FC] dark:via-[#38BDF8] dark:to-[#2563EB] bg-clip-text text-transparent">
        Py
      </span>
      <span className="bg-gradient-to-b from-[#6EE71B] via-[#58CC02] to-[#3F9E00] dark:from-[#86EFAC] dark:via-[#65E014] dark:to-[#46A302] bg-clip-text text-transparent">
        Hero
      </span>
    </span>
  );
};

export const NavMap3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-g1`} x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={`${uid}-g2`} x1="14" y1="5" x2="23" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      <path d="M4 9.5L13 6V28.5L4 32V9.5Z" fill="#10B981" stroke="#065F46" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13 6L23 9.5V32L13 28.5V6Z" fill={`url(#${uid}-g2)`} stroke="#065F46" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M23 9.5L32 6V28.5L23 32V9.5Z" fill={`url(#${uid}-g1)`} stroke="#065F46" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 21C10 15 16 20 18 15C20 11 25 17 28 13" stroke="#FEF08A" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3 3" />
      <circle cx="27.5" cy="12" r="4.2" fill="#FACC15" stroke="#B45309" strokeWidth="1.4" />
      <circle cx="27.5" cy="12" r="1.4" fill="#FFFFFF" />
    </svg>
  );
};

export const NavPractice3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-h`} x1="8" y1="6" x2="28" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <path d="M18 31.5C18 31.5 5 23.2 5 13.8C5 9.4 8.4 6 12.6 6C15.1 6 17.1 7.2 18 9C18.9 7.2 20.9 6 23.4 6C27.6 6 31 9.4 31 13.8C31 23.2 18 31.5 18 31.5Z" fill="#9F1239" transform="translate(0, 1.5)" />
      <path d="M18 30.5C18 30.5 5 22.2 5 12.8C5 8.4 8.4 5 12.6 5C15.1 5 17.1 6.2 18 8C18.9 6.2 20.9 5 23.4 5C27.6 5 31 8.4 31 12.8C31 22.2 18 30.5 18 30.5Z" fill={`url(#${uid}-h)`} stroke="#9F1239" strokeWidth="1.4" />
      <path d="M9.5 10.5C9.5 8.8 11 7.8 12.5 7.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <path d="M27.5 4L28.8 7.2L32 8.5L28.8 9.8L27.5 13L26.2 9.8L23 8.5L26.2 7.2L27.5 4Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
};

export const NavPlayground3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-bg`} x1="4" y1="5" x2="32" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect x="4" y="7" width="28" height="24" rx="7" fill="#020617" />
      <rect x="4" y="5" width="28" height="24" rx="7" fill={`url(#${uid}-bg)`} stroke="#475569" strokeWidth="1.5" />
      <path d="M4 11C4 7.686 6.686 5 10 5H26C29.314 5 32 7.686 32 11V12H4V11Z" fill="#475569" opacity="0.55" />
      <circle cx="9.5" cy="8.5" r="1.4" fill="#FB7185" />
      <circle cx="13.5" cy="8.5" r="1.4" fill="#FACC15" />
      <circle cx="17.5" cy="8.5" r="1.4" fill="#4ADE80" />
      <path d="M10 17L15 20.5L10 24" stroke="#4ADE80" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 24H25" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
};

export const NavClassroom3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-b`} x1="6" y1="4" x2="30" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <path d="M18 4L30 9V18C30 25.5 24.5 30.8 18 33C11.5 30.8 6 25.5 6 18V9L18 4Z" fill="#075985" transform="translate(0, 1.5)" />
      <path d="M18 3L30 8V17C30 24.5 24.5 29.8 18 32C11.5 29.8 6 24.5 6 17V8L18 3Z" fill={`url(#${uid}-b)`} stroke="#0369A1" strokeWidth="1.5" />
      <circle cx="18" cy="14" r="3.6" fill="#FEF08A" />
      <path d="M12.2 24C12.8 20.5 15.1 19 18 19C20.9 19 23.2 20.5 23.8 24" fill="#FEF08A" />
      <circle cx="11.5" cy="15.5" r="2.3" fill="#BAE6FD" />
      <circle cx="24.5" cy="15.5" r="2.3" fill="#BAE6FD" />
    </svg>
  );
};

export const NavTeacher3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-p`} x1="4" y1="6" x2="32" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="100%" stopColor="#7E22CE" />
        </linearGradient>
      </defs>
      <path d="M9 17V25.5C9 28 13 30.5 18 30.5C23 30.5 27 28 27 25.5V17" fill="#6B21A8" stroke="#581C87" strokeWidth="1.5" />
      <path d="M18 5L33 12L18 19L3 12L18 5Z" fill="#581C87" transform="translate(0, 1.5)" />
      <path d="M18 4L33 11L18 18L3 11L18 4Z" fill={`url(#${uid}-p)`} stroke="#581C87" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M30 12.5V22" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="30" cy="23.5" r="2.4" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
    </svg>
  );
};

export const Flame3DIcon: React.FC<IconProps & { active?: boolean }> = ({ size = 20, active = true, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-f`} x1="14" y1="2" x2="14" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={active ? '#FDE047' : '#CBD5E1'} />
          <stop offset="50%" stopColor={active ? '#FB923C' : '#94A3B8'} />
          <stop offset="100%" stopColor={active ? '#EA580C' : '#64748B'} />
        </linearGradient>
      </defs>
      <path
        d="M15.2 2.5C15.2 2.5 22 8.2 22 15.8C22 21 18.4 25 14 25C9.6 25 6 21.2 6 16C6 12 8.5 9.2 9.8 8C9.8 8 9.7 11 11.4 11.8C11.4 11.8 11.2 6.5 15.2 2.5Z"
        fill={`url(#${uid}-f)`}
        stroke={active ? '#C2410C' : '#475569'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.3 13.5C14.3 13.5 17.5 16 17.5 19C17.5 21.2 15.9 22.8 14 22.8C12.1 22.8 10.5 21.2 10.5 19C10.5 16.8 12.2 15.2 14.3 13.5Z"
        fill={active ? '#FEF08A' : '#E2E8F0'}
      />
    </svg>
  );
};

export const BoltGem3DIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gem`} x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
      </defs>
      <path d="M14 2L24 9.5L20.5 24H7.5L4 9.5L14 2Z" fill={`url(#${uid}-gem)`} stroke="#075985" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M14 2L24 9.5L14 14L4 9.5L14 2Z" fill="#BAE6FD" opacity="0.45" />
      <path d="M15.4 7.5L10.5 15H14L12.6 21.5L18 13.5H14.5L15.4 7.5Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
};

export const Heart3DIcon: React.FC<IconProps & { filled?: boolean }> = ({ size = 20, filled = true, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-hrt`} x1="5" y1="4" x2="23" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="40%" stopColor="#FF4B4B" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <path
        d="M14 24.5C14 24.5 3.5 17.8 3.5 10.6C3.5 7 6.2 4.2 9.6 4.2C11.6 4.2 13.2 5.2 14 6.6C14.8 5.2 16.4 4.2 18.4 4.2C21.8 4.2 24.5 7 24.5 10.6C24.5 17.8 14 24.5 14 24.5Z"
        fill={filled ? `url(#${uid}-hrt)` : '#E2E8F0'}
        stroke={filled ? '#9F1239' : '#94A3B8'}
        strokeWidth="1.5"
      />
      {filled && <path d="M7.2 8.8C7.2 7.3 8.4 6.4 9.7 6.4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.75" />}
    </svg>
  );
};

export const Sun3DIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <circle cx="14" cy="14" r="6" fill="#FACC15" stroke="#D97706" strokeWidth="1.6" />
    <circle cx="12.2" cy="12.2" r="1.8" fill="#FEF9C3" />
    <path d="M14 2.5V5.2M14 22.8V25.5M2.5 14H5.2M22.8 14H25.5M5.8 5.8L7.8 7.8M20.2 20.2L22.2 22.2M22.2 5.8L20.2 7.8M7.8 20.2L5.8 22.2" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const Moon3DIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M21.5 17.5C19.8 18.3 17.8 18.5 15.8 17.9C11.9 16.7 9.6 12.6 10.8 8.7C11.3 7.1 12.2 5.8 13.5 4.8C9 5.1 5.3 8.8 5.1 13.5C4.8 18.7 8.9 23 14.1 23.2C17.6 23.3 20.6 21.3 22.1 18.4C22.3 18 21.9 17.3 21.5 17.5Z" fill="#6366F1" stroke="#4338CA" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="21" cy="7" r="1.4" fill="#FACC15" />
    <circle cx="23.5" cy="11" r="1" fill="#FDE047" />
  </svg>
);

export const Sound3DIcon: React.FC<IconProps & { muted?: boolean }> = ({ size = 20, muted = false, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M5 10.5H9.5L15.5 5.5V22.5L9.5 17.5H5C4.2 17.5 3.5 16.8 3.5 16V12C3.5 11.2 4.2 10.5 5 10.5Z" fill={muted ? '#94A3B8' : '#38BDF8'} stroke={muted ? '#64748B' : '#0284C7'} strokeWidth="1.5" strokeLinejoin="round" />
    {muted ? (
      <path d="M19 10.5L24.5 17.5M24.5 10.5L19 17.5" stroke="#F43F5E" strokeWidth="2.4" strokeLinecap="round" />
    ) : (
      <>
        <path d="M19 10C20.5 11.8 20.5 16.2 19 18" stroke="#0EA5E9" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M22 7.5C24.8 11 24.8 17 22 20.5" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )}
  </svg>
);

export const Book3DIcon: React.FC<IconProps> = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M3 7C3 5.5 4.2 4.5 5.6 4.7L14 6.2V23.5L5.2 21.8C3.9 21.5 3 20.4 3 19.1V7Z" fill="#FEF9C3" stroke="#0284C7" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M25 7C25 5.5 23.8 4.5 22.4 4.7L14 6.2V23.5L22.8 21.8C24.1 21.5 25 20.4 25 19.1V7Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M18 6V14L20 12.2L22 14V5.3" fill="#F43F5E" />
  </svg>
);

export const Lock3DIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M9.5 12V8.5C9.5 6 11.5 4 14 4C16.5 4 18.5 6 18.5 8.5V12" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
    <rect x="6" y="11" width="16" height="13" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
    <circle cx="14" cy="17" r="2" fill="#475569" />
  </svg>
);

export const Unlock3DIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path d="M9.5 12V8.2C9.5 5.7 11.5 3.8 14 3.8C16 3.8 17.7 5 18.2 6.8" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
    <rect x="6" y="11" width="16" height="13" rx="4" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
    <circle cx="14" cy="17" r="2" fill="#78350F" />
  </svg>
);

export const NodeStar3DIcon: React.FC<IconProps> = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path d="M18 4.5L22.1 12.8L31.2 14.1L24.6 20.5L26.2 29.5L18 25.2L9.8 29.5L11.4 20.5L4.8 14.1L13.9 12.8L18 4.5Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="round" />
    <path d="M18 7L20.8 12.8L18 17.5L15.2 12.8L18 7Z" fill="#FFFFFF" opacity="0.65" />
  </svg>
);

export const NodeCodeBlocks3DIcon: React.FC<IconProps> = ({ size = 30, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path d="M13 10L6 18L13 26" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M23 10L30 18L23 26" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 8L16 28" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

export const NodeBugRadar3DIcon: React.FC<IconProps> = ({ size = 30, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="19.5" r="8" fill="#FFE4E6" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M18 11.5V27.5" stroke="#BE123C" strokeWidth="2" />
    <circle cx="18" cy="10.5" r="4" fill="#FFFFFF" />
    <path d="M7 16H11M25 16H29M6.5 22H10.5M25.5 22H29.5M14 6.5L16 9M22 6.5L20 9" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const NodeBoltReview3DIcon: React.FC<IconProps> = ({ size = 30, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path d="M20.5 4.5L10 19.5H17.5L15 31.5L26.5 16H18.8L20.5 4.5Z" fill="#FEF08A" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);

export const NodeCrownSword3DIcon: React.FC<IconProps> = ({ size = 34, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <path d="M6 14L12 22L20 9L28 22L34 14L31 30H9L6 14Z" fill="#FACC15" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
    <rect x="9" y="29" width="22" height="4.5" rx="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
    <circle cx="20" cy="7.5" r="2.6" fill="#38BDF8" stroke="#78350F" strokeWidth="1.2" />
    <circle cx="6.5" cy="13" r="2.2" fill="#FB7185" stroke="#78350F" strokeWidth="1.2" />
    <circle cx="33.5" cy="13" r="2.2" fill="#FB7185" stroke="#78350F" strokeWidth="1.2" />
  </svg>
);

export const Check3DIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <circle cx="22" cy="23.5" r="18" fill="#15803D" />
    <circle cx="22" cy="21" r="18" fill="#58CC02" />
    <path d="M14 21.5L19.5 27L30.5 15.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cross3DIcon: React.FC<IconProps> = ({ size = 40, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <circle cx="22" cy="23.5" r="18" fill="#B91C1C" />
    <circle cx="22" cy="21" r="18" fill="#FF4B4B" />
    <path d="M15.5 14.5L28.5 27.5M28.5 14.5L15.5 27.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
  </svg>
);

export const TrophyPodium3DIcon: React.FC<IconProps & { place?: 1 | 2 | 3 }> = ({ size = 28, place = 1, className = '' }) => {
  const fill = place === 1 ? '#FACC15' : place === 2 ? '#E2E8F0' : '#FDBA74';
  const stroke = place === 1 ? '#B45309' : place === 2 ? '#64748B' : '#9A3412';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M9 6H23V14C23 18 19.8 21 16 21C12.2 21 9 18 9 14V6Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
      <path d="M9 8H5.5C5.5 12.5 7 14.5 9 15" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path d="M23 8H26.5C26.5 12.5 25 14.5 23 15" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path d="M16 21V25M11 26.5H21" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};

export const QuestTarget3DIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <circle cx="14" cy="14" r="11" fill="#F43F5E" stroke="#BE123C" strokeWidth="1.4" />
    <circle cx="14" cy="14" r="7" fill="#FFFFFF" />
    <circle cx="14" cy="14" r="3.5" fill="#F43F5E" />
    <path d="M14 14L23.5 4.5M23.5 4.5H19.5M23.5 4.5V8.5" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Chest3DIcon: React.FC<IconProps> = ({ size = 28, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="11" width="24" height="16" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
    <path d="M4 13C4 9.5 7 7 11 7H21C25 7 28 9.5 28 13V15H4V13Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
    <rect x="13" y="12.5" width="6" height="6" rx="1.5" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" />
    <circle cx="16" cy="15.5" r="1.1" fill="#78350F" />
  </svg>
);
