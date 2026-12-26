import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { VideoLesson } from '../../data/videos/types.ts';
import { playCorrectSound, playWrongSound } from '../../lib/sound.ts';
import type { Trace } from '../../lib/trace.ts';
import { clockText, frameAt, traceId, type Timeline } from '../../lib/video/timeline.ts';
import { useVietnameseVoice } from '../../lib/voice.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { VideoStage } from './VideoStage.tsx';

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
const TICK_MS = 66;
/** Giọng đọc chậm hơn dự tính thì chờ thêm, nhưng không quá chừng này giây */
const MAX_VOICE_WAIT = 8;
/** Phải xem ít nhất chừng này phần video thì mới tính là đã xem */
const WATCHED_SHARE = 0.7;

interface VideoPlayerProps {
  lesson: VideoLesson;
  timeline: Timeline;
  traces: Readonly<Record<string, Trace>>;
  unitLabel: string;
  tint: string;
  /** Gọi một lần khi xem tới cuối */
  onFinished: () => void;
  /** Các nút hiện khi xem xong */
  children: React.ReactNode;
}

const ToolButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', ...rest }) => (
  <button
    type="button"
    className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl px-2 text-slate-200 hover:bg-white/10 cursor-pointer ${className}`}
    {...rest}
  />
);

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  lesson,
  timeline,
  traces,
  unitLabel,
  tint,
  onFinished,
  children,
}) => {
  const { state } = useAppStore();
  const voice = useVietnameseVoice();
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [voiceOn, setVoiceOn] = useState(false);
  const [big, setBig] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [skipped, setSkipped] = useState<number[]>([]);
  const [ended, setEnded] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const watched = useRef(new Set<number>());
  const reported = useRef(false);
  const heldFor = useRef(0);

  const frame = frameAt(timeline, time);
  const beat = timeline.beats[frame.beat];
  const scene = lesson.scenes[beat.scene];
  const trace = traces[traceId(lesson.id, beat.scene)];
  const started = time > 0 || playing;
  const waiting = scene.kind === 'quiz' && answers[beat.scene] === undefined && !skipped.includes(beat.scene);

  const live = useRef({ time, playing, speed, waiting });
  live.current = { time, playing, speed, waiting };

  const seek = useCallback(
    (to: number) => {
      setEnded(false);
      setTime(Math.max(0, Math.min(timeline.seconds, to)));
    },
    [timeline],
  );

  const goToBeat = (index: number) => seek(timeline.beats[Math.max(0, Math.min(timeline.beats.length - 1, index))].start + 0.01);

  const finish = useCallback(() => {
    setPlaying(false);
    setEnded(true);
    if (reported.current || watched.current.size < timeline.beats.length * WATCHED_SHARE) return;
    reported.current = true;
    onFinished();
  }, [onFinished, timeline]);

  // Đồng hồ: chạy theo thời gian thật, dừng ở câu hỏi và chờ giọng đọc xong câu
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      // Tab bị ẩn lâu thì không nhảy vọt một đoạn
      const passed = Math.min(0.5, (now - last) / 1000);
      last = now;
      const { time: t, speed: rate, waiting: asking } = live.current;
      if (asking) return;
      const index = frameAt(timeline, t).beat;
      watched.current.add(index);
      const end = timeline.beats[index].start + timeline.beats[index].length;
      let next = t + passed * rate;
      if (next >= end && voice.isSpeaking() && heldFor.current < MAX_VOICE_WAIT) {
        heldFor.current += passed;
        next = end - 0.01;
      } else if (next >= end) {
        heldFor.current = 0;
      }
      if (next >= timeline.seconds) {
        setTime(timeline.seconds);
        finish();
      } else {
        setTime(next);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [playing, timeline, voice, finish]);

  // Đọc câu của nhịp hiện tại
  useEffect(() => {
    if (playing && voiceOn && voice.available) voice.speak(beat.say, speed);
    else voice.stop();
    heldFor.current = 0;
    // Đổi tốc độ giữa câu thì từ câu sau mới áp dụng
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, voiceOn, voice, beat]);

  const continueFromQuiz = useCallback(() => {
    const { beats } = timeline;
    const index = frameAt(timeline, live.current.time).beat;
    setSkipped((s) => [...s, beats[index].scene]);
    const next = beats[index].start + beats[index].length;
    if (next >= timeline.seconds) finish();
    else {
      setTime(next + 0.01);
      setPlaying(true);
    }
  }, [timeline, finish]);

  const toggle = useCallback(() => {
    if (ended) {
      seek(0);
      setPlaying(true);
      return;
    }
    if (live.current.playing && live.current.waiting) continueFromQuiz();
    else setPlaying(!live.current.playing);
  }, [ended, seek, continueFromQuiz]);

  const toggleBig = useCallback(() => {
    const next = !big;
    setBig(next);
    // iPhone không cho phần tử thường chiếm trọn màn hình, khi đó khung video vẫn phủ kín trang
    if (next) void root.current?.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, [big]);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setBig(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || target.closest('input:not([type=range]), textarea, select')) return;
      const index = frameAt(timeline, live.current.time).beat;
      // Đang đứng ở một nút thì phím cách bấm nút đó
      if ((e.key === ' ' && !target.closest('button')) || e.key === 'k') toggle();
      else if (e.key === 'ArrowRight') goToBeat(index + 1);
      else if (e.key === 'ArrowLeft') goToBeat(index - 1);
      else if (e.key === 'f') toggleBig();
      else if (e.key === 'Escape' && big) toggleBig();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onAnswer = useCallback(
    (index: number) => {
      const at = timeline.beats[frameAt(timeline, live.current.time).beat].scene;
      const quiz = lesson.scenes[at];
      if (quiz.kind !== 'quiz') return;
      (index === quiz.correct ? playCorrectSound : playWrongSound)(state.soundEnabled);
      setAnswers((a) => (a[at] === undefined ? { ...a, [at]: index } : a));
      setPlaying(false);
    },
    [lesson, timeline, state.soundEnabled],
  );

  const sceneStarts = useMemo(
    () => timeline.beats.filter((b, i) => i > 0 && b.scene !== timeline.beats[i - 1].scene).map((b) => b.start),
    [timeline],
  );

  return (
    <div className="space-y-4">
      <div
        ref={root}
        className={`dark @container flex flex-col overflow-hidden bg-[#0B1220] text-slate-100 [color-scheme:dark] [&_*]:[scrollbar-width:thin] ${
          big ? 'fixed inset-0 z-50 m-0' : 'rounded-3xl border-2 border-slate-800 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#090F1A]'
        }`}
      >
        <div
          className={`relative flex flex-col ${big ? 'min-h-0 flex-1' : 'h-[clamp(24rem,calc(100dvh-20.5rem),34rem)] @2xl:h-auto @2xl:min-h-[27rem] @2xl:aspect-video'}`}
          role="region"
          aria-label={`Video: ${lesson.title}`}
        >
          <div className="relative min-h-0 flex-1 overflow-y-auto p-4 @3xl:p-7">
            {scene.kind === 'code' && (
              <h2 className="mb-3 text-sm @3xl:text-lg font-black text-sky-300">{scene.title}</h2>
            )}
            <div className={scene.kind === 'code' ? 'h-[calc(100%-2.5rem)]' : scene.kind === 'recap' ? 'min-h-full' : ''}>
              <VideoStage
                lesson={lesson}
                scene={scene}
                unitLabel={unitLabel}
                tint={tint}
                states={timeline.states[beat.scene]}
                outFile={trace?.file}
                crash={trace?.error?.text}
                typed={frame.typed}
                step={frame.step}
                shown={frame.shown}
                focus={beat.focus}
                answer={answers[beat.scene] ?? null}
                onAnswer={onAnswer}
                onContinue={continueFromQuiz}
              />
            </div>
          </div>
          {!started ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="flex min-h-16 @3xl:min-h-20 items-center justify-center gap-3 bg-black/60 text-base @3xl:text-xl font-black cursor-pointer after:absolute after:inset-0"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-900">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
              Xem video
            </button>
          ) : (
            scene.kind !== 'quiz' && (
              <p className="flex min-h-16 @3xl:min-h-20 items-center justify-center bg-black/60 px-5 py-2.5 text-center text-sm @2xl:text-base @4xl:text-xl font-bold leading-snug">
                {beat.say}
              </p>
            )
          )}
          {ended && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-[#0B1220]/95 p-5 text-center animate-pop">
              {children}
              <button
                type="button"
                onClick={toggle}
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-300 underline underline-offset-4 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> Xem lại từ đầu
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-slate-800 bg-[#101927] px-3 pt-2 pb-1.5">
          <div className="relative">
            <input
              type="range"
              min={0}
              max={timeline.seconds}
              step={0.1}
              value={time}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Tua video"
              aria-valuetext={clockText(time)}
              className="relative z-10 block w-full accent-emerald-500 cursor-pointer"
            />
            {sceneStarts.map((start) => (
              <span
                key={start}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 z-20 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300"
                style={{ left: `${(start / timeline.seconds) * 100}%` }}
              />
            ))}
          </div>
          <div className="flex items-center gap-0.5 @md:gap-1">
            <ToolButton onClick={toggle} aria-label={playing ? 'Tạm dừng' : 'Phát'}>
              {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
            </ToolButton>
            <ToolButton onClick={() => goToBeat(frame.beat - 1)} aria-label="Câu trước">
              <SkipBack className="h-5 w-5" />
            </ToolButton>
            <ToolButton onClick={() => goToBeat(frame.beat + 1)} aria-label="Câu sau">
              <SkipForward className="h-5 w-5" />
            </ToolButton>
            <span className="px-1.5 text-xs font-bold tabular-nums text-slate-300">
              {clockText(time)} / {clockText(timeline.seconds)}
            </span>
            <span className="flex-1" />
            {voice.available && (
              <ToolButton
                onClick={() => setVoiceOn(!voiceOn)}
                aria-pressed={voiceOn}
                aria-label={voiceOn ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
                title={voiceOn ? 'Tắt giọng đọc' : 'Bật giọng đọc'}
              >
                {voiceOn ? <Volume2 className="h-5 w-5 text-emerald-300" /> : <VolumeX className="h-5 w-5" />}
              </ToolButton>
            )}
            <ToolButton
              onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
              aria-label={`Tốc độ ${speed}, bấm để đổi`}
              title="Tốc độ"
              className="text-xs font-black tabular-nums"
            >
              {String(speed).replace('.', ',')}×
            </ToolButton>
            <ToolButton onClick={toggleBig} aria-label={big ? 'Thu nhỏ' : 'Phóng to'} title={big ? 'Thu nhỏ' : 'Phóng to'}>
              {big ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
            </ToolButton>
          </div>
        </div>
      </div>

      <details className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] px-5 py-3.5">
        <summary className="cursor-pointer py-1 text-sm font-black">Lời thoại, bấm vào câu nào thì xem lại từ câu đó</summary>
        <ol className="mt-3 max-h-80 space-y-0.5 overflow-y-auto">
          {timeline.beats.map((b, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => goToBeat(i)}
                aria-current={i === frame.beat ? 'true' : undefined}
                className={`flex w-full gap-3 rounded-xl px-2.5 py-1.5 text-left text-sm font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 ${
                  i === frame.beat ? 'bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200' : ''
                }`}
              >
                <span className="w-9 shrink-0 tabular-nums text-slate-500 dark:text-slate-400">{clockText(b.start)}</span>
                {b.say}
              </button>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
};
