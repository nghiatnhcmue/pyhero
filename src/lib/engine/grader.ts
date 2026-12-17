import type {
  Exercise,
  FillBlankChoiceExercise,
  FixBugExercise,
  MultipleChoiceExercise,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  PredictOutputExercise,
  TokenBuildExercise,
} from '../../types/curriculum.ts';

export type LessonAnswer =
  | { type: 'fill_blank_choice'; selected: string[] }
  | { type: 'predict_output' | 'multiple_choice'; selectedIndex: number | null }
  | { type: 'parsons_order'; lines: ParsonsSolutionLine[] }
  | { type: 'fix_bug'; selectedFixIndex: number | null }
  | { type: 'token_build'; tokens: string[] };

export interface GradeResult {
  correct: boolean;
  correctDisplay: string;
}

export function gradeExercise(exercise: Exercise, answer: LessonAnswer): GradeResult {
  switch (exercise.type) {
    case 'fill_blank_choice': {
      const ex = exercise as FillBlankChoiceExercise;
      const sel = answer.type === 'fill_blank_choice' ? answer.selected : [];
      const correct =
        sel.length === ex.correctAnswer.length &&
        ex.correctAnswer.every((expected, i) => sel[i] === expected);
      return {
        correct,
        correctDisplay: ex.correctAnswer.join('  →  '),
      };
    }

    case 'multiple_choice':
    case 'predict_output': {
      const ex = exercise as PredictOutputExercise | MultipleChoiceExercise;
      const idx = answer.type === ex.type ? answer.selectedIndex : null;
      return {
        correct: idx === ex.correctIndex,
        correctDisplay: ex.options[ex.correctIndex] ?? '',
      };
    }

    case 'parsons_order': {
      const ex = exercise as ParsonsOrderExercise;
      const lines = answer.type === 'parsons_order' ? answer.lines : [];
      const matches = (target: ParsonsSolutionLine[]) =>
        lines.length === target.length &&
        target.every((t, i) => lines[i].id === t.id && (!ex.enableIndent || lines[i].indent === t.indent));
      const correct = [ex.solution, ...(ex.acceptedOrders ?? [])].some(matches);
      const textMap = new Map(ex.linesPool.map((l) => [l.id, l.text]));
      const formatted = ex.solution
        .map((s) => `${'    '.repeat(ex.enableIndent ? s.indent : 0)}${textMap.get(s.id) ?? ''}`)
        .join('\n');
      return {
        correct,
        correctDisplay: formatted,
      };
    }

    case 'fix_bug': {
      const ex = exercise as FixBugExercise;
      const idx = answer.type === 'fix_bug' ? answer.selectedFixIndex : null;
      return {
        correct: idx === ex.correctFixIndex,
        correctDisplay: ex.fixOptions[ex.correctFixIndex] ?? '',
      };
    }

    case 'token_build': {
      const ex = exercise as TokenBuildExercise;
      const tokens = answer.type === 'token_build' ? answer.tokens : [];
      const matches = (target: string[]) =>
        tokens.length === target.length && target.every((t, i) => tokens[i] === t);
      const correct = [ex.answerTokens, ...(ex.acceptedAnswers ?? [])].some(matches);
      return {
        correct,
        correctDisplay: ex.answerTokens.join(' '),
      };
    }

    case 'code_boss':
      return { correct: false, correctDisplay: '' };
  }
}

export interface QueuedLessonItem {
  exercise: Exercise;
  isRetry: boolean;
}

export function enqueueMistakeForRetry(
  queue: QueuedLessonItem[],
  currentIndex: number,
  missedExercise: Exercise,
): QueuedLessonItem[] {
  const alreadyQueuedAhead = queue
    .slice(currentIndex + 1)
    .some((item) => item.exercise.id === missedExercise.id);
  if (alreadyQueuedAhead) return queue;
  return [...queue, { exercise: missedExercise, isRetry: true }];
}

export function calculateLessonXp(baseXp: number, accuracyPct: number, maxCombo: number): number {
  const accuracyBonus = accuracyPct >= 95 ? 10 : accuracyPct >= 80 ? 5 : 0;
  const comboBonus = Math.min(10, Math.max(0, maxCombo - 1) * 2);
  return Math.max(10, baseXp + accuracyBonus + comboBonus);
}

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 15 * 60 * 1000;

export function applyPassiveHeartRegen(
  hearts: number,
  nextHeartAt: number | null,
  now = Date.now(),
): { hearts: number; nextHeartAt: number | null } {
  if (hearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, nextHeartAt: null };
  }
  if (!nextHeartAt || now < nextHeartAt) {
    return { hearts, nextHeartAt: nextHeartAt ?? now + HEART_REGEN_MS };
  }
  const gained = Math.floor((now - nextHeartAt) / HEART_REGEN_MS) + 1;
  const updatedHearts = Math.min(MAX_HEARTS, hearts + gained);
  if (updatedHearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, nextHeartAt: null };
  }
  const remainder = (now - nextHeartAt) % HEART_REGEN_MS;
  return {
    hearts: updatedHearts,
    nextHeartAt: now + (HEART_REGEN_MS - remainder),
  };
}

export function getHeroRank(xp: number): { title: string; badge: string; nextAt: number | null } {
  if (xp < 100) return { title: 'Tân binh Python', badge: '🌱', nextAt: 100 };
  if (xp < 300) return { title: 'Chiến binh Code', badge: '⚔️', nextAt: 300 };
  if (xp < 700) return { title: 'Hiệp sĩ Thuật toán', badge: '🛡️', nextAt: 700 };
  if (xp < 1200) return { title: 'Bậc thầy Logic', badge: '🔮', nextAt: 1200 };
  if (xp < 2500) return { title: 'Anh hùng PyHero', badge: '👑', nextAt: 2500 };
  if (xp < 4500) return { title: 'Kiến trúc sư Thuật toán', badge: '🏛️', nextAt: 4500 };
  return { title: 'Huyền thoại PyHero', badge: '🌟', nextAt: null };
}
