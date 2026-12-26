import React from 'react';
import { BibiMascot, type BibiMood } from './BibiMascot.tsx';

/** Một thông báo chiếm cả màn hình, dùng khi chưa có gì để học. Các nút đặt bên trong. */
export const FullScreenNotice: React.FC<{
  mood: BibiMood;
  title: string;
  note?: string;
  children?: React.ReactNode;
}> = ({ mood, title, note, children }) => (
  <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
    <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
      <BibiMascot mood={mood} size={104} className="justify-center" />
      <h1 className="text-xl font-black text-slate-900 dark:text-white">{title}</h1>
      {note && <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{note}</p>}
      <div className="flex flex-wrap justify-center gap-2.5">{children}</div>
    </div>
  </div>
);

export const FullScreenLoading: React.FC<{ text: string }> = ({ text }) => (
  <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
    <BibiMascot mood="thinking" size={100} bubbleText={text} />
  </div>
);
