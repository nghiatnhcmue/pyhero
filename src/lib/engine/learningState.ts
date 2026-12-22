import { applyPassiveHeartRegen, MAX_HEARTS } from './grader.ts';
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
  /** Lần làm gần nhất */
  completedAt: string;
  /** Lần đầu xong, do máy chủ ghi */
  firstAt?: string;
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

/** Kết quả của một bài trong Kho hoặc một câu trong chặng học */
export interface ItemResultRecord {
  passed: boolean;
  /** Đúng ngay ở lần trả lời đầu tiên */
  firstTry: boolean;
  attempts: number;
  passedTests: number;
  totalTests: number;
  /** Code của lần nộp gần nhất, chỉ có ở bài viết code */
  code?: string;
  updatedAt: string;
  /** Đã gửi lên lớp học */
  synced?: boolean;
}

/** Bản gọn máy chủ trả về, không kèm code */
export type ServerItemResult = Pick<ItemResultRecord, 'passed' | 'firstTry' | 'attempts' | 'passedTests' | 'totalTests' | 'updatedAt'>;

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
  itemResults: Record<string, ItemResultRecord>;
}

export interface CloudClientState {
  lastActiveDate?: string | null;
  todayXp?: number;
  todayNodesDone?: number;
  todayPerfectNodes?: number;
  todayBossPassed?: number;
  nextHeartAt?: number | null;
  unlockedUnitJumpIds?: string[];
  mistakes?: Record<string, MistakeRecord>;
  theme?: 'light' | 'dark';
  soundEnabled?: boolean;
}

export interface ServerProgress {
  xp?: number;
  streak?: number;
  hearts?: number;
  completedNodes?: Record<string, CompletedNodeRecord>;
  mistakeStats?: Record<string, number>;
  itemResults?: Record<string, ServerItemResult>;
  clientState?: CloudClientState;
}

const MAX_SAVED_CODE = 8000;
/** Giới hạn của một lần đồng bộ: số kết quả, và tổng độ dài code đi kèm */
const ITEM_SYNC_BATCH = 100;
const ITEM_SYNC_CODE_CHARS = 200_000;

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
    itemResults: {},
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
    itemResults: state.itemResults,
  };
}

export interface ItemAttempt {
  itemId: string;
  passed: boolean;
  passedTests: number;
  totalTests: number;
  code?: string;
  /** XP nhận nếu đây là lần đầu làm đạt */
  xp: number;
}

/** XP của lần làm này: bài đã đạt trước đó thì không cộng thêm */
export function previewItemXp(state: LearningProgress, attempt: Pick<ItemAttempt, 'itemId' | 'passed' | 'xp'>): number {
  return attempt.passed && !state.itemResults[attempt.itemId]?.passed ? attempt.xp : 0;
}

export function applyItemAttempt<T extends LearningProgress>(state: T, attempt: ItemAttempt, now: Date): T {
  const existing = state.itemResults[attempt.itemId];
  const xpGain = previewItemXp(state, attempt);
  const next = xpGain > 0 ? applyActivity(state, xpGain, toDateStr(now)) : state;
  const code = attempt.code?.slice(0, MAX_SAVED_CODE) ?? existing?.code;
  // Bài được sửa bộ test thì số đạt cũ có thể vượt quá tổng số test mới
  const passedTests = Math.min(attempt.totalTests, Math.max(attempt.passedTests, existing?.passedTests ?? 0));
  return {
    ...next,
    itemResults: {
      ...state.itemResults,
      [attempt.itemId]: {
        passed: attempt.passed || Boolean(existing?.passed),
        firstTry: existing ? existing.firstTry : attempt.passed,
        attempts: (existing?.attempts ?? 0) + 1,
        passedTests,
        totalTests: attempt.totalTests,
        ...(code === undefined ? {} : { code }),
        updatedAt: now.toISOString(),
      },
    },
  };
}

/** Các kết quả chưa gửi lên lớp, cắt vừa một lần đồng bộ */
export function unsyncedItemResults(state: LearningProgress): Array<ItemResultRecord & { itemId: string }> {
  const batch: Array<ItemResultRecord & { itemId: string }> = [];
  let codeChars = 0;
  for (const [itemId, r] of Object.entries(state.itemResults)) {
    if (r.synced) continue;
    codeChars += r.code?.length ?? 0;
    if (batch.length > 0 && (batch.length >= ITEM_SYNC_BATCH || codeChars > ITEM_SYNC_CODE_CHARS)) break;
    batch.push({ itemId, ...r });
  }
  return batch;
}

/** Đánh dấu đã gửi, trừ những bài vừa được làm thêm trong lúc chờ máy chủ trả lời */
export function markItemsSynced(
  local: Record<string, ItemResultRecord>,
  sent: Array<{ itemId: string; updatedAt: string }>,
): Record<string, ItemResultRecord> {
  if (sent.length === 0) return local;
  const next = { ...local };
  for (const { itemId, updatedAt } of sent) {
    if (next[itemId]?.updatedAt === updatedAt) next[itemId] = { ...next[itemId], synced: true };
  }
  return next;
}

