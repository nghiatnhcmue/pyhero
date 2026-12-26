import React from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useReadAloud, type VoiceLang } from '../../lib/voice.ts';

/** Nút nghe đọc một đoạn chữ, bấm lần nữa thì dừng. Máy không có giọng đọc thứ tiếng đó thì không hiện. */
export const ReadAloudButton: React.FC<{
  text: string;
  lang?: VoiceLang;
  label: string;
  /** Chỉ hiện biểu tượng loa */
  iconOnly?: boolean;
}> = ({ text, lang = 'vi', label, iconOnly = false }) => {
  const { available, isReading, toggle } = useReadAloud(text, lang);
  if (!available) return null;
  const Icon = isReading ? Square : Volume2;
  const shown = isReading ? 'Dừng đọc' : label;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={iconOnly ? shown : undefined}
      title={iconOnly ? shown : undefined}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 text-xs font-black cursor-pointer ${iconOnly ? 'p-2' : 'px-3 py-1.5'} ${
        isReading
          ? 'border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726] text-sky-700 dark:text-sky-300'
      }`}
    >
      <Icon className={`h-4 w-4 ${isReading ? 'fill-current' : ''}`} />
      {!iconOnly && shown}
    </button>
  );
};
