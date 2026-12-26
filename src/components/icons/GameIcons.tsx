import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const Svg: React.FC<IconProps & { children: React.ReactNode }> = ({ size = 28, className = '', children }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    {children}
  </svg>
);

export const NavGames3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path
      d="M11 11h14c4.4 0 6.6 3 7.4 7.6l1 6c.6 3.4-3.6 5.4-6 2.8L23.6 24H12.4l-3.8 3.4c-2.4 2.6-6.6.6-6-2.8l1-6C4.4 14 6.6 11 11 11Z"
      fill="#A78BFA"
      stroke="#5B21B6"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M8 13.4c1-.7 2-.9 3.2-.9h13.6c1.2 0 2.2.2 3.2.9" stroke="#EDE9FE" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M12 15.5v6M9 18.5h6" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="23" cy="20.5" r="1.9" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
    <circle cx="26.6" cy="16.6" r="1.9" fill="#FB7185" stroke="#9F1239" strokeWidth="1" />
  </Svg>
);

export const NavVideo3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="3" y="8" width="30" height="22" rx="5.5" fill="#B91C1C" />
    <rect x="3" y="6" width="30" height="22" rx="5.5" fill="#F87171" stroke="#991B1B" strokeWidth="1.6" />
    <path d="M7 9.5h22" stroke="#FEE2E2" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
    <path d="M14.5 12.3v9.4c0 1 1.1 1.6 1.9 1.1l7.3-4.7c.8-.5.8-1.6 0-2.1l-7.3-4.8c-.8-.5-1.9.1-1.9 1.1Z" fill="#FFFFFF" />
  </Svg>
);

export const NavMore3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="4.5" y="4.5" width="11.5" height="11.5" rx="3.5" fill="#6EE7B7" stroke="#047857" strokeWidth="1.5" />
    <rect x="20" y="4.5" width="11.5" height="11.5" rx="3.5" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.5" />
    <rect x="4.5" y="20" width="11.5" height="11.5" rx="3.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
    <rect x="20" y="20" width="11.5" height="11.5" rx="3.5" fill="#C4B5FD" stroke="#5B21B6" strokeWidth="1.5" />
  </Svg>
);

export const NavProgress3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="4.5" y="19" width="7.5" height="12.5" rx="2.6" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.5" />
    <rect x="14.25" y="12" width="7.5" height="19.5" rx="2.6" fill="#6EE7B7" stroke="#047857" strokeWidth="1.5" />
    <rect x="24" y="4.5" width="7.5" height="27" rx="2.6" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
    <path d="M7 22v5M16.75 15v8M26.5 7.5v11" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
  </Svg>
);

/* Các biểu tượng dưới đây nằm trên nền màu của thẻ, nên nét chính màu trắng */

export const Focus3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M10 5h16M10 31h16" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
    <path
      d="M11.5 6.5v4c0 3.6 4.4 5.4 4.4 7.5s-4.4 3.9-4.4 7.5v4h13v-4c0-3.6-4.4-5.4-4.4-7.5s4.4-3.9 4.4-7.5v-4h-13Z"
      fill="#E0F2FE"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M13.8 11.5h8.4c-.6 2.3-3.3 3.6-4.2 5.4-.9-1.8-3.6-3.1-4.2-5.4ZM13.5 28.5c0-2.8 2.4-4.2 4.5-5 2.1.8 4.5 2.2 4.5 5h-9Z" fill="#F59E0B" />
  </Svg>
);

export const Race3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="15" y="3" width="6" height="4" rx="1.5" fill="#FFFFFF" />
    <path d="M27.5 8.5l2 2" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="18" cy="20" r="12.5" fill="#FFFFFF" />
    <circle cx="18" cy="20" r="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
    <path d="M18 14v6l4 3" stroke="#B45309" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const Boss3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M7 6l5 6M29 6l-5 6" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" />
    <path d="M6 20c0-7 5-11 12-11s12 4 12 11v9l-4-3-4 4-4-4-4 4-4-4-4 3v-9Z" fill="#FFFFFF" />
    <circle cx="13.5" cy="18" r="2.6" fill="#6D28D9" />
    <circle cx="22.5" cy="18" r="2.6" fill="#6D28D9" />
    <path d="M13 23.5c3 2 7 2 10 0" stroke="#6D28D9" strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const Memory3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="5" y="8" width="16" height="22" rx="3.5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" transform="rotate(-8 13 19)" />
    <rect x="15" y="6" width="16" height="22" rx="3.5" fill="#FFFFFF" transform="rotate(7 23 17)" />
    <path d="M23 11.5l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L23 11.5Z" fill="#FACC15" stroke="#B45309" strokeWidth="1" strokeLinejoin="round" />
  </Svg>
);

export const Climb3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M2.5 30L13 13l5 7 4-6 11.5 16H2.5Z" fill="#FFFFFF" />
    <path d="M13 13l-3.6 5.8 2.6 1.7 2-1.5 2 1.2L13 13Z" fill="#BAE6FD" />
    <path d="M22 14V4.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M22.5 4.5l8 2.7-8 3V4.5Z" fill="#FB7185" stroke="#BE123C" strokeWidth="1" strokeLinejoin="round" />
  </Svg>
);

