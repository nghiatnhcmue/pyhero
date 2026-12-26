/**
 * Phần tiến độ nằm ngoài bản đồ học: trò chơi, thẻ ghi nhớ, thử thách mỗi ngày, bảng theo dõi biến, video, lịch học, ghi chú, dự án.
 * Trình duyệt và máy chủ dùng chung các hàm làm sạch và gộp ở đây.
 */
import { TOTAL_UNITS_COUNT } from '../../data/curriculum/unitIds.ts';
import { cleanMap, DATE, isDate, isObject, isoTime, KEY, mergeMaps, whole } from './clean.ts';
import { mergeNotes, sanitizeNotes, type NoteMap } from './notes.ts';
import { daysBetween } from './progress.ts';
import { mergeProjects, PROJECT_CODE_LIMIT, sanitizeProjects, type ProjectMap } from './projectWork.ts';

export interface GameRecord {
  best: number;
  /** Ngày đạt kỷ lục */
  bestOn: string;
  plays: number;
  /** Ngày chơi gần nhất, dạng YYYY-MM-DD */
  last: string;
}

export interface CardProgress {
  /** Hộp 1–5. Hộp càng cao thì càng lâu mới phải ôn lại. */
  box: number;
  /** Ngày ôn gần nhất */
  seen: string;
}

/** Việc đã làm trong một ngày */
export interface DayRecord {
  xp: number;
  /** Số câu hỏi nhanh trả lời đúng, sai */
  right: number;
  wrong: number;
  /** Số bài viết code vừa làm đạt */
  code: number;
  /** Số phút học có bấm giờ */
  focus: number;
}

/** Mức làm đúng ở một Unit (khóa 'unit-3') hoặc một dạng câu hỏi (khóa 'kind:fix_bug') */
export interface SkillRecord {
  /** Phần nghìn câu đúng, câu làm gần đây nặng hơn câu làm đã lâu */
  score: number;
  count: number;
  last: string;
}

/** Kế hoạch học do học sinh tự đặt */
export interface StudyPlan {
  /** Mục tiêu XP mỗi ngày */
  goalXp: number;
  /** Muốn học xong tới Unit số mấy, 0 là chưa đặt đích */
  untilUnit: number;
  /** Ngày muốn học xong, chuỗi rỗng nếu chưa đặt đích */
  by: string;
  /** Ngày bắt đầu kế hoạch và số chặng còn lại lúc đó, để biết đang nhanh hay chậm */
  from: string;
  total: number;
  /** Lúc lưu gần nhất: gộp hai máy thì bản lưu sau thắng */
  at: string;
}

export interface ActivityState {
  /** Kỷ lục từng trò, từng bộ đề Đội tuyển. Khóa là 'race', 'boss:unit-3' hoặc 'contest:tp01' */
  games: Record<string, GameRecord>;
  /** Số sao cao nhất ở từng màn Robot Bibi */
  robot: Record<string, number>;
  cards: Record<string, CardProgress>;
  /** Số câu đúng của thử thách từng ngày */
  daily: Record<string, number>;
  /** Ngày xem hết từng video lần đầu */
  videos: Record<string, string>;
  /** Ngày làm đúng hết từng bảng theo dõi biến lần đầu */
  traces: Record<string, string>;
  /** Ngày giải được thử thách của từng thuật toán trong Phòng thí nghiệm */
  labs: Record<string, string>;
  /** XP đã nhận từ trò chơi và luyện tự do trong ngày */
  bonusXp: { date: string; amount: number };
  /** Lịch học, khóa là ngày */
  days: Record<string, DayRecord>;
  skills: Record<string, SkillRecord>;
  /** Ngày nhận từng huy hiệu, khóa là 'streak:2' (huy hiệu Bền bỉ, bậc 2) */
  badges: Record<string, string>;
  plan: StudyPlan;
  notes: NoteMap;
  /** Bài làm của các dự án nhỏ */
  projects: ProjectMap;
}

