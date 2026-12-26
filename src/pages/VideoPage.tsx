import React, { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Code2 } from 'lucide-react';
import { getUnitById } from '../data/curriculum/index.ts';
import { VIDEO_LESSONS } from '../data/videos/index.ts';
import videoTraces from '../data/videos/traces.json';
import type { VideoLesson } from '../data/videos/types.ts';
import { finishVideo } from '../lib/engine/activity.ts';
import { playgroundLink } from '../lib/playground/shareLink.ts';
import { playVictorySound } from '../lib/sound.ts';
import type { Trace } from '../lib/trace.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import { buildTimeline } from '../lib/video/timeline.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import { PANEL } from '../components/games/GameFrame.tsx';
import { NavBank3DIcon } from '../components/icons/PyHeroIcons.tsx';
import { Boss3DIcon } from '../components/icons/GameIcons.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { VideoPlayer } from '../components/video/VideoPlayer.tsx';
import { NotFoundPage } from './NotFoundPage.tsx';
import { videoTint, videoUnitLabel } from './VideosPage.tsx';

const TRACES = videoTraces as unknown as Record<string, Trace>;

const Watch: React.FC<{ lesson: VideoLesson; next?: VideoLesson }> = ({ lesson, next }) => {
  const navigate = useNavigate();
  const { state, changeActivity } = useAppStore();
  const timeline = useMemo(() => buildTimeline(lesson, TRACES), [lesson]);
  const [xp, setXp] = useState<number | null>(null);
  const unit = lesson.unitId ? getUnitById(lesson.unitId) : undefined;
  const programs = lesson.scenes.flatMap((scene) => (scene.kind === 'code' ? [scene] : []));

  usePageTitle(lesson.title);

  const onFinished = () => {
    playVictorySound(state.soundEnabled);
    setXp(changeActivity((activity, today) => finishVideo(activity, lesson.id, today)));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => navigate(lesson.unitId ? `/videos?unit=${lesson.unitId}` : '/videos')}
          className="inline-flex items-center gap-1.5 py-2 -my-2 text-sm font-bold text-sky-700 dark:text-sky-300 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Tất cả video {unit && `của Unit ${unit.number}`}
        </button>
        <h1 className="text-xl sm:text-2xl font-black">{lesson.title}</h1>
      </div>

      <VideoPlayer
        lesson={lesson}
        timeline={timeline}
        traces={TRACES}
        unitLabel={videoUnitLabel(lesson)}
        tint={videoTint(lesson)}
        onFinished={onFinished}
      >
        <div className="space-y-1">
          <p className="text-2xl font-black">Hết video rồi!</p>
          {xp !== null && xp > 0 && <p className="text-base font-black text-amber-300">+{xp} XP</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {unit && (
            <DuoButton variant="green" onClick={() => navigate(`/#${unit.id}`)}>
              VÀO BÀI HỌC UNIT {unit.number}
            </DuoButton>
          )}
          {next && (
            <DuoButton variant="blue" onClick={() => navigate(`/videos/${next.id}`)}>
              Video tiếp theo
            </DuoButton>
          )}
        </div>
      </VideoPlayer>

      <div className="grid gap-5 md:grid-cols-2 items-start">
        {programs.length > 0 && (
          <section className={`p-5 space-y-3 ${PANEL}`}>
            <h2 className="text-base font-black">Tự chạy thử code trong video</h2>
            <ul className="space-y-2.5">
              {programs.map((scene) => (
                <li key={scene.title}>
                  <button
                    type="button"
                    onClick={() => navigate(playgroundLink(scene.code, scene.stdin, scene.ioFile))}
                    className="flex w-full items-center gap-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3.5 py-2.5 text-left text-sm font-bold cursor-pointer hover:border-sky-400"
                  >
                    <Code2 className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-300" />
                    {scene.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className={`p-5 space-y-3 ${PANEL}`}>
          <h2 className="text-base font-black">Xem xong thì làm gì?</h2>
          <div className="space-y-2.5">
            {next && (
              <button
                type="button"
                onClick={() => navigate(`/videos/${next.id}`)}
                className="w-full rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] px-3.5 py-2.5 text-left cursor-pointer hover:border-sky-400"
              >
                <span className="block text-xs font-bold text-slate-500 dark:text-slate-400">Video tiếp theo</span>
                <span className="block text-sm font-black">{next.title}</span>
              </button>
            )}
            {unit && (
              <div className="grid grid-cols-2 gap-2.5">
                <DuoButton variant="outline" onClick={() => navigate(`/bank?unit=${unit.id}`)}>
                  <NavBank3DIcon size={18} /> Kho bài
                </DuoButton>
                <DuoButton variant="outline" onClick={() => navigate(`/games/boss?unit=${unit.id}`)}>
                  <Boss3DIcon size={18} /> Đấu trùm
                </DuoButton>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export const VideoPage: React.FC = () => {
  const { videoId } = useParams();
  const at = VIDEO_LESSONS.findIndex((v) => v.id === videoId);
  if (at < 0) return <NotFoundPage />;
  // Sang video khác thì trình phát bắt đầu lại từ đầu
  return <Watch key={VIDEO_LESSONS[at].id} lesson={VIDEO_LESSONS[at]} next={VIDEO_LESSONS[at + 1]} />;
};
