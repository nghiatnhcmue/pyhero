import React from 'react';

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="inline-flex items-center gap-2.5 cursor-pointer select-none text-left"
  >
    <span
      className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 transition-colors ${
        checked
          ? 'bg-[#58CC02] border-[#46A302]'
          : 'bg-slate-200 border-slate-300 dark:bg-slate-700 dark:border-slate-600'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform mt-[1px] ${
          checked ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'
        }`}
      />
    </span>
    <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">{label}</span>
  </button>
);
