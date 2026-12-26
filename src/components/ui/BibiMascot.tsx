import React, { useState } from 'react';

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
  className?: string;
}

export const BibiMascot: React.FC<BibiMascotProps> = ({
  mood = 'happy',
  size = 76,
  bubbleText,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const src = BIBI_MOOD_SRC[mood];

  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      <div className="relative shrink-0 flex flex-col items-center">
        {!imgError ? (
          <img
            src={src}
            alt={`Rắn Bibi (${mood})`}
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
            aria-label="Rắn Bibi"
          >
            <circle cx="40" cy="40" r="28" fill="#58CC02" stroke="#0F172A" strokeWidth="3" />
            <text x="40" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
              Bibi
            </text>
          </svg>
        )}

        <div
          style={{ width: Math.round(size * 0.65) }}
          className="h-2 -mt-1.5 rounded-full bg-slate-900/15 dark:bg-black/40 blur-[2px]"
        />
      </div>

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
          <p className="text-sm sm:text-[0.9375rem] font-bold text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line">
            {bubbleText}
          </p>
        </div>
      )}
    </div>
  );
};