/** Trò chơi và luyện tự do chỉ cho thêm chừng này XP mỗi ngày, để bảng xếp hạng vẫn dựa vào bài học */
export const BONUS_XP_PER_DAY = 80;
export const DAILY_CHALLENGE_XP = 30;
export const ROBOT_STAR_XP = 4;
export const VIDEO_XP = 5;
export const TRACE_XP = 10;
export const LAB_XP = 10;
export const PROJECT_STEP_XP = 10;

export const CARD_BOXES = 5;
/** Số ngày chờ trước khi ôn lại thẻ ở hộp 1, 2, 3, 4, 5 */
const CARD_WAIT_DAYS = [1, 2, 4, 8, 16];

/** Đủ cho mọi trò chơi, mọi trận Boss và hơn 200 bộ đề Đội tuyển */
const MAX_GAMES = 500;
const MAX_ROBOT_LEVELS = 120;
const MAX_CARDS = 800;
const MAX_VIDEOS = 300;
const MAX_TRACES = 200;
/** Chỉ giữ thử thách của hai tháng gần nhất */
const MAX_DAILY = 62;
/** Lịch học giữ hơn nửa năm, đủ một học kì */
const MAX_DAYS = 200;
const MAX_SKILLS = 60;
const MAX_BADGES = 200;
/** Các mức mục tiêu XP mỗi ngày học sinh được chọn */
export const GOAL_XP_CHOICES = [20, 50, 100, 150] as const;
/** Từ câu thứ 12 trở đi, mỗi câu mới chiếm 1/12 mức làm đúng */
const SKILL_MEMORY = 12;

const DEFAULT_PLAN: StudyPlan = { goalXp: 50, untilUnit: 0, by: '', from: '', total: 0, at: '' };

export function emptyActivity(): ActivityState {
  return {
    games: {},
    robot: {},
    cards: {},
    daily: {},
    videos: {},
    traces: {},
    labs: {},
    bonusXp: { date: '', amount: 0 },
    days: {},
    skills: {},
    badges: {},
    plan: DEFAULT_PLAN,
    notes: {},
    projects: {},
  };
}

const latestDays = <T>(days: Record<string, T>, max: number): Record<string, T> =>
  Object.keys(days).length <= max
    ? days
    : Object.fromEntries(
        Object.entries(days)
          .sort(([a], [b]) => (a < b ? 1 : -1))
          .slice(0, max),
      );

function sanitizePlan(raw: unknown): StudyPlan {
  if (!isObject(raw)) return DEFAULT_PLAN;
  const goalXp = GOAL_XP_CHOICES.find((xp) => xp === raw.goalXp) ?? DEFAULT_PLAN.goalXp;
  const at = isoTime(raw.at);
  const untilUnit = whole(raw.untilUnit, 0, TOTAL_UNITS_COUNT);
  if (untilUnit === 0 || !isDate(raw.by) || !isDate(raw.from)) return { ...DEFAULT_PLAN, goalXp, at };
  return { goalXp, untilUnit, by: raw.by, from: raw.from, total: whole(raw.total, 0, 1000), at };
}

