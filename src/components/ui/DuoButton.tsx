import React from 'react';

export type DuoVariant = 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'slate' | 'outline';

const VARIANT_CLASSES: Record<DuoVariant, string> = {
  green:
    'bg-[#58CC02] hover:bg-[#61E002] text-white [text-shadow:0_1px_1px_#2F6B00] border-[#46A302] shadow-[0_4px_0_#46A302] hover:shadow-[0_5px_0_#46A302] active:shadow-[0_1px_0_#46A302]',
  blue:
    'bg-[#1CB0F6] hover:bg-[#38BDF8] text-white [text-shadow:0_1px_1px_#075985] border-[#0284C7] shadow-[0_4px_0_#0284C7] hover:shadow-[0_5px_0_#0284C7] active:shadow-[0_1px_0_#0284C7]',
  amber:
    'bg-[#FF9600] hover:bg-[#FFA929] text-white [text-shadow:0_1px_1px_#92400E] border-[#D97706] shadow-[0_4px_0_#D97706] hover:shadow-[0_5px_0_#D97706] active:shadow-[0_1px_0_#D97706]',
  red:
    'bg-[#FF4B4B] hover:bg-[#FF6464] text-white [text-shadow:0_1px_1px_#991B1B] border-[#DC2626] shadow-[0_4px_0_#DC2626] hover:shadow-[0_5px_0_#DC2626] active:shadow-[0_1px_0_#DC2626]',
  purple:
    'bg-[#9333EA] hover:bg-[#A855F7] text-white border-[#7E22CE] shadow-[0_4px_0_#7E22CE] hover:shadow-[0_5px_0_#7E22CE] active:shadow-[0_1px_0_#7E22CE]',
  slate:
    'bg-slate-200 hover:bg-slate-300 text-slate-800 border-slate-300 shadow-[0_4px_0_#94A3B8] active:shadow-[0_1px_0_#94A3B8] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700 dark:shadow-[0_4px_0_#090F1A]',
  outline:
    'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-[0_4px_0_#CBD5E1] hover:shadow-[0_5px_0_#CBD5E1] active:shadow-[0_1px_0_#CBD5E1] dark:bg-[#131F2E] dark:hover:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:shadow-[0_4px_0_#090F1A] dark:active:shadow-[0_1px_0_#090F1A]',
};

interface DuoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DuoVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const DuoButton: React.FC<DuoButtonProps> = ({
  variant = 'green',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...rest
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs rounded-xl'
      : size === 'lg'
        ? 'px-6 py-3.5 text-base rounded-2xl'
        : 'px-4.5 py-2.5 text-sm rounded-xl';

  const motionClass = disabled
    ? 'opacity-50 cursor-not-allowed grayscale-[30%]'
    : 'cursor-pointer hover:-translate-y-[1px] active:translate-y-[3px]';

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-extrabold tracking-wide transition-all duration-100 select-none border-2 ${VARIANT_CLASSES[variant]} ${sizeClass} ${fullWidth ? 'w-full' : ''} ${motionClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
