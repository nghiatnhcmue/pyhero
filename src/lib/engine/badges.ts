/** Huy hiệu: tính từ tiến độ học. Huy hiệu đã nhận được ghi lại nên không bao giờ mất. */
import { TOTAL_NODES_COUNT } from '../../data/curriculum/index.ts';
import { BOSS_NODE_IDS } from '../../data/curriculum/unitIds.ts';
import { PROJECT_LIST } from '../../data/projects/list.ts';
import { GAMES } from '../games/catalog.ts';
import type { LearningProgress } from './learningState.ts';
import { isMastered } from './progress.ts';
import { finishedProjects } from './projectWork.ts';
import { activeDates, longestRun } from './stats.ts';

export type BadgeId =
  | 'streak'
  | 'nodes'
  | 'boss'
  | 'perfect'
  | 'answers'
  | 'code'
  | 'mistakes'
  | 'cards'
  | 'daily'
  | 'traces'
  | 'lab'
  | 'project'
  | 'videos'
  | 'exam'
  | 'games'
  | 'robot'
  | 'contest'
  | 'focus';

/**
 * Tổng số sao, bảng, video và thử thách của app. Ghi sẵn để màn hình đầu không phải tải các bộ dữ liệu đó;
 * tests/progress-page.test.ts so lại với dữ liệu thật.
 */
export const COLLECTION_SIZES = { robotStars: 96, traces: 46, videos: 39, labs: 18 };

export const TIER_NAMES = ['Đồng', 'Bạc', 'Vàng'] as const;

export interface BadgeInfo {
  id: BadgeId;
  title: string;
  /** Mốc của ba bậc Đồng, Bạc, Vàng */
  steps: readonly [number, number, number];
  /** Việc phải làm để đạt mốc n */
  goal: (n: number) => string;
}

export const BADGES: readonly BadgeInfo[] = [
  { id: 'streak', title: 'Bền bỉ', steps: [3, 7, 30], goal: (n) => `Học liền ${n} ngày` },
  { id: 'nodes', title: 'Nhà thám hiểm', steps: [5, 50, TOTAL_NODES_COUNT], goal: (n) => `Học xong ${n} chặng` },
  { id: 'boss', title: 'Hạ Boss', steps: [1, 8, BOSS_NODE_IDS.size], goal: (n) => `Vượt ${n} Ải Boss` },
  { id: 'perfect', title: 'Tuyệt đối', steps: [3, 25, 80], goal: (n) => `Đạt 100% ở ${n} chặng` },
  { id: 'answers', title: 'Siêng năng', steps: [50, 500, 2000], goal: (n) => `Trả lời đúng ${n} câu hỏi nhanh` },
  { id: 'code', title: 'Thợ code', steps: [5, 40, 150], goal: (n) => `Làm đạt ${n} bài viết code` },
  { id: 'mistakes', title: 'Không ngại sai', steps: [5, 30, 100], goal: (n) => `Nhớ lại được ${n} câu từng làm sai` },
  { id: 'cards', title: 'Trí nhớ tốt', steps: [10, 80, 200], goal: (n) => `Nhớ chắc ${n} thẻ ghi nhớ` },
  { id: 'daily', title: 'Đúng hẹn', steps: [3, 15, 45], goal: (n) => `Làm xong ${n} Thử thách mỗi ngày` },
  { id: 'traces', title: 'Tinh mắt', steps: [3, 15, COLLECTION_SIZES.traces], goal: (n) => `Điền đúng ${n} bảng Theo dõi biến` },
  { id: 'lab', title: 'Nhà khoa học', steps: [3, 9, COLLECTION_SIZES.labs], goal: (n) => `Giải ${n} thử thách trong Phòng thí nghiệm` },
  { id: 'project', title: 'Nhà sáng chế', steps: [1, 4, PROJECT_LIST.length], goal: (n) => `Làm xong ${n} dự án nhỏ` },
  { id: 'videos', title: 'Chăm xem', steps: [3, 15, COLLECTION_SIZES.videos], goal: (n) => `Xem hết ${n} video` },
  { id: 'exam', title: 'Vững tay', steps: [5, 8, 10], goal: (n) => `Đạt ${n} điểm khi thi thử` },
  { id: 'games', title: 'Biết chơi', steps: [3, 5, GAMES.length], goal: (n) => `Chơi ${n} trò khác nhau` },
  { id: 'robot', title: 'Bạn của Robot', steps: [10, 45, COLLECTION_SIZES.robotStars], goal: (n) => `Gom ${n} sao ở Robot Bibi` },
  { id: 'contest', title: 'Tuyển thủ', steps: [1, 20, 100], goal: (n) => `Giải được ${n} bài trong Đội tuyển` },
  { id: 'focus', title: 'Tập trung', steps: [30, 300, 1500], goal: (n) => `Học có bấm giờ ${n} phút` },
];

