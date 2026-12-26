import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { BookOpen, ListOrdered, X } from 'lucide-react';
import { getNodeById, getUnitById } from '../data/curriculum/index.ts';
import { itemPlace } from '../data/curriculum/unitIds.ts';
import { apiClient } from '../lib/apiClient.ts';
import {
  calculateLessonXp,
  enqueueMistakeForRetry,
  gradeExercise,
  type LessonAnswer,
  type QueuedLessonItem,
} from '../lib/engine/grader.ts';
import { previewItemXp, previewNodeXp } from '../lib/engine/learningState.ts';
import { pickHeartPractice, pickJumpQuiz } from '../lib/engine/practice.ts';
import { programsToWatch, type LabeledProgram } from '../lib/engine/programs.ts';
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
import { nextNode } from '../lib/engine/today.ts';
import { KIND_LABEL } from '../lib/kindLabels.ts';
import { closestCardIds } from '../lib/practice/similar.ts';
import {
  playComboSound,
  playCorrectSound,
  playVictorySound,
  playWrongSound,
} from '../lib/sound.ts';
import { usePageTitle } from '../lib/usePageTitle.ts';
import { useAppStore } from '../store/useAppStore.tsx';
import type { Exercise, ExerciseLevel, ParsonsSolutionLine } from '../types/curriculum.ts';
import {
  Check3DIcon,
  Cross3DIcon,
  Flame3DIcon,
  Heart3DIcon,
  NavPractice3DIcon,
  Sound3DIcon,
} from '../components/icons/PyHeroIcons.tsx';
import {
  ChoiceView,
  FillBlankView,
  FixBugView,
  ParsonsView,
  TokenBuildView,
} from '../components/lesson/ExerciseViews.tsx';
import { FocusChip } from '../components/focus/FocusChip.tsx';
import type { CodeSubmission } from '../components/lesson/CodeBossView.tsx';
import { LookButton } from '../components/layout/LookButton.tsx';
import { CodeExercise } from '../components/lesson/CodeExercise.tsx';
import { LessonSummary, type LessonSummaryData } from '../components/lesson/LessonSummary.tsx';
import { TheoryIntro } from '../components/lesson/TheoryIntro.tsx';
import { HandbookModal } from '../components/handbook/HandbookModal.tsx';
import { STEP_LINK } from '../components/trace/StepButton.tsx';
import { StepDialog } from '../components/trace/StepDialog.tsx';
import { AskTeacherButton } from '../components/questions/AskTeacher.tsx';
import { BibiMascot } from '../components/ui/BibiMascot.tsx';
import { Dialog } from '../components/ui/Dialog.tsx';
import { DuoButton } from '../components/ui/DuoButton.tsx';
import { FullScreenNotice } from '../components/ui/FullScreenNotice.tsx';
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
  /** Thử thách mỗi ngày: phải làm hết, xong thì nhận số câu đúng ngay lần đầu và trả về XP thưởng thêm */
  onFinishAll?: (firstTry: number) => number;
}

function toQueue(exercises: Exercise[]): QueuedLessonItem[] {
  return exercises.map((exercise) => ({ exercise: shuffleExercise(exercise), isRetry: false }));
}

/** Tên trang và tên phiếu kết quả khi bài không có tên riêng */
const MODE_TITLE: Record<LessonMode, string> = {
  node: 'Bài học',
  heart_practice: 'Phòng luyện Hồi tim',
  mistake_drill: 'Ôn câu từng làm sai',
  jump_quiz: 'Thi vượt cấp',
  set: 'Bài luyện',
};

const FINISH_LABEL: Record<LessonMode, string> = {
  node: 'HOÀN THÀNH CHẶNG HỌC!',
  heart_practice: 'HỒI +1 TIM THÀNH CÔNG!',
  mistake_drill: 'ĐÃ ÔN XONG LỖI SAI!',
  jump_quiz: 'VƯỢT CẤP THÀNH CÔNG!',
  set: 'ĐÃ LÀM XONG LƯỢT NÀY!',
};

interface LessonPageProps {
  mode?: LessonMode;
  set?: LessonSet;
  /** Các câu sai cần ôn, chỉ dùng với mode mistake_drill */
  drill?: Exercise[];
}

