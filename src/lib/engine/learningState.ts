import { MAX_HEARTS } from './grader.ts';
import {
  applyActivity,
  applyCorrectReview,
  effectiveStreak,
  lastActiveFromNodes,
  toDateStr,
  xpForNodeRun,
} from './progress.ts';

export interface CompletedNodeRecord {
  bestAccuracy: number;
  xpEarned: number;
  completedAt: string;
  attempts: number;
}

export interface MistakeRecord {
  exerciseId: string;
  unitId: string;
  nodeId: string;
  conceptTag: string;
  wrongCount: number;
  consecutiveCorrect: number;
  lastWrongAt: string;
  lastCorrectDate?: string | null;
}

/** Phần trạng thái thuộc về người học (khác với cài đặt giao diện của máy) */
export interface LearningProgress {
  xp: number;
  todayXp: number;
  streak: number;
  lastActiveDate: string | null;
  hearts: number;
  nextHeartAt: number | null;
  todayNodesDone: number;
  todayPerfectNodes: number;
  todayBossPassed: number;
  completedNodes: Record<string, CompletedNodeRecord>;
  unlockedUnitJumpIds: string[];
  mistakes: Record<string, MistakeRecord>;
}

export interface ServerProgress {
  xp?: number;
  streak?: number;
  hearts?: number;
  completedNodes?: Record<string, CompletedNodeRecord>;
}

export function clearLearningProgress(): LearningProgress {
  return {
    xp: 0,
    todayXp: 0,
    streak: 0,
    lastActiveDate: null,
    hearts: MAX_HEARTS,
    nextHeartAt: null,
    todayNodesDone: 0,
    todayPerfectNodes: 0,
    todayBossPassed: 0,
    completedNodes: {},
    unlockedUnitJumpIds: [],
    mistakes: {},
  };
}

export function currentStreak(state: LearningProgress, today: string): number {
  return effectiveStreak(state.streak, state.lastActiveDate, today);
}

export function applyXpAward<T extends LearningProgress>(state: T, amount: number, now: Date): T {
  return applyActivity(state, amount, toDateStr(now));
}

/** XP thực nhận của một lượt học chặng, dùng chung cho màn kết quả và kho lưu */
export function previewNodeXp(state: LearningProgress, nodeId: string, runXp: number): number {
  return xpForNodeRun(runXp, state.completedNodes[nodeId]?.xpEarned ?? null);
}

export function applyNodeCompletion<T extends LearningProgress>(
  state: T,
  info: { nodeId: string; runXp: number; accuracyPct: number; isBoss: boolean },
  now: Date,
): T {
  const existing = state.completedNodes[info.nodeId];
  const next = applyActivity(state, previewNodeXp(state, info.nodeId, info.runXp), toDateStr(now));
  return {
    ...next,
    todayNodesDone: next.todayNodesDone + 1,
    todayPerfectNodes: next.todayPerfectNodes + (info.accuracyPct >= 90 ? 1 : 0),
    todayBossPassed: next.todayBossPassed + (info.isBoss ? 1 : 0),
    completedNodes: {
      ...state.completedNodes,
      [info.nodeId]: {
        bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, info.accuracyPct),
        xpEarned: Math.max(existing?.xpEarned ?? 0, info.runXp),
        completedAt: now.toISOString(),
        attempts: (existing?.attempts ?? 0) + 1,
      },
    },
  };
}

export function creditCorrectReview<T extends LearningProgress>(state: T, exerciseId: string, today: string): T {
  const existing = state.mistakes[exerciseId];
  if (!existing) return state;
  const updated = applyCorrectReview(existing, today);
  if (updated === existing) return state;
  return { ...state, mistakes: { ...state.mistakes, [exerciseId]: updated } };
}

/** Tách phần tiến độ học ra khỏi một trạng thái lớn hơn (bỏ cài đặt giao diện, phiên đăng nhập...) */
export function pickLearningProgress(state: LearningProgress): LearningProgress {
  return {
    xp: state.xp,
    todayXp: state.todayXp,
    streak: state.streak,
    lastActiveDate: state.lastActiveDate,
    hearts: state.hearts,
    nextHeartAt: state.nextHeartAt,
    todayNodesDone: state.todayNodesDone,
    todayPerfectNodes: state.todayPerfectNodes,
    todayBossPassed: state.todayBossPassed,
    completedNodes: state.completedNodes,
    unlockedUnitJumpIds: state.unlockedUnitJumpIds,
    mistakes: state.mistakes,
  };
}

function isUntouched(p: LearningProgress): boolean {
  return p.xp === 0 && Object.keys(p.completedNodes).length === 0 && Object.keys(p.mistakes).length === 0;
}

/**
 * Tiến độ ngay sau khi đăng nhập = phần học ẩn danh trên máy (nếu có)
 * + phần đã cất của chính tài khoản này + phần lưu trên máy chủ.
 */
export function progressAfterSignIn(
  local: LearningProgress,
  archived: LearningProgress | undefined,
  server: ServerProgress | null,
): LearningProgress {
  let base = local;
  if (archived) {
    const archivedIsNewer = (archived.lastActiveDate ?? '') > (local.lastActiveDate ?? '');
    const recent = isUntouched(local) || archivedIsNewer ? archived : local;
    base = {
      ...recent,
      xp: Math.max(local.xp, archived.xp),
      completedNodes: { ...archived.completedNodes, ...local.completedNodes },
      unlockedUnitJumpIds: [...new Set([...archived.unlockedUnitJumpIds, ...local.unlockedUnitJumpIds])],
      mistakes: { ...archived.mistakes, ...local.mistakes },
    };
  }

  const serverNodes = server?.completedNodes ?? {};
  const serverLastActive = lastActiveFromNodes(serverNodes);
  const serverIsNewer = serverLastActive !== null && serverLastActive > (base.lastActiveDate ?? '');
  return {
    ...base,
    xp: Math.max(base.xp, Number(server?.xp || 0)),
    streak: serverIsNewer ? Number(server?.streak || 0) : base.streak,
    lastActiveDate: serverIsNewer ? serverLastActive : base.lastActiveDate,
    completedNodes: { ...serverNodes, ...base.completedNodes },
  };
}