/** Gộp thêm kết quả từ nguồn khác vào máy này. Không bao giờ làm mất một bài đã đạt. */
export function mergeItemResults(
  local: Record<string, ItemResultRecord>,
  other: Record<string, ItemResultRecord> | undefined,
): Record<string, ItemResultRecord> {
  const next = { ...local };
  for (const [id, theirs] of Object.entries(other ?? {})) {
    const mine = next[id];
    if (!mine) {
      next[id] = theirs;
      continue;
    }
    // Số test đạt và tổng số test phải đi cùng nhau: lấy trọn cặp của bên làm được nhiều hơn
    const best = theirs.passedTests / (theirs.totalTests || 1) > mine.passedTests / (mine.totalTests || 1) ? theirs : mine;
    next[id] = {
      ...mine,
      passed: mine.passed || theirs.passed,
      attempts: Math.max(mine.attempts, theirs.attempts),
      passedTests: best.passedTests,
      totalTests: best.totalTests,
    };
  }
  return next;
}

/** Kết quả máy chủ đã có thì không cần gửi lại */
export function fromServerItems(
  server: Record<string, ServerItemResult> | undefined,
): Record<string, ItemResultRecord> {
  return Object.fromEntries(Object.entries(server ?? {}).map(([id, r]) => [id, { ...r, synced: true }]));
}

function isUntouched(p: LearningProgress): boolean {
  return [p.completedNodes, p.mistakes, p.itemResults].every((r) => Object.keys(r ?? {}).length === 0) && p.xp === 0;
}

export function buildCloudClientState(
  state: LearningProgress & { theme?: 'light' | 'dark'; soundEnabled?: boolean },
): CloudClientState {
  return {
    lastActiveDate: state.lastActiveDate,
    todayXp: state.todayXp,
    todayNodesDone: state.todayNodesDone,
    todayPerfectNodes: state.todayPerfectNodes,
    todayBossPassed: state.todayBossPassed,
    nextHeartAt: state.nextHeartAt,
    unlockedUnitJumpIds: state.unlockedUnitJumpIds,
    mistakes: state.mistakes,
    theme: state.theme,
    soundEnabled: state.soundEnabled,
  };
}

/**
 * Khôi phục toàn bộ tiến độ học hoàn toàn từ Đám mây (không ghép tiến độ ẩn danh hay máy khác).
 */
export function hydrateCloudProgress(
  server: ServerProgress | null | undefined,
  resolveExercise?: (exerciseId: string) => { unitId: string; nodeId: string; conceptTag: string } | undefined,
  today = toDateStr(new Date()),
): LearningProgress {
  if (!server) return clearLearningProgress();
  const cs = server.clientState;
  const serverNodes = server.completedNodes ?? {};
  const lastActiveDate = cs?.lastActiveDate ?? lastActiveFromNodes(serverNodes);
  const sameDay = lastActiveDate === today;

  const mistakes: Record<string, MistakeRecord> = { ...(cs?.mistakes ?? {}) };
  for (const [exerciseId, cnt] of Object.entries(server.mistakeStats ?? {})) {
    const wrongCount = Number(cnt || 0);
    if (wrongCount <= 0 || mistakes[exerciseId]) continue;
    const meta = resolveExercise?.(exerciseId);
    mistakes[exerciseId] = {
      exerciseId,
      unitId: meta?.unitId ?? exerciseId.split('-')[0].replace(/^u(\d+)$/, 'unit-$1'),
      nodeId: meta?.nodeId ?? '',
      conceptTag: meta?.conceptTag ?? 'Ôn tập',
      wrongCount,
      consecutiveCorrect: 0,
      lastWrongAt: new Date().toISOString(),
      lastCorrectDate: null,
    };
  }

  const regen = applyPassiveHeartRegen(
    typeof server.hearts === 'number' ? server.hearts : MAX_HEARTS,
    cs?.nextHeartAt ?? null,
  );

  return {
    xp: Math.max(0, Number(server.xp || 0)),
    todayXp: sameDay ? Math.max(0, Number(cs?.todayXp || 0)) : 0,
    streak: Math.max(0, Number(server.streak || 0)),
    lastActiveDate,
    hearts: regen.hearts,
    nextHeartAt: regen.nextHeartAt,
    todayNodesDone: sameDay ? Math.max(0, Number(cs?.todayNodesDone || 0)) : 0,
    todayPerfectNodes: sameDay ? Math.max(0, Number(cs?.todayPerfectNodes || 0)) : 0,
    todayBossPassed: sameDay ? Math.max(0, Number(cs?.todayBossPassed || 0)) : 0,
    completedNodes: serverNodes,
    unlockedUnitJumpIds: [...new Set(cs?.unlockedUnitJumpIds ?? [])],
    mistakes,
    itemResults: fromServerItems(server.itemResults),
  };
}

/**
 * Tiến độ ngay sau khi đăng nhập (giữ lại cho tương thích, ưu tiên dữ liệu đám mây).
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
      itemResults: mergeItemResults(local.itemResults, archived.itemResults),
    };
  }

  const cloud = hydrateCloudProgress(server);
  if (!server) return base;
  const serverLastActive = cloud.lastActiveDate;
  const serverIsNewer = serverLastActive !== null && serverLastActive > (base.lastActiveDate ?? '');
  return {
    ...base,
    xp: Math.max(base.xp, cloud.xp),
    streak: serverIsNewer ? cloud.streak : base.streak,
    lastActiveDate: serverIsNewer ? serverLastActive : base.lastActiveDate,
    completedNodes: { ...cloud.completedNodes, ...base.completedNodes },
    unlockedUnitJumpIds: [...new Set([...cloud.unlockedUnitJumpIds, ...base.unlockedUnitJumpIds])],
    mistakes: { ...cloud.mistakes, ...base.mistakes },
    itemResults: mergeItemResults(base.itemResults, cloud.itemResults),
  };
}