/** Thẻ từ hộp này trở lên là đã nhớ đúng nhiều lần, cách nhau vài ngày */
const SURE_BOX = 3;
const CONTEST_ITEM = /^dt-/;

const countOf = <T>(values: Record<string, T>, test: (value: T, key: string) => boolean): number =>
  Object.entries(values).filter(([key, value]) => test(value, key)).length;

/** Đã làm được tới đâu ở từng huy hiệu */
export function badgeCounts(p: LearningProgress): Record<BadgeId, number> {
  const { activity } = p;
  const days = Object.values(activity.days);
  const played = new Set(Object.keys(activity.games).map((key) => key.split(':')[0]));
  if (Object.keys(activity.robot).length > 0) played.add('robot');
  const examBest = Object.entries(activity.games).flatMap(([key, game]) => (key.startsWith('exam:') ? [game.best] : []));
  return {
    streak: Math.max(p.streak, longestRun(activeDates(activity, p.completedNodes))),
    nodes: Object.keys(p.completedNodes).length,
    boss: countOf(p.completedNodes, (_, id) => BOSS_NODE_IDS.has(id)),
    perfect: countOf(p.completedNodes, (node) => node.bestAccuracy >= 100),
    answers: days.reduce((sum, day) => sum + day.right, 0),
    // Bài viết code nào cũng có nhiều test, câu hỏi nhanh thì chỉ một
    code: countOf(p.itemResults, (r) => r.passed && r.totalTests > 1),
    mistakes: countOf(p.mistakes, isMastered),
    cards: countOf(activity.cards, (card) => card.box >= SURE_BOX),
    daily: Object.keys(activity.daily).length,
    traces: Object.keys(activity.traces).length,
    lab: Object.keys(activity.labs).length,
    project: finishedProjects(activity.projects),
    videos: Object.keys(activity.videos).length,
    exam: Math.floor(Math.max(0, ...examBest) / 10),
    games: GAMES.filter((game) => played.has(game.id)).length,
    robot: Object.values(activity.robot).reduce((sum, stars) => sum + stars, 0),
    contest: countOf(p.itemResults, (r, id) => r.passed && CONTEST_ITEM.test(id)),
    focus: days.reduce((sum, day) => sum + day.focus, 0),
  };
}

export const badgeKey = (id: BadgeId, tier: number): string => `${id}:${tier}`;

export interface BadgeView {
  info: BadgeInfo;
  /** Bậc đã nhận: 0 là chưa có, 3 là Vàng */
  tier: number;
  /** Ngày nhận bậc hiện tại */
  date: string | null;
  /** Mốc của bậc kế tiếp, null nếu đã đủ ba bậc */
  next: number | null;
  /** Đã làm được tới đâu, không vượt quá mốc kế tiếp */
  count: number;
}

export function badgeViews(p: LearningProgress): BadgeView[] {
  const counts = badgeCounts(p);
  return BADGES.map((info) => {
    const reached = info.steps.filter((step) => counts[info.id] >= step).length;
    const saved = [3, 2, 1].find((tier) => p.activity.badges[badgeKey(info.id, tier)]) ?? 0;
    const tier = Math.max(reached, saved);
    const next = info.steps[tier] ?? null;
    return {
      info,
      tier,
      date: p.activity.badges[badgeKey(info.id, tier)] ?? null,
      next,
      count: next === null ? counts[info.id] : Math.min(counts[info.id], next),
    };
  });
}

export interface NewBadge {
  key: string;
  info: BadgeInfo;
  tier: number;
}

/** Các bậc vừa đạt mà chưa ghi lại, theo thứ tự trong danh sách */
export function newBadges(p: LearningProgress): NewBadge[] {
  const counts = badgeCounts(p);
  return BADGES.flatMap((info) =>
    info.steps.flatMap((step, i) => {
      const key = badgeKey(info.id, i + 1);
      return counts[info.id] >= step && !p.activity.badges[key] ? [{ key, info, tier: i + 1 }] : [];
    }),
  );
}
