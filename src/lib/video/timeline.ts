import type { RunTo, VideoLesson, VideoScene } from '../../data/videos/types.ts';
import { expandTrace, finishesLine, type Trace, type TraceState } from '../trace.ts';

/** Tốc độ đọc phụ đề, ký tự mỗi giây */
const READ_SPEED = 15;
const TYPE_SPEED = 24;
const MIN_BEAT_SECONDS = 2.4;
/** Nghỉ một nhịp sau mỗi câu */
const PAUSE_SECONDS = 0.7;
/** Phần của một nhịp dành cho hoạt hình; phần còn lại để đọc nốt câu và nhìn kết quả */
const ACTION_SHARE = 0.75;

/** Ít bước thì đi chậm để kịp nhìn, nhiều bước thì lướt nhanh dần */
const runSeconds = (steps: number): number =>
  Math.min(steps * 0.8, 2.4 + Math.min(steps, 10) * 0.3 + Math.max(0, steps - 10) * 0.12);

export interface Beat {
  scene: number;
  start: number;
  length: number;
  say: string;
  /** Số ký tự code đã gõ lúc đầu và lúc cuối nhịp */
  typed: [from: number, to: number];
  /** Bước chạy đang hiện lúc đầu và lúc cuối nhịp; -1 là chưa chạy */
  step: [from: number, to: number];
  /** Phần đầu của hoạt hình dành cho gõ code; gõ xong mới chạy */
  typeShare: number;
  focus: readonly [number, number] | null;
  /** Số ý đã hiện trong cảnh liệt kê */
  shown: number;
}

export interface Timeline {
  beats: Beat[];
  seconds: number;
  /** Trạng thái từng bước chạy của mỗi cảnh code, theo thứ tự cảnh */
  states: Array<TraceState[] | null>;
}

export const traceId = (lessonId: string, scene: number): string => `${lessonId}:${scene}`;

/** Vị trí bước ứng với RunTo, tính từ bước đang đứng */
export function runTarget(states: readonly TraceState[], from: number, to: RunTo): number {
  if (to === 'end') return states.length - 1;
  const [line, times] = typeof to === 'object' ? to : [to, 1];
  let left = times;
  for (let i = from + 1; i < states.length; i++) {
    const hit =
      line === 'call'
        ? states[i].frames.length > (states[i - 1]?.frames.length ?? 1)
        : line === 'return'
          ? states[i].returned !== undefined
          : states[i].line === line && finishesLine(states, i);
    if (hit && --left === 0) return i;
  }
  throw new Error(`Không chạy tới được ${JSON.stringify(to)} từ bước ${from}`);
}

/** Số ký tự tính tới hết dòng thứ n */
function charsToLine(code: string, lines: number): number {
  return code.split('\n').slice(0, lines).join('\n').length;
}

type Draft = Omit<Beat, 'start' | 'length' | 'scene' | 'typeShare'>;

function draftBeats(scene: VideoScene, states: TraceState[] | null): Draft[] {
  const still = { typed: [0, 0] as [number, number], step: [-1, -1] as [number, number], focus: null, shown: 0 };
  switch (scene.kind) {
    case 'intro':
      return [{ ...still, say: scene.say }];
    case 'points':
      return scene.points.map((p, i) => ({ ...still, say: p.say, shown: i + 1 }));
    case 'quiz':
      return [{ ...still, say: scene.question }];
    case 'recap':
      return [{ ...still, say: scene.say, shown: scene.points.length }];
    case 'code': {
      const typesCode = scene.beats.some((b) => b.type !== undefined);
      let typed = typesCode ? 0 : scene.code.length;
      let step = -1;
      return scene.beats.map((beat) => {
        const from = { typed, step };
        if (beat.type !== undefined) typed = charsToLine(scene.code, beat.type);
        if (beat.run !== undefined) step = runTarget(states!, step, beat.run);
        const focus = typeof beat.focus === 'number' ? ([beat.focus, beat.focus] as const) : (beat.focus ?? null);
        return { say: beat.say, typed: [from.typed, typed], step: [from.step, step], focus, shown: 0 };
      });
    }
  }
}

function timed(draft: Draft, scene: VideoScene): Pick<Beat, 'length' | 'typeShare'> {
  const reading = draft.say.length / READ_SPEED;
  const typing = (draft.typed[1] - draft.typed[0]) / TYPE_SPEED;
  const running = runSeconds(draft.step[1] - draft.step[0]);
  const listing = scene.kind === 'recap' ? draft.shown * 1.1 : 0;
  return {
    length: Math.max(MIN_BEAT_SECONDS, reading, (typing + running) / ACTION_SHARE, listing) + PAUSE_SECONDS,
    typeShare: typing === 0 ? 0 : typing / (typing + running),
  };
}

export function buildTimeline(lesson: VideoLesson, traces: Readonly<Record<string, Trace>>): Timeline {
  const states = lesson.scenes.map((scene, i) => {
    if (scene.kind !== 'code') return null;
    const trace = traces[traceId(lesson.id, i)];
    if (!trace) throw new Error(`${traceId(lesson.id, i)}: chưa có vết chạy, hãy chạy npm run build-traces`);
    return expandTrace(trace);
  });
  let start = 0;
  const beats = lesson.scenes.flatMap((scene, i) =>
    draftBeats(scene, states[i]).map((draft): Beat => {
      const beat = { ...draft, ...timed(draft, scene), scene: i, start };
      start += beat.length;
      return beat;
    }),
  );
  return { beats, seconds: start, states };
}

export interface VideoFrame {
  beat: number;
  /** 0–1 trong nhịp này */
  progress: number;
  typed: number;
  step: number;
  shown: number;
}

/** Hình ở giây thứ t. Chỉ phụ thuộc vào t nên tua tới đâu cũng đúng. */
export function frameAt(timeline: Timeline, t: number): VideoFrame {
  const { beats } = timeline;
  let index = beats.length - 1;
  while (index > 0 && beats[index].start > t) index -= 1;
  const beat = beats[index];
  const progress = Math.max(0, Math.min(1, (t - beat.start) / beat.length));
  const action = Math.min(1, progress / ACTION_SHARE);
  const [typedFrom, typedTo] = beat.typed;
  const [stepFrom, stepTo] = beat.step;
  const steps = stepTo - stepFrom;
  const typing = beat.typeShare === 0 ? 1 : Math.min(1, action / beat.typeShare);
  const running = beat.typeShare === 1 ? 0 : (action - beat.typeShare) / (1 - beat.typeShare);
  return {
    beat: index,
    progress,
    typed: Math.round(typedFrom + (typedTo - typedFrom) * typing),
    // Bước đầu tiên hiện ngay khi tới lượt chạy
    step: running < 0 ? stepFrom : stepFrom + Math.min(steps, Math.floor(running * steps) + 1),
    shown: beat.shown,
  };
}

export const clockText = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
