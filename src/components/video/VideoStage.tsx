import React, { useEffect, useMemo, useRef } from 'react';
import { Check, FileText } from 'lucide-react';
import type { VideoLesson, VideoScene } from '../../data/videos/types.ts';
import { seededRng, shuffled } from '../../lib/engine/shuffle.ts';
import type { TraceState } from '../../lib/trace.ts';
import { CodePane } from '../trace/CodePane.tsx';
import { ConsoleText } from '../trace/ConsoleText.tsx';
import { MemoryView } from '../trace/MemoryView.tsx';
import { AnswerGrid } from '../games/QuestionCard.tsx';
import { BibiMascot } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';

const Screen: React.FC<{ label: string; text: string; tone?: 'screen' | 'file'; children?: React.ReactNode }> = ({
  label,
  text,
  tone = 'screen',
  children = text || ' ',
}) => {
  const box = useRef<HTMLPreElement | null>(null);
  // In nhiều dòng thì luôn thấy dòng mới nhất, giống cửa sổ chạy chương trình
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [text]);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-black/50">
      <div className="flex items-center gap-1.5 border-b border-slate-700 px-3 py-1 text-2xs font-bold text-slate-400">
        {tone === 'file' && <FileText className="h-3.5 w-3.5" />}
        {label}
      </div>
      <pre
        ref={box}
        className={`min-h-9 max-h-[6.75rem] @4xl:max-h-44 overflow-auto px-3 py-1.5 font-mono text-[0.8125rem] @4xl:text-base leading-6 ${
          tone === 'file' ? 'text-sky-200' : 'text-emerald-300'
        }`}
      >
        {children}
      </pre>
    </div>
  );
};

const CodeBody: React.FC<{
  scene: Extract<VideoScene, { kind: 'code' }>;
  states: TraceState[];
  /** Nội dung tệp kết quả, có khi chương trình ghi tệp */
  outFile?: string;
  /** Lỗi làm chương trình dừng hẳn */
  crash?: string;
  prints: boolean;
  typed: number;
  step: number;
  focus: readonly [number, number] | null;
}> = ({ scene, states, outFile, crash, prints, typed, step, focus }) => {
  const state = step >= 0 ? states[step] : null;
  const finished = step === states.length - 1;
  const memory = useRef<HTMLDivElement | null>(null);
  // Hàm gọi lồng nhau: khung đang chạy nằm dưới cùng, luôn cuộn tới đó
  useEffect(() => {
    if (memory.current && state && state.frames.length > 1) memory.current.scrollTop = memory.current.scrollHeight;
  }, [state]);
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 @2xl:grid @2xl:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] @2xl:gap-5">
      <div className="flex max-h-[55%] min-h-0 shrink-0 flex-col gap-3 @2xl:max-h-none">
        <CodePane
          code={scene.code}
          typed={typed}
          line={state && !focus ? state.line : null}
          failed={Boolean(state?.raised)}
          focus={focus}
          large
          className="min-h-0 shrink"
        />
        {scene.ioFile && <Screen label={`${scene.ioFile}.INP`} text={scene.stdin ?? ''} tone="file" />}
        <div className="hidden @2xl:block">
          <Output {...{ scene, state, finished, outFile, crash, prints }} />
        </div>
      </div>
      <div ref={memory} className="min-h-0 min-w-0 flex-1 space-y-3 overflow-y-auto">
        <MemoryView state={state} previous={states[step - 1]} look={scene.look} />
        <div className="@2xl:hidden">
          <Output {...{ scene, state, finished, outFile, crash, prints }} />
        </div>
      </div>
    </div>
  );
};

const Output: React.FC<{
  scene: Extract<VideoScene, { kind: 'code' }>;
  state: TraceState | null;
  finished: boolean;
  outFile?: string;
  crash?: string;
  prints: boolean;
}> = ({ scene, state, finished, outFile, crash, prints }) => (
  <div className="space-y-2">
    {prints && (
      <Screen label="Màn hình" text={state?.stdout ?? ''}>
        {state?.stdout ? <ConsoleText state={state} /> : ' '}
      </Screen>
    )}
    {outFile !== undefined && finished && <Screen label={`${scene.ioFile}.OUT`} text={outFile} tone="file" />}
    {crash && finished && (
      <pre className="overflow-x-auto rounded-xl border border-rose-500 bg-rose-950/70 px-3 py-2 font-mono text-[0.8125rem] @3xl:text-base text-rose-200">
        {crash}
      </pre>
    )}
  </div>
);

const QuizNote: React.FC<{ right: boolean; why: string; onContinue: () => void }> = ({ right, why, onContinue }) => {
  const box = useRef<HTMLDivElement | null>(null);
  // Trên điện thoại, lời giải thích nằm dưới bốn phương án nên phải cuộn tới
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);
  return (
    <div ref={box} className="flex flex-wrap items-center justify-between gap-3 animate-pop">
      <p className="max-w-xl text-sm @3xl:text-base font-bold">
        {right ? 'Đúng rồi! ' : 'Chưa đúng. '}
        {why}
      </p>
      <DuoButton variant="green" onClick={onContinue}>
        XEM TIẾP
      </DuoButton>
    </div>
  );
};