export const LessonPage: React.FC<LessonPageProps> = ({ mode = 'node', set, drill }) => {
  const { nodeId, unitId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    allUnlockedUnitIds,
    streakToday,
    toggleSound,
    loseHeart,
    gainHeart,
    recordAnswers,
    completeLessonNode,
    recordItemAttempt,
    awardXp,
    unlockUnits,
  } = useAppStore();

  const nodeCtx = useMemo(() => (nodeId ? getNodeById(nodeId) : undefined), [nodeId]);
  const introCards = useMemo(() => {
    const ids = mode === 'node' ? (nodeCtx?.node.introCardIds ?? []) : [];
    return (nodeCtx?.unit.handbook ?? []).filter((card) => ids.includes(card.id));
  }, [mode, nodeCtx]);
  const backTo = set?.backTo ?? (mode === 'mistake_drill' ? '/practice/mistakes' : '/');
  const title = nodeCtx?.node.title ?? set?.title ?? MODE_TITLE[mode];
  usePageTitle(title);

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
        return toQueue(drill ?? []);
      case 'set':
        return toQueue(set?.items.map((item) => item.exercise) ?? []);
    }
    // Danh sách câu được chốt khi vào bài; tiến độ đổi giữa chừng không được làm bài học khởi động lại
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, nodeId, unitId, set, drill]);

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
  /** Câu hỏi nhanh đã trả lời sai, để xem lại ở cuối bài */
  const [wrongIds, setWrongIds] = useState<string[]>([]);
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
    /** Các đoạn code có thể xem chạy từng dòng */
    programs?: LabeledProgram[];
  } | null>(null);
  const [watching, setWatching] = useState(false);
  const [readingTheory, setReadingTheory] = useState(false);
  const [shakeTrigger, setShakeTrigger] = useState(false);

  useEffect(() => {
    setQueue(initialQueue);
    setCursor(0);
    setCombo(0);
    setMaxCombo(0);
    setScores({});
    setPassedIds([]);
    setWrongIds([]);
    setSetXp(0);
    setSummary(null);
    setIntroDone(false);
    setOutOfHearts(false);
    setFeedback(null);
  }, [initialQueue]);

  const currentItem = queue[cursor];
  const currentExercise = currentItem?.exercise;
  /** Nơi có lý thuyết của câu này. Bài thầy cô tự soạn không gắn với Unit nào. */
  const place = currentExercise ? itemPlace(currentExercise.id) : null;
  const theoryUnit = place && mode !== 'jump_quiz' ? getUnitById(place.unitId) : undefined;

  const resetInputs = useCallback(() => {
    setBlankSelected([]);
    setActiveBlankSlot(0);
    setChoiceIndex(null);
    setFailedSubmissions(0);
    setParsonsLines([]);
    setFixIndex(null);
    setTokenIndices([]);
    setFeedback(null);
    setWatching(false);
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
      const firstTry = initialQueue.filter((item) => finalScores[item.exercise.id] === 100).length;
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
          unlockUnits([unitId]);
          awardXp(earnedXp);
        }
      } else if (mode === 'set') {
        // XP của Kho đã cộng ngay khi làm đạt từng bài
        earnedXp = setXp + (set?.onFinishAll?.(firstTry) ?? 0);
        failed = passedIds.length === 0;
      }

      setSummary({
        title,
        badge:
          mode === 'jump_quiz' && failed
            ? `CHƯA ĐỦ ${JUMP_PASS_PCT}% ĐỂ VƯỢT CẤP`
            : mode === 'set' && failed
              ? 'LẦN SAU LÀM TIẾP NHÉ!'
              : FINISH_LABEL[mode],
        failed,
        earnedXp,
        scoreLabel: set?.onFinishAll ? 'ĐÚNG NGAY' : mode === 'set' ? 'BÀI ĐẠT' : 'CHÍNH XÁC',
        score:
          mode === 'set' ? `${set?.onFinishAll ? firstTry : passedIds.length}/${initialQueue.length}` : `${accuracyPct}%`,
        solution: bossSolution,
        wrong: initialQueue.map((item) => item.exercise).filter((exercise) => wrongIds.includes(exercise.id)),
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
      wrongIds,
      completeLessonNode,
      gainHeart,
      awardXp,
      hadDueReviews,
      unitId,
      unlockUnits,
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
    const programs = programsToWatch(currentExercise, answer, res.correct);
    recordAttempt(currentExercise, res.correct);
    // Làm lại ngay sau khi vừa xem đáp án chưa chứng tỏ đã nhớ, nên không tính là một lần ôn đúng
    if (!res.correct || !currentItem.isRetry) recordAnswers([{ exercise: currentExercise, right: res.correct }]);

    if (res.correct) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (!currentItem.isRetry) {
        setScores((prev) => ({ ...prev, [currentExercise.id]: 100 }));
      }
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
        programs,
      });
    } else {
      setCombo(0);
      setWrongIds((ids) => [...ids, currentExercise.id]);
      setShakeTrigger(true);
      window.setTimeout(() => setShakeTrigger(false), 380);
      playWrongSound(state.soundEnabled);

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
        programs,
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
    recordAnswers,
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
      // Đang mở hộp thoại nào thì phím bấm là của hộp thoại đó
      if (summary || showIntro || document.querySelector('[role="dialog"]')) return;
      if (!currentExercise || currentExercise.type === 'code_boss') return;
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
      <FullScreenNotice
        mood="happy"
        title={mode === 'mistake_drill' ? 'Không còn câu nào cần ôn' : 'Không tìm thấy bài học'}
      >
        <DuoButton variant="green" onClick={() => navigate(backTo)}>
          Quay lại
        </DuoButton>
      </FullScreenNotice>
    );
  }

  if (summary) {
    const next = mode === 'node' ? nextNode(state, allUnlockedUnitIds) : null;
    return (
      <LessonSummary
        {...summary}
        streak={streakToday}
        next={next && { title: next.node.title, onOpen: () => navigate(`/lesson/${next.node.id}`) }}
        backTo={backTo}
        backLabel={next ? 'Về bản đồ' : mode === 'set' ? 'TIẾP TỤC' : 'TIẾP TỤC HÀNH TRÌNH'}
        onBack={() => navigate(backTo)}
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
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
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

          <FocusChip />

          <LookButton />

          <button
            type="button"
            onClick={toggleSound}
            aria-label={state.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            // Trên điện thoại, bật tắt âm thanh ở trong nút Aa để thanh tiến độ còn chỗ
            className="hidden sm:block p-2 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] shadow-[0_2px_0_#CBD5E1] dark:shadow-[0_2px_0_#090F1A] cursor-pointer"
          >
            <Sound3DIcon size={18} muted={!state.soundEnabled} />
          </button>

          <div className="flex items-center gap-1.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border-2 border-rose-200 dark:border-rose-800 shadow-[0_2px_0_#FECDD3] dark:shadow-[0_2px_0_#881337] px-3 py-1 text-xs font-black text-rose-700 dark:text-rose-300">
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
                  <span className="rounded-xl bg-sky-100 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 px-3 py-1 text-2xs font-black uppercase tracking-wider text-sky-700 dark:text-sky-300">
                    {KIND_LABEL[currentExercise.type]}
                  </span>
                  <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                    {cursor + 1}/{queue.length}
                  </span>
                  {currentItem.isRetry && (
                    <span className="rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 px-3 py-1 text-2xs font-black text-amber-800 dark:text-amber-300">
                      Ôn lại câu vừa sai
                    </span>
                  )}
                  {theoryUnit && (
                    <button
                      type="button"
                      onClick={() => setReadingTheory(true)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F2E] px-3 py-1 text-xs font-black text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Lý thuyết
                    </button>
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
                  <CodeExercise
                    key={`${cursor}-${currentExercise.id}`}
                    exercise={currentExercise}
                    variant={nodeCtx?.node.kind === 'boss' ? 'boss' : 'task'}
                    initialCode={savedCode}
                    solved={Boolean(feedback?.correct)}
                    allowSolution={nodeCtx?.node.kind !== 'boss' && !set?.isAssignment}
                    allowPuzzle={!set?.isAssignment}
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

                {mode === 'set' && !set?.onFinishAll && !feedback?.checked && (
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
                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 empty:hidden">
                          {Boolean(feedback.programs?.length) && (
                            <button type="button" onClick={() => setWatching(true)} className={STEP_LINK}>
                              <ListOrdered className="h-4 w-4" /> Xem code chạy từng dòng
                            </button>
                          )}
                          {!feedback.correct && theoryUnit && (
                            <button type="button" onClick={() => setReadingTheory(true)} className={STEP_LINK}>
                              <BookOpen className="h-4 w-4" /> Xem lại lý thuyết
                            </button>
                          )}
                          {!feedback.correct && currentExercise && (
                            <AskTeacherButton
                              item={{
                                id: currentExercise.id,
                                // Nhiều câu cùng hỏi "Chương trình in ra gì?", có số Unit mới phân biệt được
                                title: `${theoryUnit ? `Unit ${theoryUnit.number}: ` : ''}${currentExercise.prompt}`,
                              }}
                            />
                          )}
                        </div>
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

      {watching && feedback?.programs && <StepDialog programs={feedback.programs} onClose={() => setWatching(false)} />}
      {readingTheory && theoryUnit && currentExercise && (
        <HandbookModal
          unit={theoryUnit}
          firstCardIds={closestCardIds(currentExercise, theoryUnit)}
          closeLabel="ĐÃ HIỂU, LÀM TIẾP"
          onClose={() => setReadingTheory(false)}
        />
      )}

      {/* Modal Hết Tim */}
      {outOfHearts && (
        <Dialog
          label="Đã hết tim"
          onClose={() => navigate('/')}
          closeOnEscape={false}
          tone="danger"
          className="max-w-md p-6 text-center space-y-4"
        >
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
        </Dialog>
      )}
    </div>
  );
};
