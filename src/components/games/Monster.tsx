import React from 'react';
import type { MonsterLook } from '../../data/games/bosses.ts';

const SPIKES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const r = i % 2 === 0 ? 48 : 37;
  return `${(60 + Math.cos(angle) * r).toFixed(1)},${(64 + Math.sin(angle) * r).toFixed(1)}`;
}).join(' ');

const Body: React.FC<{ kind: MonsterLook['body'] }> = ({ kind }) => {
  switch (kind) {
    case 'blob':
      return <path d="M18 98C10 64 24 26 60 26s50 38 42 72c-2 8-11 9-16 4-6 6-14 6-19 0-4 4-10 4-14 0-6 6-14 6-19 0-5 5-14 4-16-4Z" />;
    case 'ghost':
      return <path d="M23 62c0-24 16-40 37-40s37 16 37 40v43l-12-9-12 9-13-9-13 9-12-9-12 9V62Z" />;
    case 'box':
      return <rect x="20" y="28" width="80" height="74" rx="18" />;
    case 'spike':
      return <polygon points={SPIKES} />;
    case 'egg':
      return <path d="M60 22c23 0 38 24 38 48 0 20-16 34-38 34S22 90 22 70c0-24 15-48 38-48Z" />;
    case 'cloud':
      return <path d="M34 100c-15 0-24-10-24-23 0-11 7-19 17-22 1-17 15-29 33-29 16 0 29 10 32 25 12 2 20 11 20 24 0 14-10 25-24 25H34Z" />;
  }
};

const Top: React.FC<{ kind: MonsterLook['top']; colors: MonsterLook['colors'] }> = ({ kind, colors: [main, dark] }) => {
  switch (kind) {
    case 'horns':
      return (
        <g fill="#FEF3C7" stroke={dark} strokeWidth="3" strokeLinejoin="round">
          <path d="M38 34C26 31 20 19 22 6c10 2 20 10 24 22Z" />
          <path d="M82 34c12-3 18-15 16-28-10 2-20 10-24 22Z" />
        </g>
      );
    case 'antenna':
      return (
        <g stroke={dark} strokeWidth="3.5" strokeLinecap="round">
          <path d="M46 32L37 13M74 32l9-19" />
          <circle cx="36" cy="10" r="6" fill="#FDE047" />
          <circle cx="84" cy="10" r="6" fill="#FDE047" />
        </g>
      );
    case 'ears':
      return (
        <g fill={main} stroke={dark} strokeWidth="3" strokeLinejoin="round">
          <path d="M28 52L20 14l28 18Z" />
          <path d="M92 52l8-38-28 18Z" />
        </g>
      );
    case 'crown':
      return (
        <path
          d="M36 32L31 9l16 11L60 4l13 16L89 9l-5 23Z"
          fill="#FDE047"
          stroke="#A16207"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      );
    case 'leaf':
      return (
        <g fill="#86EFAC" stroke="#166534" strokeWidth="3" strokeLinejoin="round">
          <path d="M60 30c0-15 9-24 25-24 0 15-9 24-25 24Z" />
          <path d="M60 30c0-11-8-18-21-18 0 11 8 18 21 18Z" />
        </g>
      );
    case 'none':
      return null;
  }
};

const EYES: Record<MonsterLook['eyes'], Array<[x: number, y: number, r: number]>> = {
  1: [[60, 58, 15]],
  2: [
    [45, 58, 11],
    [75, 58, 11],
  ],
  3: [
    [38, 61, 8.5],
    [60, 53, 10],
    [82, 61, 8.5],
  ],
};

const Mouth: React.FC<{ kind: MonsterLook['mouth']; dark: string }> = ({ kind, dark }) => {
  switch (kind) {
    case 'teeth':
      return (
        <>
          <path d="M40 79h40c0 11-9 17-20 17s-20-6-20-17Z" fill={dark} />
          <path d="M44 79h7v6h-7ZM56 79h8v6h-8ZM69 79h7v6h-7Z" fill="#FFFFFF" />
        </>
      );
    case 'smile':
      return <path d="M43 80c9 10 25 10 34 0" stroke={dark} strokeWidth="4.5" strokeLinecap="round" fill="none" />;
    case 'fang':
      return (
        <>
          <path d="M42 80c10 7 26 7 36 0" stroke={dark} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M48 83l3.5 9 4-7.5ZM72 83l-3.5 9-4-7.5Z" fill="#FFFFFF" stroke={dark} strokeWidth="1.5" strokeLinejoin="round" />
        </>
      );
    case 'zig':
      return (
        <path
          d="M40 82l7 6 6.5-6 6.5 6 6.5-6 6.5 6 7-6"
          stroke={dark}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      );
  }
};

/** Trùm vẽ bằng các bộ phận ghép lại */
export const Monster: React.FC<{
  look: MonsterLook;
  size?: number;
  mood?: 'normal' | 'hurt' | 'beaten';
  className?: string;
}> = ({ look, size = 120, mood = 'normal', className = '' }) => {
  const [main, dark, light] = look.colors;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={`${className} ${mood === 'beaten' ? 'grayscale opacity-70' : ''}`}
      aria-hidden="true"
    >
      <ellipse cx="60" cy="111" rx="38" ry="6" fill="#0F172A" opacity="0.18" />
      <Top kind={look.top} colors={look.colors} />
      <g fill={main} stroke={dark} strokeWidth="3.5" strokeLinejoin="round">
        <Body kind={look.body} />
      </g>
      <path d="M36 44c4-7 10-11 17-12" stroke={light} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      {EYES[look.eyes].map(([x, y, r]) =>
        mood === 'normal' ? (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={dark} strokeWidth="2.5" />
            <circle cx={x} cy={y + 1.5} r={r * 0.45} fill="#0F172A" />
            <circle cx={x + r * 0.25} cy={y - r * 0.15} r={r * 0.18} fill="#FFFFFF" />
          </g>
        ) : (
          <path
            key={x}
            d={`M${x - r * 0.6} ${y - r * 0.6}l${r * 1.2} ${r * 1.2}M${x + r * 0.6} ${y - r * 0.6}l${-r * 1.2} ${r * 1.2}`}
            stroke={dark}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ),
      )}
      <Mouth kind={look.mouth} dark={dark} />
    </svg>
  );
};
