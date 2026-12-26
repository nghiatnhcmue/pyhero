import React from 'react';
import { Clock, FileText, RotateCcw, Trash2 } from 'lucide-react';

export interface PlaygroundHistoryItem {
  id: string;
  time: string;
  filename: string;
  ok: boolean;
  durationMs: number;
  code: string;
  stdin: string;
  ioFile: string;
  useFileMode: boolean;
  stdout: string;
}

interface PlaygroundHistoryPanelProps {
  items: PlaygroundHistoryItem[];
  onRestore: (item: PlaygroundHistoryItem) => void;
  onClear: () => void;
}

export const PlaygroundHistoryPanel: React.FC<PlaygroundHistoryPanelProps> = ({
  items,
  onRestore,
  onClear,
}) => {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-1.5">
        <Clock className="h-8 w-8 mx-auto text-slate-400" />
        <p className="text-xs font-black text-slate-700 dark:text-slate-200">Chưa có lịch sử chạy</p>
        <p className="text-2xs font-semibold text-slate-500 dark:text-slate-400">
          20 lần chạy gần nhất sẽ tự động lưu tại đây để bạn khôi phục bất kỳ lúc nào.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-2xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {items.length} / 20 lần chạy gần nhất
        </span>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-2xs font-bold text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
        >
          <Trash2 className="h-3 w-3" /> Xóa lịch sử
        </button>
      </div>

      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${item.ok ? 'bg-emerald-500' : 'bg-rose-500'}`}
                />
                <span className="font-mono text-xs font-black text-slate-800 dark:text-slate-100 truncate">
                  {item.filename}
                </span>
                {item.useFileMode && item.ioFile && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 text-2xs font-black text-amber-800 dark:text-amber-200 shrink-0">
                    <FileText className="h-2.5 w-2.5" /> {item.ioFile}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-2xs font-bold text-slate-500 dark:text-slate-400">
                  {item.durationMs} ms • {item.time}
                </span>
                <button
                  type="button"
                  onClick={() => onRestore(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-2 py-1.5 text-2xs font-black text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Khôi phục
                </button>
              </div>
            </div>
            <pre className="rounded-lg bg-[#0F172A] px-2.5 py-1.5 font-mono text-2xs text-slate-300 line-clamp-2 overflow-hidden whitespace-pre-wrap">
              {item.code.trim() || '(trống)'}
            </pre>
            {item.stdout && (
              <p className="font-mono text-2xs text-emerald-700 dark:text-emerald-400 truncate">
                → {item.stdout.trim().split('\n')[0]}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
