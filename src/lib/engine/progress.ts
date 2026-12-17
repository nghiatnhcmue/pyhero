/** Các phép tính tiến độ thuần túy (không phụ thuộc React) để dễ kiểm thử. */

export const REPLAY_XP = 5;
export const JUMP_PASS_PCT = 75;
export const HEART_PRACTICE_XP = 15;
export const MISTAKE_DRILL_XP = 20;
export const JUMP_PASS_XP = 30;

/** XP của bài trong Kho theo mức 1–5, cộng đủ một lần ở lần làm đúng đầu tiên */
const ITEM_XP = { quick: [4, 5, 6, 8, 10], code: [10, 15, 20, 30, 40] };

const DAY_MS = 86_400_000;

export function toDateStr(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** Số ngày lịch giữa hai chuỗi YYYY-MM-DD (b - a) */
export function daysBetween(a: string, b: string): number {
  const parse = (s: string) => {
    const [y, m, d] = s.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(b) - parse(a)) / DAY_MS);
}

/** Tỉ lệ câu làm đúng ngay lần đầu. Câu làm lại không bị tính thêm lần nữa. */
export function calculateAccuracyPct(firstPassCorrect: number, originalCount: number): number {
  if (originalCount <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((firstPassCorrect / originalCount) * 100)));
}

export function itemXp(isCode: boolean, level: 1 | 2 | 3 | 4 | 5): number {
  return ITEM_XP[isCode ? 'code' : 'quick'][level - 1];
}

/** Điểm trung bình của một lượt có cả câu nhanh (0 hoặc 100) lẫn bài code (60–100) */
export function averageScorePct(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

/** Ải Boss: mỗi lần nộp chưa đạt trừ 10%, tối thiểu 60% */
export function calculateBossAccuracyPct(failedSubmissions: number): number {
  return Math.max(60, 100 - Math.max(0, failedSubmissions) * 10);
}

/** Streak còn hiệu lực để hiển thị: về 0 nếu đã bỏ trọn ít nhất một ngày */
export function effectiveStreak(streak: number, lastActiveDate: string | null, today: string): number {
  if (!lastActiveDate) return 0;
  return daysBetween(lastActiveDate, today) <= 1 ? streak : 0;
}

export function nextStreak(streak: number, lastActiveDate: string | null, today: string): number {
  if (!lastActiveDate) return 1;
  const gap = daysBetween(lastActiveDate, today);
  if (gap <= 0) return Math.max(1, streak);
  return gap === 1 ? streak + 1 : 1;
}

/** Lần đầu nhận đủ XP. Làm lại chỉ nhận phần vượt kỷ lục cũ cộng một khoản nhỏ. */
export function xpForNodeRun(runXp: number, previousBestXp: number | null): number {
  if (previousBestXp === null) return runXp;
  return Math.max(0, runXp - previousBestXp) + REPLAY_XP;
}

export interface ActivityFields {
  xp: number;
  todayXp: number;
  streak: number;
  lastActiveDate: string | null;
  todayNodesDone: number;
  todayPerfectNodes: number;
  todayBossPassed: number;
}

/** Cộng XP, cập nhật streak và làm mới bộ đếm trong ngày khi sang ngày mới */
export function applyActivity<T extends ActivityFields>(state: T, xpGain: number, today: string): T {
  const sameDay = state.lastActiveDate === today;
  return {
    ...state,
    xp: state.xp + xpGain,
    todayXp: (sameDay ? state.todayXp : 0) + xpGain,
    streak: nextStreak(state.streak, state.lastActiveDate, today),
    lastActiveDate: today,
    todayNodesDone: sameDay ? state.todayNodesDone : 0,
    todayPerfectNodes: sameDay ? state.todayPerfectNodes : 0,
    todayBossPassed: sameDay ? state.todayBossPassed : 0,
  };
}

export interface ReviewState {
  consecutiveCorrect: number;
  lastCorrectDate?: string | null;
}

export const REVIEWS_TO_MASTER = 2;

export function isMastered(m: ReviewState): boolean {
  return m.consecutiveCorrect >= REVIEWS_TO_MASTER;
}

/** Câu sai cần ôn hôm nay. Sau một lần đúng, phải cách ít nhất một ngày mới ôn tiếp. */
export function isReviewDue(m: ReviewState, today: string): boolean {
  if (isMastered(m)) return false;
  return !m.lastCorrectDate || daysBetween(m.lastCorrectDate, today) >= 1;
}

/** Chỉ tính lần ôn đúng khi đã đến hạn, tránh "xóa nợ" bằng cách làm liền hai lần */
export function applyCorrectReview<T extends ReviewState>(m: T, today: string): T {
  if (!isReviewDue(m, today)) return m;
  return { ...m, consecutiveCorrect: m.consecutiveCorrect + 1, lastCorrectDate: today };
}

/** Suy ra ngày học gần nhất từ các chặng đã xong (máy chủ không lưu riêng trường này) */
export function lastActiveFromNodes(nodes: Record<string, { completedAt?: string }>): string | null {
  let latest = 0;
  for (const n of Object.values(nodes)) {
    const t = n?.completedAt ? Date.parse(n.completedAt) : NaN;
    if (Number.isFinite(t) && t > latest) latest = t;
  }
  return latest > 0 ? toDateStr(new Date(latest)) : null;
}