/** Bỏ mọi thứ sai kiểu hoặc quá lớn. Dữ liệu này đến từ máy học sinh nên không tin được. */
export function sanitizeActivity(raw: unknown): ActivityState {
  const src = isObject(raw) ? raw : {};
  const bonus = isObject(src.bonusXp) ? src.bonusXp : {};
  const date = (v: unknown) => (isDate(v) ? v : null);
  return {
    games: cleanMap(src.games, KEY, MAX_GAMES, (v) =>
      isObject(v) && isDate(v.last)
        ? {
            best: whole(v.best, 0, 1_000_000),
            bestOn: isDate(v.bestOn) ? v.bestOn : v.last,
            plays: whole(v.plays, 1, 1_000_000),
            last: v.last,
          }
        : null,
    ),
    robot: cleanMap(src.robot, KEY, MAX_ROBOT_LEVELS, (v) => whole(v, 1, 3)),
    cards: cleanMap(src.cards, KEY, MAX_CARDS, (v) =>
      isObject(v) && isDate(v.seen) ? { box: whole(v.box, 1, CARD_BOXES), seen: v.seen } : null,
    ),
    daily: latestDays(cleanMap(src.daily, DATE, 400, (v) => whole(v, 0, 100)), MAX_DAILY),
    videos: cleanMap(src.videos, KEY, MAX_VIDEOS, date),
    traces: cleanMap(src.traces, KEY, MAX_TRACES, date),
    labs: cleanMap(src.labs, KEY, MAX_TRACES, date),
    bonusXp: isDate(bonus.date) ? { date: bonus.date, amount: whole(bonus.amount, 0, 10_000) } : { date: '', amount: 0 },
    days: latestDays(
      cleanMap(src.days, DATE, 2 * MAX_DAYS, (v) =>
        isObject(v)
          ? {
              xp: whole(v.xp, 0, 100_000),
              right: whole(v.right, 0, 10_000),
              wrong: whole(v.wrong, 0, 10_000),
              code: whole(v.code, 0, 1000),
              focus: whole(v.focus, 0, 1440),
            }
          : null,
      ),
      MAX_DAYS,
    ),
    skills: cleanMap(src.skills, KEY, MAX_SKILLS, (v) =>
      isObject(v) && isDate(v.last)
        ? { score: whole(v.score, 0, 1000), count: whole(v.count, 1, 1_000_000), last: v.last }
        : null,
    ),
    badges: cleanMap(src.badges, KEY, MAX_BADGES, date),
    plan: sanitizePlan(src.plan),
    notes: sanitizeNotes(src.notes),
    projects: sanitizeProjects(src.projects),
  };
}

const earlier = (a: string, b: string) => (a <= b ? a : b);

/** Gộp hai máy của cùng một người. Không bao giờ làm mất kỷ lục hay sao đã có. */
export function mergeActivity(saved: ActivityState, incoming: ActivityState): ActivityState {
  return {
    games: mergeMaps(saved.games, incoming.games, (x, y) => ({
      best: Math.max(x.best, y.best),
      bestOn: x.best === y.best ? earlier(x.bestOn, y.bestOn) : x.best > y.best ? x.bestOn : y.bestOn,
      plays: Math.max(x.plays, y.plays),
      last: x.last > y.last ? x.last : y.last,
    })),
    robot: mergeMaps(saved.robot, incoming.robot, Math.max),
    // Lần ôn sau cùng mới đúng: thẻ vừa quên phải về hộp 1 dù trước đó ở hộp cao hơn
    cards: mergeMaps(saved.cards, incoming.cards, (x, y) => (x.seen > y.seen ? x : y)),
    daily: latestDays(mergeMaps(saved.daily, incoming.daily, Math.max), MAX_DAILY),
    videos: mergeMaps(saved.videos, incoming.videos, earlier),
    traces: mergeMaps(saved.traces, incoming.traces, earlier),
    labs: mergeMaps(saved.labs, incoming.labs, earlier),
    bonusXp:
      saved.bonusXp.date === incoming.bonusXp.date
        ? { date: saved.bonusXp.date, amount: Math.max(saved.bonusXp.amount, incoming.bonusXp.amount) }
        : saved.bonusXp.date > incoming.bonusXp.date
          ? saved.bonusXp
          : incoming.bonusXp,
    days: latestDays(
      mergeMaps(saved.days, incoming.days, (x, y) => ({
        xp: Math.max(x.xp, y.xp),
        right: Math.max(x.right, y.right),
        wrong: Math.max(x.wrong, y.wrong),
        code: Math.max(x.code, y.code),
        focus: Math.max(x.focus, y.focus),
      })),
      MAX_DAYS,
    ),
    skills: mergeMaps(saved.skills, incoming.skills, (x, y) => (x.count > y.count ? x : y)),
    badges: mergeMaps(saved.badges, incoming.badges, earlier),
    plan: saved.plan.at > incoming.plan.at ? saved.plan : incoming.plan,
    notes: mergeNotes(saved.notes, incoming.notes),
    projects: mergeProjects(saved.projects, incoming.projects),
  };
}

