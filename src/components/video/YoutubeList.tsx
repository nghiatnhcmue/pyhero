import React, { useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { getUnitById } from '../../data/curriculum/index.ts';
import type { YoutubeVideo } from '../../data/videos/youtube.ts';
import { PANEL } from '../games/GameFrame.tsx';
import { Dialog, DialogHeader } from '../ui/Dialog.tsx';

/** Bài giảng trên YouTube. Bấm vào mới tải khung của YouTube, nên trang này không gửi gì tới YouTube trước đó. */
export const YoutubeList: React.FC<{ videos: YoutubeVideo[] }> = ({ videos }) => {
  const [open, setOpen] = useState<YoutubeVideo | null>(null);
  if (videos.length === 0) return null;
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-black">Bài giảng trên YouTube</h2>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Bài giảng của các kênh khác, cần có mạng để xem.
        </p>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {videos.map((video) => (
          <li key={video.id}>
            <button
              type="button"
              onClick={() => setOpen(video)}
              className={`group flex h-full w-full items-center gap-3.5 p-3.5 text-left cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${PANEL}`}
            >
              <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#FF0033] text-white transition-transform group-hover:scale-105">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  Unit {getUnitById(video.unitId)?.number} · {video.minutes} phút
                </span>
                <span className="block text-sm font-black leading-snug">{video.title}</span>
                <span className="block truncate text-xs font-semibold text-slate-600 dark:text-slate-300">{video.channel}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <Dialog label={open.title} onClose={() => setOpen(null)} className="max-w-4xl p-4 sm:p-5 space-y-4">
          <DialogHeader title={open.title} note={open.channel} onClose={() => setOpen(null)} />
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${open.id}?autoplay=1&rel=0&hl=vi`}
            title={open.title}
            className="aspect-video w-full rounded-2xl bg-black"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            // YouTube từ chối phát nếu không biết trang nào đang nhúng
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
          <a
            href={`https://www.youtube.com/watch?v=${open.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 dark:text-sky-300 underline underline-offset-4"
          >
            Mở trên YouTube <ExternalLink className="h-4 w-4" />
          </a>
        </Dialog>
      )}
    </section>
  );
};
