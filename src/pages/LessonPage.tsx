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
import { previewItemXp, previewNodeXp } from '../lib/engine/learningState.ts';
import { pickHeartPractice, pickJumpQuiz, pickMistakeDrill } from '../lib/engine/practice.ts';
import {
  HEART_PRACTICE_XP,
  JUMP_PASS_PCT,
  JUMP_PASS_XP,
  MISTAKE_DRILL_XP,
  REPLAY_XP,
  averageScorePct,
  calculateBossAccuracyPct,
  isReviewDue,
  itemXp,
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
import type { Exercise, ExerciseLevel, ParsonsSolutionLine } from '../types/curriculum.ts';
import {
  Check3DIcon,
  Cross3DIcon,
  Flame3DIcon,
  Heart3DIcon,
  Moon3DIcon,
  NavPractice3DIcon,
  Sound3DIcon,
  Sun3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import {
  ChoiceView,
  FillBlankView,
  FixBugView,
  ParsonsView,
  TokenBuildView,
} from '../components/lesson/ExerciseViews.tsx';
import { CodeBossView, type CodeSubmission } from '../components/lesson/CodeBossView.tsx';
import { LessonSummary, type LessonSummaryData } from '../components/lesson/LessonSummary.tsx';
import { TheoryIntro } from '../components/lesson/TheoryIntro.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { MacCodeWindow } from '../components/ui/MacCodeWindow.tsx';

export type LessonMode = 'node' | 'heart_practice' | 'mistake_drill' | 'jump_quiz' | 'set';

/** Một nhóm bài lấy từ Kho hoặc từ bài thầy cô giao */
export interface LessonSet {
  title: string;
  items: Array<{ exercise: Exercise; level: ExerciseLevel }>;
  /** Trang quay về khi xong hoặc thoát */
  backTo: string;
  /** Bài thầy cô giao thì không cho xem lời giải khi chưa làm được */
  isAssignment: boolean;
}

function toQueue(exercises: Exercise[]): QueuedLessonItem[] {
  return exercises.map((exercise) => ({ exercise: shuffleExercise(exercise), isRetry: false }));
}

const FINISH_LABEL: Record<LessonMode, string> = {
  node: 'HOÀN THÀNH CHẶNG HỌC!',
  heart_practice: 'HỒI +1 TIM THÀNH CÔNG!',
  mistake_drill: 'ĐÃ ÔN XONG LỖI SAI!',
  jump_quiz: 'VƯỢT CẤP THÀNH CÔNG!',
  set: 'ĐÃ LÀM XONG LƯỢT NÀY!',
};

const TYPE_LABEL: Record<Exercise['type'], string> = {
  fill_blank_choice: 'Điền vào chỗ trống',
  predict_output: 'Dự đoán kết quả',
  multiple_choice: 'Trắc nghiệm',
  parsons_order: 'Sắp xếp & Thụt lề code',
  fix_bug: 'Bắt lỗi Python',
  token_build: 'Ghép câu lệnh',
  code_boss: 'Viết code',
};

export const LessonPage: React.FC<{ mode?: LessonMode; set?: LessonSet }> = ({ mode = 'node', set }) => {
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
    recordItemAttempt,
    awardXp,
    unlockUnitJump,
  } = useAppStore();

  const nodeCtx = useMemo(() => (nodeId ? getNodeById(nodeId) : undefined), [nodeId]);
  const introCards = useMemo(() => {
    const ids = mode === 'node' ? (nodeCtx?.node.introCardIds ?? []) : [];
    return (nodeCtx?.unit.handbook ?? []).filter((card) => ids.includes(card.id));
  }, [mode, nodeCtx]);
  const backTo = set?.backTo ?? '/';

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
      case 'set':
        return toQueue(set?.items.map((item) => item.exercise) ?? []);
    }
    // Danh sách câu được chốt khi vào bài; tiến độ đổi giữa chừng không được làm bài học khởi động lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, nodeId, unitId, set]);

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
  /** Điểm từng câu: câu nhanh 0 hoặc 100 theo lần trả lời đầu, bài code 60–100 theo số lần nộp */
  const [scores, setScores] = useState<Record<string, number>>({});
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [setXp, setSetXp] = useState(0);
  const [failedSubmissions, setFailedSubmissions] = useState(0);
  const [summary, setSummary] = useState<LessonSummaryData | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);

  const [blankSelected, setBlankSelected] = useState<string[]>([]);
  const [activeBlankSlot, setActiveBlankSlot] = useState(0);
  const [choiceIndex, setChoiceIndex] = useState<number | null>(null);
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
    setScores({});
    setPassedIds([]);
    setSetXp(0);
    setSummary(null);
    setIntroDone(false);
    setOutOfHearts(false);
    setFeedback(null);
  }, [initialQueue]);

  const currentItem = queue[cursor];
  const currentExercise = currentItem?.exercise;

  const resetInputs = useCallback(() => {
    setBlankSelected([]);
    setActiveBlankSlot(0);
    setChoiceIndex(null);
    setFailedSubmissions(0);
    setParsonsLines([]);
    setFixIndex(null);
    setTokenIndices([]);
    setFeedback(null);
  }, []);

  useEffect(() => {
    resetInputs();
    window.scrollTo({ top: 0 });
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
      case 'multiple_choice':
        return choiceIndex !== null;
      case 'parsons_order':
        return parsonsLines.length === currentExercise.linesPool.length;
      case 'fix_bug':
        return fixIndex !== null;
      case 'token_build':
        return tokenIndices.length > 0;
      case 'code_boss':
        return false;
    }
  }, [currentExercise, blankSelected, choiceIndex, parsonsLines, fixIndex, tokenIndices]);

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
    (finalScores: Record<string, number>, bossSolution: LessonSummaryData['solution'] = null) => {
      const accuracyPct = averageScorePct(initialQueue.map((item) => finalScores[item.exercise.id] ?? 0));
      let earnedXp = 0;
      let failed = false;
      if (mode === 'node' && nodeCtx) {
        const runXp = calculateLessonXp(nodeCtx.node.xpReward, accuracyPct, maxCombo);
        earnedXp = previewNodeXp(state, nodeCtx.node.id, runXp);
        completeLessonNode({
          nodeId: nodeCtx.node.id,
          runXp,
          accuracyPct,
          isBoss: nodeCtx.node.kind === 'boss',
        });
      } else if (mode === 'heart_practice') {
        gainHeart(1);
        earnedXp = HEART_PRACTICE_XP;
        awardXp(earnedXp);
      } else if (mode === 'mistake_drill') {
        earnedXp = hadDueReviews ? MISTAKE_DRILL_XP : REPLAY_XP;
        awardXp(earnedXp);
      } else if (mode === 'jump_quiz' && unitId) {
        failed = accuracyPct < JUMP_PASS_PCT;
        if (!failed) {
          earnedXp = JUMP_PASS_XP;
          unlockUnitJump(unitId);
          awardXp(earnedXp);
        }
      } else if (mode === 'set') {
        // XP của Kho đã cộng ngay khi làm đạt từng bài
        earnedXp = setXp;
        failed = passedIds.length === 0;
      }

      setSummary({
        title:
          nodeCtx?.node.title ?? set?.title ?? (mode === 'heart_practice' ? 'Phòng luyện Hồi tim' : 'Kết quả bài học'),
        badge:
          mode === 'jump_quiz' && failed
            ? `CHƯA ĐỦ ${JUMP_PASS_PCT}% ĐỂ VƯỢT CẤP`
            : mode === 'set' && failed
              ? 'LẦN SAU LÀM TIẾP NHÉ!'
              : FINISH_LABEL[mode],
        failed,
        earnedXp,
        scoreLabel: mode === 'set' ? 'BÀI ĐẠT' : 'CHÍNH XÁC',
        score: mode === 'set' ? `${passedIds.length}/${initialQueue.length}` : `${accuracyPct}%`,
        solution: bossSolution,
      });
      if (failed) return;
      playVictorySound(state.soundEnabled);
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 } });
      } catch {
        // ignore in headless
      }
    },
    [
      mode,
      nodeCtx,
      set,
      state,
      initialQueue,
      maxCombo,
      setXp,
      passedIds.length,
      completeLessonNode,
      gainHeart,
      awardXp,
      hadDueReviews,
      unitId,
      unlockUnitJump,
    ],
  );

  /** Lưu kết quả từng bài. Chỉ bài trong Kho được cộng XP riêng, chặng học tính XP cho cả chặng. */
  const recordAttempt = useCallback(
    (exercise: Exercise, passed: boolean, submission?: CodeSubmission) => {
      if (mode !== 'set' && mode !== 'node') return;
      const level = set?.items.find((item) => item.exercise.id === exercise.id)?.level;
      const attempt = {
        itemId: exercise.id,
        passed,
        passedTests: submission?.passedTests ?? (passed ? 1 : 0),
        totalTests: submission?.totalTests ?? 1,
        code: submission?.code,
        xp: mode === 'set' ? itemXp(exercise.type === 'code_boss', level ?? 1) : 0,
      };
      setSetXp((xp) => xp + previewItemXp(state, attempt));
      if (passed) setPassedIds((ids) => (ids.includes(exercise.id) ? ids : [...ids, exercise.id]));
      recordItemAttempt(attempt);
    },
    [mode, set, state, recordItemAttempt],
  );

  const handleCheck = useCallback(() => {
    if (!currentExercise || currentExercise.type === 'code_boss' || feedback?.checked || !isAnswerReady) return;

    let answer: LessonAnswer;
    if (currentExercise.type === 'fill_blank_choice') {
      answer = { type: 'fill_blank_choice', selected: blankSelected };
    } else if (currentExercise.type === 'predict_output' || currentExercise.type === 'multiple_choice') {
      answer = { type: currentExercise.type, selectedIndex: choiceIndex };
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
    recordAttempt(currentExercise, res.correct);

    if (res.correct) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (!currentItem.isRetry) {
        setScores((prev) => ({ ...prev, [currentExercise.id]: 100 }));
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
    choiceIndex,
    parsonsLines,
    fixIndex,
    tokenIndices,
    recordAttempt,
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
      finishSession(scores);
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
    scores,
  ]);

  const handleCodePassed = (submission: CodeSubmission) => {
    if (currentExercise?.type !== 'code_boss') return;
    const nextScores = { ...scores, [currentExercise.id]: calculateBossAccuracyPct(failedSubmissions) };
    setScores(nextScores);
    recordAttempt(currentExercise, true, submission);
    if (nodeCtx?.node.kind === 'boss') {
      submitBossToClass(submission, true);
      finishSession(nextScores, {
        code: currentExercise.solutionCode,
        explanationVi: currentExercise.explanationVi,
      });
      return;
    }
    playCorrectSound(state.soundEnabled);
    setFeedback({
      checked: true,
      correct: true,
      correctDisplay: '',
      explanationVi: currentExercise.explanationVi,
    });
  };

  const handleCodeFailed = (submission: CodeSubmission) => {
    if (!currentExercise) return;
    playWrongSound(state.soundEnabled);
    setFailedSubmissions((n) => n + 1);
    recordAttempt(currentExercise, false, submission);
    if (nodeCtx?.node.kind === 'boss') submitBossToClass(submission, false);
  };

  const submitBossToClass = ({ code, passedTests, totalTests }: CodeSubmission, passed: boolean) => {
    if (!state.studentSession || !nodeCtx) return;
    void apiClient
      .studentSubmitBoss(state.studentSession.token, {
        nodeId: nodeCtx.node.id,
        code,
        passedTests,
        totalTests,
        passed,
      })
      .catch(() => {});
  };

  const showIntro = introCards.length > 0 && !introDone;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (summary || outOfHearts || showIntro || !currentExercise || currentExercise.type === 'code_boss') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') return;

      if (!feedback?.checked && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (currentExercise.type === 'fill_blank_choice' && idx < currentExercise.options.length) {
          handleChooseBlankOption(currentExercise.options[idx]);
        } else if (
          (currentExercise.type === 'predict_output' || currentExercise.type === 'multiple_choice') &&
          idx < currentExercise.options.length
        ) {
          setChoiceIndex(idx);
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
    showIntro,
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
          <DuoButton variant="green" onClick={() => navigate(backTo)}>
            Quay lại
          </DuoButton>
        </div>
      </div>
    );
  }

  if (summary) {
    return (
      <LessonSummary
        {...summary}
        streak={streakToday}
        continueLabel={mode === 'set' ? 'TIẾP TỤC' : 'TIẾP TỤC HÀNH TRÌNH'}
        onContinue={() => navigate(backTo)}
      />
    );
  }

  const savedCode = currentExercise && mode === 'set' ? state.itemResults[currentExercise.id]?.code : undefined;
  const progressPct = Math.round(((cursor + (feedback?.checked ? 1 : 0)) / queue.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1220] text-slate-900 dark:text-slate-100">
      {/* Top Bar bóng 3D */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-[#101927]/95 backdrop-blur border-b-2 border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(backTo)}
            aria-label="Thoát bài học"
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Thanh tiến độ 3D có vệt phản quang trắng */}
          <div className="flex-1 h-4.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden p-0.5 shadow-inner">
            <div
              className="relative h-full bg-[#58CC02] rounded-full transition-all duration-300"
              style={{ width: `${showIntro ? 4 : Math.max(8, progressPct)}%` }}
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

      {showIntro && nodeCtx ? (
        <TheoryIntro unit={nodeCtx.unit} node={nodeCtx.node} cards={introCards} onStart={() => setIntroDone(true)} />
      ) : (
        <>
          {/* Main Exercise Area */}
          <main
            className={`flex-1 w-full max-w-3xl mx-auto px-4 py-6 ${feedback?.checked ? 'pb-60 sm:pb-44' : 'pb-40'} ${shakeTrigger ? 'animate-shake' : ''}`}
          >
            {currentExercise && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="rounded-xl bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    {TYPE_LABEL[currentExercise.type]}
                  </span>
                  <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    {cursor + 1}/{queue.length}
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

                {(currentExercise.type === 'predict_output' || currentExercise.type === 'multiple_choice') && (
                  <ChoiceView
                    exercise={currentExercise}
                    selectedIndex={choiceIndex}
                    locked={Boolean(feedback?.checked)}
                    onSelectIndex={setChoiceIndex}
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
                    key={`${cursor}-${currentExercise.id}`}
                    exercise={currentExercise}
                    variant={nodeCtx?.node.kind === 'boss' ? 'boss' : 'task'}
                    filename={`${currentExercise.ioFile ?? 'bai_lam'}.py`}
                    initialCode={savedCode}
                    solved={Boolean(feedback?.correct)}
                    allowSolution={nodeCtx?.node.kind !== 'boss' && !set?.isAssignment}
                    onPassed={handleCodePassed}
                    onFailed={handleCodeFailed}
                  />
                )}

                {currentExercise.type === 'code_boss' && feedback?.correct && (
                  <details className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
                    <summary className="text-sm font-black text-emerald-800 dark:text-emerald-200 cursor-pointer">
                      So sánh với lời giải tham khảo
                    </summary>
                    <MacCodeWindow filename="loi_giai.py" code={currentExercise.solutionCode} className="mt-3" />
                  </details>
                )}

                {mode === 'set' && !feedback?.checked && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="block mx-auto text-xs font-extrabold text-slate-500 dark:text-slate-400 underline underline-offset-4 cursor-pointer"
                  >
                    Bỏ qua, làm sau
                  </button>
                )}
              </div>
            )}
          </main>

          {/* Bottom Action / Feedback Drawer */}
          {currentExercise && (currentExercise.type !== 'code_boss' || feedback?.checked) && (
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

        </>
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