const EMPTY_DAY: DayRecord = { xp: 0, right: 0, wrong: 0, code: 0, focus: 0 };

export const dayOf = (activity: ActivityState, date: string): DayRecord => activity.days[date] ?? EMPTY_DAY;

/** Cộng thêm việc vừa làm vào lịch học của ngày đó */
export function addToDay(activity: ActivityState, date: string, gain: Partial<DayRecord>): ActivityState {
  const old = dayOf(activity, date);
  const day = { ...old };
  for (const key of Object.keys(gain) as Array<keyof DayRecord>) day[key] = old[key] + (gain[key] ?? 0);
  return { ...activity, days: latestDays({ ...activity.days, [date]: day }, MAX_DAYS) };
}

/** Cập nhật mức làm đúng của Unit và dạng câu hỏi sau một câu trả lời */
export function noteSkills(activity: ActivityState, keys: readonly string[], right: boolean, today: string): ActivityState {
  const skills = { ...activity.skills };
  for (const key of keys) {
    const old = skills[key] ?? { score: 0, count: 0, last: today };
    const count = old.count + 1;
    const weight = 1 / Math.min(count, SKILL_MEMORY);
    skills[key] = { score: Math.round(old.score + ((right ? 1000 : 0) - old.score) * weight), count, last: today };
  }
  return { ...activity, skills };
}

/** Ghi các huy hiệu vừa đạt. Huy hiệu đã có thì giữ nguyên ngày nhận đầu tiên. */
export function addBadges(activity: ActivityState, keys: readonly string[], today: string): ActivityState {
  const fresh = keys.filter((key) => !activity.badges[key]);
  if (fresh.length === 0) return activity;
  return { ...activity, badges: { ...activity.badges, ...Object.fromEntries(fresh.map((key) => [key, today])) } };
}

export function bonusXpLeft(activity: ActivityState, today: string): number {
  return Math.max(0, BONUS_XP_PER_DAY - (activity.bonusXp.date === today ? activity.bonusXp.amount : 0));
}

export interface ActivityResult {
  activity: ActivityState;
  /** XP thực nhận */
  xp: number;
}

function takeBonusXp(activity: ActivityState, wanted: number, today: string): ActivityResult {
  const xp = Math.min(Math.max(0, Math.floor(wanted)), bonusXpLeft(activity, today));
  if (xp === 0) return { activity, xp };
  const used = activity.bonusXp.date === today ? activity.bonusXp.amount : 0;
  return { activity: { ...activity, bonusXp: { date: today, amount: used + xp } }, xp };
}

export interface GameRun {
  /** Khóa kỷ lục: 'race', 'boss:unit-3', 'contest:tp01' */
  key: string;
  score: number;
  xp: number;
}

export function finishGameRun(
  activity: ActivityState,
  run: GameRun,
  today: string,
): ActivityResult & { isRecord: boolean; best: number } {
  const old = activity.games[run.key];
  const score = Math.max(0, Math.floor(run.score));
  const best = Math.max(old?.best ?? 0, score);
  const bestOn = old && score <= old.best ? old.bestOn : today;
  const rewarded = takeBonusXp(activity, run.xp, today);
  return {
    activity: {
      ...rewarded.activity,
      games: { ...activity.games, [run.key]: { best, bestOn, plays: (old?.plays ?? 0) + 1, last: today } },
    },
    xp: rewarded.xp,
    best,
    isRecord: score > (old?.best ?? 0),
  };
}