const QuizBody: React.FC<{
  scene: Extract<VideoScene, { kind: 'quiz' }>;
  /** Số thứ tự của phương án đã chọn trong scene.options */
  answer: number | null;
  onAnswer: (index: number) => void;
  onContinue: () => void;
}> = ({ scene, answer, onAnswer, onContinue }) => {
  // Kịch bản luôn viết đáp án đúng trước. Trộn theo câu hỏi nên xem lại vẫn thấy đúng thứ tự đó.
  const order = useMemo(() => shuffled(scene.options.map((_, i) => i), seededRng(scene.question + scene.code)), [scene]);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h2 className="text-lg @3xl:text-2xl font-black">{scene.question}</h2>
      {scene.code && <CodePane code={scene.code} />}
      <AnswerGrid
        options={order.map((i) => scene.options[i])}
        mono={scene.mono ?? Boolean(scene.code)}
        picked={answer === null ? null : order.indexOf(answer)}
        correct={answer === null ? null : order.indexOf(scene.correct)}
        locked={answer !== null}
        onPick={(at) => onAnswer(order[at])}
      />
      {answer === null ? (
        <button
          type="button"
          onClick={onContinue}
          className="text-sm font-bold text-slate-300 underline underline-offset-4 cursor-pointer"
        >
          Bỏ qua câu hỏi
        </button>
      ) : (
        <QuizNote right={answer === scene.correct} why={scene.why} onContinue={onContinue} />
      )}
    </div>
  );
};

interface VideoStageProps {
  lesson: VideoLesson;
  scene: VideoScene;
  /** "Unit 4" hoặc "Dùng PyHero" */
  unitLabel: string;
  /** Màu nền cảnh mở đầu, theo màu Unit */
  tint: string;
  states: TraceState[] | null;
  outFile?: string;
  crash?: string;
  typed: number;
  step: number;
  shown: number;
  focus: readonly [number, number] | null;
  answer: number | null;
  onAnswer: (index: number) => void;
  onContinue: () => void;
}

/** Hình của video ở một thời điểm */
export const VideoStage: React.FC<VideoStageProps> = React.memo(
  ({ lesson, scene, unitLabel, tint, states, outFile, crash, typed, step, shown, focus, answer, onAnswer, onContinue }) => {
    switch (scene.kind) {
      case 'intro':
        return (
          <div className={`absolute inset-0 flex items-center justify-center overflow-hidden bg-gradient-to-br ${tint} p-6`}>
            <span
              aria-hidden="true"
              className="absolute -bottom-6 right-2 select-none font-mono text-[7rem] @3xl:text-[13rem] font-black leading-none text-white/10"
            >
              {'{py}'}
            </span>
            <div className="relative flex flex-col items-center gap-4 text-center text-white @2xl:flex-row @2xl:gap-8 @2xl:text-left">
              <BibiMascot mood="happy" size={132} />
              <div className="space-y-2 animate-pop">
                <p className="inline-block rounded-full bg-black/25 px-3.5 py-1 text-sm font-black">{unitLabel}</p>
                <h2 className="max-w-xl text-3xl @3xl:text-5xl font-black leading-tight">{lesson.title}</h2>
                <p className="max-w-lg text-sm @3xl:text-lg font-bold text-white/90">{lesson.summary}</p>
              </div>
            </div>
          </div>
        );
      case 'points':
        return (
          <div className="space-y-4 @3xl:space-y-6">
            <h2 className="text-xl @3xl:text-3xl font-black">{scene.title}</h2>
            <ol className="space-y-2.5 @3xl:space-y-3.5">
              {scene.points.slice(0, shown).map((point, i) => (
                <li
                  key={i}
                  className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 px-4 py-2.5 transition-opacity duration-300 ${
                    i === shown - 1 ? 'border-sky-400 bg-sky-950/60 animate-pop' : 'border-slate-700 bg-slate-900/60 opacity-75'
                  }`}
                >
                  <span className="text-sm @3xl:text-xl font-bold">{point.text}</span>
                  {point.code && (
                    <code className="rounded-lg bg-black/50 px-2.5 py-1 text-[0.8125rem] @3xl:text-base font-bold text-amber-200 whitespace-pre-wrap">
                      {point.code}
                    </code>
                  )}
                </li>
              ))}
            </ol>
          </div>
        );
      case 'code':
        return (
          <CodeBody
            scene={scene}
            states={states!}
            outFile={outFile}
            crash={crash}
            prints={Boolean(states!.at(-1)?.stdout)}
            typed={typed}
            step={step}
            focus={focus}
          />
        );
      case 'quiz':
        return <QuizBody {...{ scene, answer, onAnswer, onContinue }} />;
      case 'recap':
        return (
          <div className="flex h-full flex-col items-center justify-center gap-5 @2xl:flex-row @2xl:gap-10">
            <BibiMascot mood="cheering" size={132} />
            <div className="space-y-4">
              <h2 className="text-xl @3xl:text-3xl font-black">Nhớ nhé</h2>
              <ul className="space-y-3">
                {scene.points.map((point) => (
                  <li key={point} className="flex max-w-xl gap-3 text-sm @3xl:text-xl font-bold leading-snug">
                    <span className="mt-0.5 h-6 w-6 shrink-0 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check className="h-4 w-4" strokeWidth={3.5} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
    }
  },
);
VideoStage.displayName = 'VideoStage';
