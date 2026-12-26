import React, { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Play } from 'lucide-react';
import { CURRICULUM_UNITS, getUnitById } from '../data/curriculum/index.ts';
import { VIDEO_LESSONS } from '../data/videos/index.ts';
import videoTraces from '../data/videos/traces.json';
import type { VideoLesson } from '../data/videos/types.ts';
import { YOUTUBE_VIDEOS } from '../data/videos/youtube.ts';
import { tokenizePython, TOKEN_CLASSES } from '../lib/editor/pythonHighlight.ts';
import type { Trace } from '../lib/trace.ts';
import { buildTimeline, clockText } from '../lib/video/timeline.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { MeterBar, PANEL } from '../components/games/GameFrame.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { YoutubeList } from '../components/video/YoutubeList.tsx';

const TRACES = videoTraces as unknown as Record<string, Trace>;
const GUIDE_TINT = 'from-emerald-700 to-sky-700';

export const videoTint = (lesson: VideoLesson): string =>
  (lesson.unitId && getUnitById(lesson.unitId)?.theme.bgClass) || GUIDE_TINT;
export const videoUnitLabel = (lesson: VideoLesson): string =>
  lesson.unitId ? `Unit ${getUnitById(lesson.unitId)?.number}` : 'Dùng PyHero';

/** Ảnh bìa: vài dòng code đầu tiên của video trên nền màu của Unit */
const Thumbnail: React.FC<{ lesson: VideoLesson; seconds: number; watched: boolean }> = ({ lesson, seconds, watched }) => {
  const scene = lesson.scenes.find((s) => s.kind === 'code');
  const lines = scene?.kind === 'code' ? tokenizePython(scene.code.split('\n').slice(0, 6).join('\n')) : [];
  return (
    <span className={`relative block aspect-video overflow-hidden rounded-2xl bg-gradient-to-br ${videoTint(lesson)}`}>
      {lines.length > 0 ? (
        <span className="absolute left-[9%] top-[14%] h-full w-full rounded-tl-xl bg-[#0F172A] p-3 font-mono text-2xs leading-5 shadow-xl">
          {lines.map((tokens, i) => (
            <span key={i} className="block whitespace-pre">
              {tokens.length === 0 && ' '}
              {tokens.map((t, k) => (
                <span key={k} className={TOKEN_CLASSES[t.kind]}>
                  {t.text}
                </span>
              ))}
            </span>
          ))}
        </span>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center">
          <BibiMascot mood="happy" size={96} />
        </span>
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-slate-950/10 transition-colors group-hover:bg-slate-950/30">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_4px_0_rgba(0,0,0,0.3)] transition-transform group-hover:scale-110">
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </span>
      </span>
      <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-2 py-0.5 text-xs font-bold tabular-nums text-white">
        {clockText(seconds)}
      </span>
      {watched && (
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2 py-0.5 text-xs font-black text-white">
          <Check className="h-3.5 w-3.5" strokeWidth={3.5} /> Đã xem
        </span>
      )}
    </span>
  );
};

export const VideosPage: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { state } = useAppStore();
  const watched = state.activity.videos;
  const unitId = CURRICULUM_UNITS.some((u) => u.id === params.get('unit')) ? params.get('unit') : null;
  const seconds = useMemo(
    () => new Map(VIDEO_LESSONS.map((lesson) => [lesson.id, buildTimeline(lesson, TRACES).seconds])),
    [],
  );
  const lessons = VIDEO_LESSONS.filter((v) => !unitId || v.unitId === unitId);
  const done = VIDEO_LESSONS.filter((v) => watched[v.id]).length;

  return (
    <div className="space-y-6">
      <div className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5 ${PANEL}`}>
        <BibiMascot
          mood="happy"
          size={88}
          className="flex-1"
          bubbleText="Mỗi video vài phút: code được gõ dần, chạy từng dòng và bạn thấy biến đổi giá trị ngay trên màn hình."
        />
        <div className="sm:w-60 space-y-2">
          <div className="flex items-center justify-between text-xs font-black">
            <span>Video đã xem</span>
            <span className="tabular-nums">
              {done}/{VIDEO_LESSONS.length}
            </span>
          </div>
          <MeterBar value={done / VIDEO_LESSONS.length} label="Video đã xem" color="bg-[#58CC02]" className="h-3.5" />
          <select
            value={unitId ?? ''}
            onChange={(e) => setParams(e.target.value ? { unit: e.target.value } : {}, { replace: true })}
            aria-label="Chọn Unit"
            className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1726] px-3 py-2 text-sm font-bold"
          >
            <option value="">Tất cả Unit</option>
            {CURRICULUM_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                Unit {u.number}: {u.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            onClick={() => navigate(`/videos/${lesson.id}`)}
            className={`group flex flex-col gap-3 p-3 text-left cursor-pointer transition-transform hover:-translate-y-1 active:translate-y-0.5 ${PANEL}`}
          >
            <Thumbnail lesson={lesson} seconds={seconds.get(lesson.id)!} watched={Boolean(watched[lesson.id])} />
            <span className="block space-y-0.5 px-1.5 pb-1.5">
              <span className="block text-xs font-extrabold text-slate-500 dark:text-slate-400">{videoUnitLabel(lesson)}</span>
              <span className="block text-base font-black leading-snug">{lesson.title}</span>
              <span className="block text-sm font-semibold text-slate-600 dark:text-slate-300">{lesson.summary}</span>
            </span>
          </button>
        ))}
      </div>

      <YoutubeList videos={YOUTUBE_VIDEOS.filter((v) => !unitId || v.unitId === unitId)} />
    </div>
  );
};