export const Robot3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M18 8V4.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="18" cy="4" r="2.2" fill="#FACC15" />
    <rect x="6" y="8.5" width="24" height="19" rx="6" fill="#FFFFFF" />
    <rect x="9.5" y="12.5" width="17" height="9" rx="4" fill="#0F766E" />
    <circle cx="14.5" cy="17" r="1.9" fill="#5EEAD4" />
    <circle cx="21.5" cy="17" r="1.9" fill="#5EEAD4" />
    <path d="M3.5 15v6M32.5 15v6M12 31h12" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
  </Svg>
);

export const Typing3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="3" y="9" width="30" height="19" rx="4" fill="#FFFFFF" />
    <path
      d="M7.5 14h2.5M13 14h2.5M18.5 14H21M24 14h4.5M7.5 18.5H10M13 18.5h2.5M18.5 18.5H21M24 18.5h4.5M11 23.5h14"
      stroke="#475569"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </Svg>
);

export const Duel3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <circle cx="11" cy="11" r="5.5" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M3 28c0-6 3.5-9.5 8-9.5s8 3.5 8 9.5H3Z" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="25" cy="11" r="5.5" fill="#FECDD3" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M17 28c0-6 3.5-9.5 8-9.5s8 3.5 8 9.5H17Z" fill="#FECDD3" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
    <path d="M19.5 13l-4 6.5h3.2L16.5 26l5.5-8h-3.4l.9-5Z" fill="#FACC15" stroke="#92400E" strokeWidth="1.1" strokeLinejoin="round" />
  </Svg>
);

export const Daily3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="5" y="7" width="26" height="24" rx="5" fill="#FFFFFF" />
    <path d="M5 14.5V12a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v2.5H5Z" fill="#FDE68A" />
    <path d="M11.5 4.5v5M24.5 4.5v5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <path d="M18.5 16.5c.4 2.4 3.7 3.6 3.7 7a4.2 4.2 0 0 1-8.4 0c0-1.9 1.1-3 1.8-4 .4.9 1 1.3 1.6 1.4-.4-1.7.1-3.3 1.3-4.4Z" fill="#F97316" />
  </Svg>
);

export const Custom3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M9 5v26M18 5v26M27 5v26" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    <circle cx="9" cy="22" r="4" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="18" cy="12" r="4" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" />
    <circle cx="27" cy="24" r="4" fill="#FBCFE8" stroke="#FFFFFF" strokeWidth="2" />
  </Svg>
);

export const Cards3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="9" y="4" width="20" height="14" rx="3" fill="#FFFFFF" opacity="0.55" />
    <rect x="6.5" y="8" width="23" height="15" rx="3.5" fill="#FFFFFF" opacity="0.8" />
    <rect x="4" y="13" width="28" height="18" rx="4" fill="#FFFFFF" />
    <path d="M14.5 19.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1-1.5 1.9" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="18" cy="27.6" r="1.3" fill="#0369A1" />
  </Svg>
);

export const Exam3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="5" y="5" width="20" height="26" rx="4" fill="#FFFFFF" />
    <path d="M9.5 11.5h11M9.5 16.5h7M9.5 21.5h5" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="25" cy="24" r="7.5" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M25 20v4.3l2.7 1.7" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const Trace3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="4" y="6" width="28" height="24" rx="4" fill="#FFFFFF" />
    <path d="M4 13.5h28M13.5 6v24M22.5 6v24M4 21.5h28" stroke="#A5B4FC" strokeWidth="1.8" />
    <rect x="14.4" y="14.4" width="7.2" height="6.2" rx="1.5" fill="#FACC15" />
    <path d="M17 17.5h2" stroke="#92400E" strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
);

export const Lab3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path
      d="M14.5 5v9L6.6 26.6C5.2 28.9 6.8 32 9.6 32h16.8c2.8 0 4.4-3.1 3-5.4L21.5 14V5"
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M11.6 21.5h12.8l3 5.2c.8 1.4-.2 3.1-1.8 3.1H10.4c-1.6 0-2.6-1.7-1.8-3.1l3-5.2Z" fill="#F472B6" />
    <path d="M12 5h12" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
    <circle cx="15" cy="26" r="1.7" fill="#FFFFFF" />
    <circle cx="20.5" cy="24.2" r="1.2" fill="#FFFFFF" />
  </Svg>
);

export const Project3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="3.5" y="20" width="14" height="12" rx="2.6" fill="#FFFFFF" />
    <rect x="19" y="20" width="13.5" height="12" rx="2.6" fill="#FDE68A" />
    <rect x="11" y="5.5" width="14" height="12" rx="2.6" fill="#BAE6FD" transform="rotate(-9 18 11.5)" />
    <path d="M7.5 26h6M23 26h5.5" stroke="#4D7C0F" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M15 12.2l6-1" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
  </Svg>
);

export const Output3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <rect x="3" y="6" width="30" height="24" rx="4.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
    <path d="M9 14l4.5 4L9 22" stroke="#4ADE80" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17 23h9" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
  </Svg>
);

export const Start3DIcon: React.FC<IconProps> = (props) => (
  <Svg {...props}>
    <path d="M18 5v26" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M8 7h17l5 4.2-5 4.3H8a1.6 1.6 0 0 1-1.6-1.6V8.6A1.6 1.6 0 0 1 8 7Z" fill="#FDE68A" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
    <path d="M28 18H11l-5 4.2 5 4.3h17a1.6 1.6 0 0 0 1.6-1.6v-5.3A1.6 1.6 0 0 0 28 18Z" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
    <path d="M11.5 31.5h13" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
  </Svg>
);
