import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { X } from 'lucide-react';
import { getExerciseById, getNodeById } from '../data/curriculum/index.ts';
import { apiClient } from '../lib/apiClient.ts';
import {
  calculateLessonXp,
  enqueueMistakeForRetry,
  gradeExercise,
  type LessonAnswer,
  type QueuedLessonItem,
} from '../lib/engine/grader.ts';
import { previewNodeXp } from '../lib/engine/learningState.ts';
import { pickHeartPractice, pickJumpQuiz, pickMistakeDrill } from '../lib/engine/practice.ts';
import {
  HEART_PRACTICE_XP,
  JUMP_PASS_PCT,
  JUMP_PASS_XP,
  MISTAKE_DRILL_XP,
  REPLAY_XP,
  calculateAccuracyPct,
  calculateBossAccuracyPct,
  isReviewDue,
  toDateStr,
} from '../lib/engine/progress.ts';
import { shuffleExercise } from '../lib/engine/shuffle.ts';
import {
  playComboSound,
  playCorrectSound,
  playVictorySound,
  playWrongSound,
} from '../lib/sound.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { Exercise, ParsonsSolutionLine } from '../types/curriculum.ts';
import {
  BoltGem3DIcon,
  Check3DIcon,
  Cross3DIcon,
  Flame3DIcon,
  Heart3DIcon,
  Moon3DIcon,
  NavPractice3DIcon,
  QuestTarget3DIcon,
  Sound3DIcon,
  Sun3DIcon,
  TrophyPodium3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import {
  FillBlankView,
  FixBugView,
  ParsonsView,
  PredictOutputView,
  TokenBuildView,
} from '../components/lesson/ExerciseViews.tsx';
import { CodeBossView } from '../components/lesson/CodeBossView.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../components/ui/MacCodeWindow.tsx';

export type LessonMode = 'node' | 'heart_practice' | 'mistake_drill' | 'jump_quiz';

function toQueue(exercises: Exercise[]): QueuedLessonItem[] {
  return exercises.map((exercise) => ({ exercise: shuffleExercise(exercise), isRetry: false }));
}

const FINISH_LABEL: Record<LessonMode, string> = {
  node: 'HOÀN THÀNH CHẶNG HỌC!',
  heart_practice: 'HỒI +1 TIM THÀNH CÔNG!',
  mistake_drill: 'ĐÃ ÔN XONG LỖI SAI!',
  jump_quiz: 'VƯỢT CẤP THÀNH CÔNG!',
};

interface SessionSummary {
  accuracyPct: number;
  earnedXp: number;
  jumpFailed: boolean;
  bossSolution: { code: string; explanationVi: string } | null;
}

export const LessonPage: React.FC<{ mode?: LessonMode }> = ({ mode = 'node' }) => {
  const { nodeId, unitId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    streakToday,
    toggleTheme,
    toggleSound,
    loseHeart,
    gainHeart,
    recordMistake,
    markMistakePracticedCorrect,
    completeLessonNode,
    awardXp,
    unlockUnitJump,
  } = useAppStore();

  const nodeCtx = useMemo(() => (nodeId ? getNodeById(nodeId) : undefined), [nodeId]);

  const initialQueue = useMemo<QueuedLessonItem[]>(() => {
    const today = toDateStr(new Date());
    switch (mode) {
      case 'node':
        return toQueue(nodeCtx?.node.exercises ?? []);
      case 'jump_quiz':
        return toQueue(unitId ? pickJumpQuiz(unitId, state.completedNodes) : []);
      case 'heart_practice':
        return toQueue(pickHeartPractice(state.mistakes, state.completedNodes, today));
      case 'mistake_drill':
        return toQueue(pickMistakeDrill(state.mistakes, today));
    }
    // Danh sách câu được chốt khi vào bài; tiến độ đổi giữa chừng không được làm bài học khởi động lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, nodeId, unitId]);

  /** Chốt lúc vào bài: ôn trước hạn vẫn được, nhưng không nhận đủ XP */
  const hadDueReviews = useMemo(
    () => Object.values(state.mistakes).some((m) => isReviewDue(m, toDateStr(new Date()))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialQueue],
  );
  const [queue, setQueue] = useState<QueuedLessonItem[]>(initialQueue);
  const [cursor, setCursor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [firstPassCorrect, setFirstPassCorrect] = useState(0);
  const [bossFailedAttempts, setBossFailedAttempts] = useState(0);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [outOfHearts, setOutOfHearts] = useState(false);

  const [blankSelected, setBlankSelected] = useState<string[]>([]);
  const [activeBlankSlot, setActiveBlankSlot] = useState(0);
  const [predictIndex, setPredictIndex] = useState<number | null>(null);
  const [parsonsLines, setParsonsLines] = useState<ParsonsSolutionLine[]>([]);
  const [fixIndex, setFixIndex] = useState<number | null>(null);
  const [tokenIndices, setTokenIndices] = useState<number[]>([]);

  const [feedback, setFeedback] = useState<{
    checked: boolean;
    correct: boolean;
    correctDisplay: string;
    explanationVi: string;
  } | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(false);

  useEffect(() => {
    setQueue(initialQueue);
    setCursor(0);
    setCombo(0);
    setMaxCombo(0);
    setFirstPassCorrect(0);
    setBossFailedAttempts(0);
    setSummary(null);
    setOutOfHearts(false);
    setFeedback(null);
  }, [initialQueue]);

  const currentItem = queue[cursor];
  const currentExercise = currentItem?.exercise;

  const resetInputs = useCallback(() => {
    setBlankSelected([]);
    setActiveBlankSlot(0);
    setPredictIndex(null);
    setParsonsLines([]);
    setFixIndex(null);
    setTokenIndices([]);
    setFeedback(null);
  }, []);

  useEffect(() => {
    resetInputs();
  }, [cursor, initialQueue, resetInputs]);

  const isAnswerReady = useMemo(() => {
    if (!currentExercise) return false;
    switch (currentExercise.type) {
      case 'fill_blank_choice':
        return (
          blankSelected.length === currentExercise.blanksCount &&
          blankSelected.every((v) => Boolean(v))
        );
      case 'predict_output':
        return predictIndex !== null;
      case 'parsons_order':
        return parsonsLines.length === currentExercise.linesPool.length;
      case 'fix_bug':
        return fixIndex !== null;
      case 'token_build':
        return tokenIndices.length > 0;
      case 'code_boss':
        return false;
    }
  }, [currentExercise, blankSelected, predictIndex, parsonsLines, fixIndex, tokenIndices]);

  const handleChooseBlankOption = useCallback(
    (opt: string) => {
      if (!currentExercise || currentExercise.type !== 'fill_blank_choice' || feedback?.checked) return;
      const next = [...blankSelected];
      while (next.length < currentExercise.blanksCount) next.push('');
      next[activeBlankSlot] = opt;
      setBlankSelected(next);
      if (currentExercise.blanksCount === 2 && activeBlankSlot === 0 && !next[1]) {
        setActiveBlankSlot(1);
      }
    },
    [currentExercise, feedback, blankSelected, activeBlankSlot],
  );

  const finishSession = useCallback(
    (accuracyPct: number, finalMaxCombo: number, bossSolution: SessionSummary['bossSolution'] = null) => {
      let xpGain = 0;
      let jumpFailed = false;
      if (mode === 'node' && nodeCtx) {
        const runXp = calculateLessonXp(nodeCtx.node.xpReward, accuracyPct, finalMaxCombo);
        xpGain = previewNodeXp(state, nodeCtx.node.id, runXp);
        completeLessonNode({
          nodeId: nodeCtx.node.id,
          runXp,
          accuracyPct,
          isBoss: nodeCtx.node.kind === 'boss',
        });
      } else if (mode === 'heart_practice') {
        gainHeart(1);
        xpGain = HEART_PRACTICE_XP;
        awardXp(xpGain);
      } else if (mode === 'mistake_drill') {
        xpGain = hadDueReviews ? MISTAKE_DRILL_XP : REPLAY_XP;
        awardXp(xpGain);
      } else if (mode === 'jump_quiz' && unitId) {
        jumpFailed = accuracyPct < JUMP_PASS_PCT;
        if (!jumpFailed) {
          xpGain = JUMP_PASS_XP;
          unlockUnitJump(unitId);
          awardXp(xpGain);
        }
      }

      setSummary({ accuracyPct, earnedXp: xpGain, jumpFailed, bossSolution });
      if (jumpFailed) return;
      playVictorySound(state.soundEnabled);
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 } });
      } catch {
        // ignore in headless
      }
    },
    [mode, nodeCtx, state, completeLessonNode, gainHeart, awardXp, hadDueReviews, unitId, unlockUnitJump],
  );

  const handleCheck = useCallback(() => {
    if (!currentExercise || currentExercise.type === 'code_boss' || feedback?.checked || !isAnswerReady) return;

    let answer: LessonAnswer;
    if (currentExercise.type === 'fill_blank_choice') {
      answer = { type: 'fill_blank_choice', selected: blankSelected };
    } else if (currentExercise.type === 'predict_output') {
      answer = { type: 'predict_output', selectedIndex: predictIndex };
    } else if (currentExercise.type === 'parsons_order') {
      answer = { type: 'parsons_order', lines: parsonsLines };
    } else if (currentExercise.type === 'fix_bug') {
      answer = { type: 'fix_bug', selectedFixIndex: fixIndex };
    } else {
      answer = {
        type: 'token_build',
        tokens: tokenIndices.map((idx) => currentExercise.tokenBank[idx]),
      };
    }

    const res = gradeExercise(currentExercise, answer);

    if (res.correct) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (!currentItem.isRetry) {
        setFirstPassCorrect((c) => c + 1);
      }
      // Làm lại ngay sau khi vừa xem đáp án chưa chứng tỏ đã nhớ, nên không tính là một lần ôn đúng
      if (!currentItem.isRetry) markMistakePracticedCorrect(currentExercise.id);
      if (nextCombo >= 3) {
        playComboSound(state.soundEnabled);
      } else {
        playCorrectSound(state.soundEnabled);
      }
      setFeedback({
        checked: true,
        correct: true,
        correctDisplay: res.correctDisplay,
        explanationVi: currentExercise.explanationVi,
      });
    } else {
      setCombo(0);
      setShakeTrigger(true);
      window.setTimeout(() => setShakeTrigger(false), 380);
      playWrongSound(state.soundEnabled);

      const exLoc = getExerciseById(currentExercise.id);
      if (exLoc) {
        recordMistake({
          exerciseId: currentExercise.id,
          unitId: exLoc.unit.id,
          nodeId: exLoc.node.id,
          conceptTag: currentExercise.conceptTag,
        });
      }

      // Bài kiểm tra vượt cấp chỉ làm một lượt; các chế độ khác phải làm lại đến khi đúng
      if (mode !== 'jump_quiz') {
        setQueue((prev) => enqueueMistakeForRetry(prev, cursor, shuffleExercise(currentExercise)));
      }
      if (mode === 'node') loseHeart();

      setFeedback({
        checked: true,
        correct: false,
        correctDisplay: res.correctDisplay,
        explanationVi: currentExercise.explanationVi,
      });
    }
  }, [
    currentExercise,
    currentItem,
    feedback,
    isAnswerReady,
    blankSelected,
    predictIndex,
    parsonsLines,
    fixIndex,
    tokenIndices,
    combo,
    mode,
    cursor,
    state.soundEnabled,
    markMistakePracticedCorrect,
    recordMistake,
    loseHeart,
  ]);

  const handleNext = useCallback(() => {
    if (outOfHearts) return;
    // Hết tim: học sinh đã đọc xong giải thích của câu vừa sai rồi mới hiện bảng hồi tim
    if (mode === 'node' && feedback && !feedback.correct && state.hearts <= 0) {
      setOutOfHearts(true);
      return;
    }
    if (cursor + 1 >= queue.length) {
      finishSession(calculateAccuracyPct(firstPassCorrect, initialQueue.length), maxCombo);
    } else {
      setCursor((c) => c + 1);
    }
  }, [
    outOfHearts,
    mode,
    feedback,
    state.hearts,
    cursor,
    queue.length,
    finishSession,
    firstPassCorrect,
    initialQueue.length,
    maxCombo,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary || outOfHearts || !currentExercise || currentExercise.type === 'code_boss') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;

      if (!feedback?.checked && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (currentExercise.type === 'fill_blank_choice' && idx < currentExercise.options.length) {
          handleChooseBlankOption(currentExercise.options[idx]);
        } else if (currentExercise.type === 'predict_output' && idx < currentExercise.options.length) {
          setPredictIndex(idx);
        } else if (currentExercise.type === 'fix_bug' && idx < currentExercise.fixOptions.length) {
          setFixIndex(idx);
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (feedback?.checked) {
          handleNext();
        } else if (isAnswerReady) {
          handleCheck();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    summary,
    outOfHearts,
    currentExercise,
    feedback,
    isAnswerReady,
    handleChooseBlankOption,
    handleCheck,
    handleNext,
  ]);

  if (queue.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-7 text-center space-y-4">
          <BibiMascot mood="happy" size={110} className="justify-center" />
          <h1 className="text-xl font-black">Không tìm thấy bài học</h1>
          <DuoButton variant="green" onClick={() => navigate('/')}>
            Quay về Bản đồ học
          </DuoButton>
        </div>
      </div>
    );
  }

  if (summary) {
    const { accuracyPct, earnedXp, jumpFailed, bossSolution } = summary;

    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#F7F9FC] dark:bg-[#0B1220]">
        <div className="max-w-md w-full rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131F2E] p-6 sm:p-8 text-center space-y-5 my-6 shadow-[0_6px_0_#CBD5E1] dark:shadow-[0_6px_0_#090F1A] animate-pop">
          <BibiMascot mood={jumpFailed ? 'encouraging' : 'cheering'} size={124} className="justify-center" />
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-950/60 px-3.5 py-1 text-xs font-black text-amber-800 dark:text-amber-300 mb-2">
              <TrophyPodium3DIcon size={18} place={1} />
              <span>
                {jumpFailed ? `CHƯA ĐỦ ${JUMP_PASS_PCT}% ĐỂ VƯỢT CẤP` : FINISH_LABEL[mode]}
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              {nodeCtx ? nodeCtx.node.title : mode === 'heart_practice' ? 'Phòng luyện Hồi tim' : 'Kết quả bài học'}
            </h1>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 p-3 space-y-1">
              <div className="flex justify-center">
                <BoltGem3DIcon size={22} />
              </div>
              <div className="text-[10px] font-black text-sky-600 dark:text-sky-400">XP NHẬN</div>
              <div className="text-xl font-black text-sky-700 dark:text-sky-200">+{earnedXp}</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 p-3 space-y-1">
              <div className="flex justify-center">
                <QuestTarget3DIcon size={22} />
              </div>
              <div className="text-[10px] font-black text-emerald-600 dark:text-emerald-400">CHÍNH XÁC</div>
              <div className="text-xl font-black text-emerald-700 dark:text-emerald-200">
                {accuracyPct}%
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 p-3 space-y-1">
              <div className="flex justify-center">
                <Flame3DIcon size={22} active />
              </div>
              <div className="text-[10px] font-black text-amber-600 dark:text-amber-400">STREAK</div>
              <div className="text-xl font-black text-amber-700 dark:text-amber-200">{streakToday}</div>
            </div>
          </div>

          {bossSolution && (
            <div className="text-left space-y-3">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{bossSolution.explanationVi}</p>
              <details className="rounded-2xl border-2 border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 p-3">
                <summary className="text-sm font-black text-purple-800 dark:text-purple-200 cursor-pointer">
                  So sánh với lời giải tham khảo
                </summary>
                <MacCodeWindow filename="loi_giai.py" code={bossSolution.code} className="mt-3" />
              </details>
            </div>
          )}

          <DuoButton variant="green" size="lg" fullWidth onClick={() => navigate('/')}>
            TIẾP TỤC HÀNH TRÌNH
          </DuoButton>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((cursor + (feedback?.checked ? 1 : 0)) / queue.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      {/* Top Bar bóng 3D */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#101927]/95 backdrop-blur border-b-2 border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Thoát bài học"
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Thanh tiến độ 3D có vệt phản quang trắng */}
          <div className="flex-1 h-4.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5 shadow-inner">
            <div
              className="relative h-full bg-[#58CC02] rounded-full transition-all duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            >
              <div className="h-1.5 mx-2 mt-0.5 rounded-full bg-white/35" />
            </div>
          </div>

          {combo >= 2 && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-2.5 py-1 text-xs font-black text-amber-800 dark:text-amber-300 animate-pop">
              <Flame3DIcon size={16} active />
              <span>Combo x{combo}</span>
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi sáng/tối"
            className="p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
          >
            {state.theme === 'dark' ? <Sun3DIcon size={18} /> : <Moon3DIcon size={18} />}
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-label="Bật tắt âm thanh"
            className="p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
          >
            <Sound3DIcon size={18} muted={!state.soundEnabled} />
          </button>

          <div className="flex items-center gap-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-200 dark:border-rose-800 shadow-[0_2px_0_#FECDD3] dark:shadow-[0_2px_0_#881337] px-3 py-1 text-xs font-black text-rose-600 dark:text-rose-300">
            <Heart3DIcon size={18} filled={state.hearts > 0} />
            <span>{state.hearts}</span>
          </div>
        </div>
      </header>

      {/* Main Exercise Area */}
      <main className={`flex-1 w-full max-w-3xl mx-auto px-4 py-6 pb-40 ${shakeTrigger ? 'animate-shake' : ''}`}>
        {currentExercise && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-xl bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
                {currentExercise.type === 'fill_blank_choice' && 'Điền vào chỗ trống'}
                {currentExercise.type === 'predict_output' && 'Dự đoán kết quả'}
                {currentExercise.type === 'parsons_order' && 'Sắp xếp & Thụt lề code'}
                {currentExercise.type === 'fix_bug' && 'Bắt lỗi Python'}
                {currentExercise.type === 'token_build' && 'Ghép câu lệnh'}
                {currentExercise.type === 'code_boss' && 'Thử thách Ải Boss'}
              </span>
              {currentItem.isRetry && (
                <span className="rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-3 py-1 text-[11px] font-black text-amber-800 dark:text-amber-300">
                  Ôn lại câu vừa sai
                </span>
              )}
            </div>

            {currentExercise.type !== 'code_boss' && (
              <BibiMascot
                mood={feedback?.checked ? (feedback.correct ? 'cheering' : 'encouraging') : 'thinking'}
                size={84}
                bubbleText={currentExercise.prompt}
              />
            )}

            {currentExercise.type === 'fill_blank_choice' && (
              <FillBlankView
                exercise={currentExercise}
                selected={blankSelected}
                activeSlot={activeBlankSlot}
                locked={Boolean(feedback?.checked)}
                onSelectSlot={setActiveBlankSlot}
                onChooseOption={handleChooseBlankOption}
              />
            )}

            {currentExercise.type === 'predict_output' && (
              <PredictOutputView
                exercise={currentExercise}
                selectedIndex={predictIndex}
                locked={Boolean(feedback?.checked)}
                onSelectIndex={setPredictIndex}
              />
            )}

            {currentExercise.type === 'parsons_order' && (
              <ParsonsView
                exercise={currentExercise}
                lines={parsonsLines}
                locked={Boolean(feedback?.checked)}
                onChange={setParsonsLines}
              />
            )}

            {currentExercise.type === 'fix_bug' && (
              <FixBugView
                exercise={currentExercise}
                selectedFixIndex={fixIndex}
                locked={Boolean(feedback?.checked)}
                onSelectFix={setFixIndex}
              />
            )}

            {currentExercise.type === 'token_build' && (
              <TokenBuildView
                exercise={currentExercise}
                selectedIndices={tokenIndices}
                locked={Boolean(feedback?.checked)}
                onChangeIndices={setTokenIndices}
              />
            )}

            {currentExercise.type === 'code_boss' && (
              <CodeBossView
                exercise={currentExercise}
                nodeId={nodeCtx?.node.id || 'boss'}
                onBossPassed={({ code, passedTests, totalTests }) => {
                  if (state.studentSession && nodeCtx) {
                    void apiClient
                      .studentSubmitBoss(state.studentSession.token, {
                        nodeId: nodeCtx.node.id,
                        code,
                        passedTests,
                        totalTests,
                        passed: true,
                      })
                      .catch(() => {});
                  }
                  finishSession(calculateBossAccuracyPct(bossFailedAttempts), 1, {
                    code: currentExercise.solutionCode,
                    explanationVi: currentExercise.explanationVi,
                  });
                }}
                onBossFailedAttempt={({ code, passedTests, totalTests }) => {
                  playWrongSound(state.soundEnabled);
                  setBossFailedAttempts((n) => n + 1);
                  if (state.studentSession && nodeCtx) {
                    void apiClient
                      .studentSubmitBoss(state.studentSession.token, {
                        nodeId: nodeCtx.node.id,
                        code,
                        passedTests,
                        totalTests,
                        passed: false,
                      })
                      .catch(() => {});
                  }
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* Bottom Action / Feedback Drawer */}
      {currentExercise && currentExercise.type !== 'code_boss' && (
        <div
          className={`fixed bottom-0 inset-x-0 z-30 border-t-2 transition-colors ${
            feedback?.checked
              ? feedback.correct
                ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/95 dark:border-emerald-700'
                : 'bg-rose-50 border-rose-300 dark:bg-rose-950/95 dark:border-rose-700'
              : 'bg-white/95 border-slate-200 dark:bg-[#101927]/95 dark:border-slate-800'
          }`}
        >
          <div className="max-w-3xl mx-auto px-4 py-4.5 space-y-3">
            {feedback?.checked ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  {feedback.correct ? (
                    <Check3DIcon size={44} className="shrink-0" />
                  ) : (
                    <Cross3DIcon size={44} className="shrink-0" />
                  )}
                  <div className="space-y-1">
                    <div
                      className={`font-black text-base ${
                        feedback.correct
                          ? 'text-emerald-800 dark:text-emerald-200'
                          : 'text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      {feedback.correct ? 'Chính xác tuyệt đối!' : 'Chưa đúng rồi, xem giải thích nhé:'}
                    </div>
                    {!feedback.correct && feedback.correctDisplay && (
                      <div className="text-xs font-bold bg-white/80 dark:bg-slate-900/80 rounded-xl px-3 py-1.5 text-rose-900 dark:text-rose-200 border border-rose-200 dark:border-rose-800">
                        Đáp án đúng:
                        <pre className="font-mono whitespace-pre-wrap break-words">{feedback.correctDisplay}</pre>
                      </div>
                    )}
                    <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                      {feedback.explanationVi}
                    </p>
                  </div>
                </div>
                <DuoButton
                  variant={feedback.correct ? 'green' : 'red'}
                  size="lg"
                  onClick={handleNext}
                  className="sm:min-w-[170px]"
                >
                  TIẾP TỤC
                </DuoButton>
              </div>
            ) : (
              <DuoButton
                variant="green"
                size="lg"
                fullWidth
                disabled={!isAnswerReady}
                onClick={handleCheck}
              >
                KIỂM TRA
              </DuoButton>
            )}
          </div>
        </div>
      )}

      {/* Modal Hết Tim */}
      {outOfHearts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="max-w-md w-full rounded-3xl border-2 border-rose-300 dark:border-rose-800 bg-white dark:bg-[#131F2E] p-6 text-center space-y-4 shadow-2xl animate-pop">
            <BibiMascot mood="encouraging" size={114} className="justify-center" />
            <div className="flex justify-center gap-1.5">
              {Array.from({ length: 5 }, (_, i) => (
                <Heart3DIcon key={i} size={26} filled={false} />
              ))}
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Bạn đã hết 5 Tim rồi!</h2>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Đừng lo! Hãy vào <strong>Phòng luyện Hồi tim</strong> ôn nhanh 5 câu để nhận ngay +1 Tim và tiếp tục chinh phục Python.
            </p>
            <div className="space-y-3 pt-1">
              <DuoButton
                variant="green"
                size="lg"
                fullWidth
                onClick={() => navigate('/practice/hearts')}
              >
                <NavPractice3DIcon size={22} /> LUYỆN TẬP HỒI TIM NGAY (+1 TIM)
              </DuoButton>
              <DuoButton variant="outline" fullWidth onClick={() => navigate('/')}>
                Quay về Bản đồ học
              </DuoButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