/** Mỗi sao mới của một màn chỉ được thưởng một lần */
export function finishRobotLevel(activity: ActivityState, levelId: string, stars: number): ActivityResult {
  const old = activity.robot[levelId] ?? 0;
  if (stars <= old) return { activity, xp: 0 };
  return { activity: { ...activity, robot: { ...activity.robot, [levelId]: stars } }, xp: (stars - old) * ROBOT_STAR_XP };
}

export function isCardDue(progress: CardProgress | undefined, today: string): boolean {
  if (!progress) return true;
  return daysBetween(progress.seen, today) >= CARD_WAIT_DAYS[progress.box - 1];
}

/** Nhớ thì lên một hộp, quên thì về hộp 1. Ôn trước hạn không được lên hộp. */
export function reviewCard(activity: ActivityState, cardId: string, remembered: boolean, today: string): ActivityResult {
  const old = activity.cards[cardId];
  const due = isCardDue(old, today);
  if (remembered && !due) return { activity, xp: 0 };
  const box = remembered ? Math.min(CARD_BOXES, (old?.box ?? 0) + 1) : 1;
  const next = { ...activity, cards: { ...activity.cards, [cardId]: { box, seen: today } } };
  return remembered ? takeBonusXp(next, 1, today) : { activity: next, xp: 0 };
}

/** Thử thách mỗi ngày chỉ thưởng ở lần làm đầu trong ngày */
export function finishDailyChallenge(activity: ActivityState, date: string, correct: number): ActivityResult {
  const done = date in activity.daily;
  return {
    activity: {
      ...activity,
      daily: latestDays({ ...activity.daily, [date]: Math.max(activity.daily[date] ?? 0, correct) }, MAX_DAILY),
    },
    xp: done ? 0 : DAILY_CHALLENGE_XP,
  };
}

/** Số ngày liền làm thử thách, tính tới hôm nay (hoặc hôm qua nếu hôm nay chưa làm) */
export function dailyChallengeStreak(activity: ActivityState, today: string): number {
  const days = Object.keys(activity.daily).sort().reverse();
  let streak = 0;
  let expected = days[0] === today ? 0 : 1;
  for (const day of days) {
    const ago = daysBetween(day, today);
    if (ago < 0) continue;
    if (ago !== expected) break;
    streak += 1;
    expected += 1;
  }
  return streak;
}

function finishOnce(
  activity: ActivityState,
  field: 'videos' | 'traces' | 'labs',
  id: string,
  today: string,
  xp: number,
): ActivityResult {
  if (activity[field][id]) return { activity, xp: 0 };
  return { activity: { ...activity, [field]: { ...activity[field], [id]: today } }, xp };
}

export const finishVideo = (activity: ActivityState, id: string, today: string): ActivityResult =>
  finishOnce(activity, 'videos', id, today, VIDEO_XP);

export const finishTrace = (activity: ActivityState, id: string, today: string): ActivityResult =>
  finishOnce(activity, 'traces', id, today, TRACE_XP);

export const finishLab = (activity: ActivityState, id: string, today: string): ActivityResult =>
  finishOnce(activity, 'labs', id, today, LAB_XP);

/** Lưu bài làm của một dự án. Bước nào đạt lần đầu thì được thưởng, làm lại từ đầu thì không thưởng nữa. */
export function saveProject(
  activity: ActivityState,
  id: string,
  { step, code, at }: { step: number; code: string; at: string },
  today: string,
): ActivityResult {
  const best = activity.projects[id]?.best ?? 0;
  const work = { step, best: Math.max(best, step), code: code.slice(0, PROJECT_CODE_LIMIT), at };
  const saved = { ...activity, projects: { ...activity.projects, [id]: work } };
  return step > best ? { activity: addToDay(saved, today, { code: 1 }), xp: PROJECT_STEP_XP } : { activity: saved, xp: 0 };
}
