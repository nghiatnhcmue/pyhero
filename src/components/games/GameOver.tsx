import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { RotateCcw } from 'lucide-react';
import { questionPrograms, type GameQuestion } from '../../lib/games/questions.ts';
import { playVictorySound } from '../../lib/sound.ts';
import { useAppStore } from '../../store/useAppStore.tsx';
import { TrophyPodium3DIcon } from '../icons/PyHeroIcons.tsx';
import { CodeOptionText } from '../lesson/ExerciseViews.tsx';
import { StepButton } from '../trace/StepButton.tsx';
import { BibiMascot, type BibiMood } from '../ui/BibiMascot.tsx';
import { DuoButton } from '../ui/DuoButton.tsx';
import { MacCodeWindow } from '../ui/MacCodeWindow.tsx';
import { PANEL, Stars } from './GameFrame.tsx';

export interface MissedQuestion {
  question: GameQuestion;
  /** Phương án đã chọn, null nếu hết giờ */
  picked: number | null;
}

const Answer: React.FC<{ question: GameQuestion; index: number }> = ({ question, index }) =>
  question.mono ? (
    <span className="font-mono">
      <CodeOptionText text={question.options[index]} />
    </span>
  ) : (
    <span>{question.options[index]}</span>
  );

/** Xem lại các câu trả lời sai sau ván chơi */
export const MissedList: React.FC<{ missed: MissedQuestion[] }> = ({ missed }) =>
  missed.length === 0 ? null : (
    <div className={`p-5 space-y-3 ${PANEL}`}>
      <h2 className="text-base font-black">Xem lại {missed.length} câu chưa đúng</h2>
      <div className="space-y-2.5">
        {missed.map(({ question, picked }) => (
          <details
            key={question.id}
            className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-3.5"
          >
            <summary className="cursor-pointer text-sm font-bold text-slate-800 dark:text-slate-100">{question.prompt}</summary>
            <div className="mt-3 space-y-3 text-sm font-semibold">
              {question.code && (
                <MacCodeWindow
                  code={question.code}
                  blankValues={[question.options[question.correctIndex]]}
                  highlightedLine={question.bugLine}
                />
              )}
              {picked !== null && (
                <div className="flex gap-2 text-rose-700 dark:text-rose-300">
                  <span className="shrink-0">Bạn chọn:</span>
                  <Answer question={question} index={picked} />
                </div>
              )}
              <div className="flex gap-2 text-emerald-700 dark:text-emerald-300">
                <span className="shrink-0">Đáp án:</span>
                <Answer question={question} index={question.correctIndex} />
              </div>
              <p className="text-slate-600 dark:text-slate-300">{question.why}</p>
              {question.code && <StepButton programs={() => questionPrograms(question, picked)} />}
            </div>
          </details>
        ))}
      </div>
    </div>
  );

interface GameOverProps {
  title: string;
  mood: BibiMood;
  stats: Array<{ label: string; value: string }>;
  xp?: number;
  isRecord?: boolean;
  stars?: number;
  /** Bắn pháo giấy và nhạc mừng */
  celebrate: boolean;
  replayLabel?: string;
  onReplay: () => void;
  backTo?: string;
  backLabel?: string;
  /** Nút chính khác thay cho "Chơi lại", ví dụ sang màn sau */
  next?: { label: string; onClick: () => void };
  children?: React.ReactNode;
}

/** Bốn ô trở lên thì trên điện thoại xếp thành hai hàng cho khỏi chật */
const COLUMNS: Record<number, string> = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

export const GameOver: React.FC<GameOverProps> = ({
  title,
  mood,
  stats,
  xp,
  isRecord = false,
  stars,
  celebrate,
  replayLabel = 'CHƠI LẠI',
  onReplay,
  backTo = '/games',
  backLabel = 'Trò khác',
  next,
  children,
}) => {
  const navigate = useNavigate();
  const { state } = useAppStore();
  const sound = state.soundEnabled;
  const tiles = [...stats, ...(xp === undefined ? [] : [{ label: 'XP nhận', value: `+${xp}` }])];

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!celebrate) return;
    playVictorySound(sound);
    try {
      void confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    } catch {
      // Máy không vẽ được pháo giấy thì thôi
    }
    // Chỉ ăn mừng một lần khi màn này hiện ra
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-lg mx-auto space-y-5 py-2 sm:py-6">
      <div className={`p-6 sm:p-8 text-center space-y-5 animate-pop ${PANEL}`}>
        <BibiMascot mood={mood} size={112} className="justify-center" />
        <div className="space-y-2">
          {isRecord && (
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3.5 py-1 text-xs font-black text-amber-800 dark:text-amber-300">
              <TrophyPodium3DIcon size={18} place={1} /> Kỷ lục mới của bạn
            </div>
          )}
          <h2 className="text-2xl font-black">{title}</h2>
          {stars !== undefined && <Stars count={stars} size={34} className="justify-center" />}
        </div>
        <div className={`grid gap-2.5 ${COLUMNS[tiles.length] ?? 'grid-cols-2 sm:grid-cols-4'}`}>
          {tiles.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0E1726] p-2.5"
            >
              <div className="text-xl font-black tabular-nums">{s.value}</div>
              <div className="text-2xs font-bold text-slate-500 dark:text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="space-y-3">
          {next && (
            <DuoButton variant="green" size="lg" fullWidth onClick={next.onClick}>
              {next.label}
            </DuoButton>
          )}
          <div className="flex gap-3">
            <DuoButton variant={next ? 'outline' : 'green'} fullWidth onClick={onReplay}>
              <RotateCcw className="h-4 w-4" /> {replayLabel}
            </DuoButton>
            <DuoButton variant="outline" fullWidth onClick={() => navigate(backTo)}>
              {backLabel}
            </DuoButton>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
};
