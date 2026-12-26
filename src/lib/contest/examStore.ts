// Lưu lượt thi Đội tuyển trên máy (localStorage), tách theo tài khoản vì máy phòng học dùng chung.
// Bài làm chỉ nằm trên máy. Riêng đề giáo viên giao thì kết quả từng bài được gửi lên lớp (TeamPage).
import type { ContestScoring, ContestSet } from '../../data/contest/types.ts';
import { readLocalJson, writeLocal } from '../localStore.ts';
import type { ExamTestResult } from './examGrader.ts';
import { shareOf, type ProblemStanding, type SubmissionRecord } from './scoring.ts';

export interface StoredSubmission extends SubmissionRecord {
  /** Chỉ lần nộp cuối của mỗi bài giữ chi tiết từng test, để xem lại sau giờ thi */
  results?: ExamTestResult[];
  /** Phòng thi tự nộp lúc kết thúc, không phải học sinh bấm */
  auto?: boolean;
}

export interface ExamProblemState {
  code: string;
  submissions: StoredSubmission[];
  /** Code đã sửa sau lần nộp cuối */
  dirty?: boolean;
  /** Code còn lại lúc kết thúc đã được chấm nhưng không cao điểm hơn lần nộp cuối, nên không tính */
  dropped?: { passed: number; total: number };
  /** Bản đã đạt hết test, giữ lại khi học sinh sửa tiếp trong khung soạn */
  passedCode?: string;
}

export interface ExamAttempt {
  id: string;
  setId: string;
  setTitle: string;
  scoring: ContestScoring;
  durationMin: number;
  startedAt: number;
  endedAt?: number;
  /** Ẩn kết quả chấm đến khi kết thúc, giống thi thật */
  hideResults: boolean;
  /** Đề giáo viên giao: giờ đóng đề (ms), hết giờ sớm hơn nếu đóng đề trước khi hết thời gian làm bài */
  closesAt?: number;
  /** Đề giáo viên giao: bản chụp đề, để thi tiếp khi mất mạng và xem lại được cả khi giáo viên đã gỡ đề */
  set?: ContestSet;
  /** Khóa là số thứ tự bài trong bộ đề */
  problems: Record<string, ExamProblemState>;
  /** XP nhận được từ lượt thi. Có trường này nghĩa là lượt thi đã được tính vào tiến độ học. */
  xp?: number;
}

export interface ContestStore {
  version: 1;
  active: ExamAttempt | null;
  history: ExamAttempt[];
}

const KEY_PREFIX = 'pyhero_contest_v1:';
export const HISTORY_LIMIT = 20;
const CODE_LIMIT = 64 * 1024;

function emptyStore(): ContestStore {
  return { version: 1, active: null, history: [] };
}

export function loadContestStore(owner: string): ContestStore {
  const saved = readLocalJson(KEY_PREFIX + owner) as ContestStore | null;
  return saved?.version === 1 && Array.isArray(saved.history) ? saved : emptyStore();
}

/** Trả về false nếu bộ nhớ trình duyệt đầy: khi đó bỏ bớt lịch sử cũ rồi thử lại một lần */
export function saveContestStore(owner: string, store: ContestStore): boolean {
  const write = (st: ContestStore) => writeLocal(KEY_PREFIX + owner, JSON.stringify(st));
  return write(store) || write({ ...store, history: store.history.slice(0, 5) });
}

export function newAttempt(
  set: ContestSet,
  hideResults: boolean,
  starter: (index: number) => string,
  now = Date.now(),
  closesAt?: number,
): ExamAttempt {
  const problems: Record<string, ExamProblemState> = {};
  set.problems.forEach((_, i) => {
    problems[String(i)] = { code: starter(i), submissions: [] };
  });
  return {
    id: `${set.id}-${now.toString(36)}`,
    setId: set.id,
    setTitle: set.title,
    scoring: set.scoring,
    durationMin: set.durationMin,
    startedAt: now,
    hideResults,
    ...(closesAt ? { closesAt } : {}),
    problems,
  };
}

export function deadlineOf(a: ExamAttempt): number {
  const byDuration = a.startedAt + a.durationMin * 60_000;
  return a.closesAt ? Math.min(byDuration, a.closesAt) : byDuration;
}

/** Lượt thi đề giáo viên giao: mã bộ đề là mã lần giao (ca_…), kết quả được gửi lên lớp */
export function isAssignedAttempt(a: Pick<ExamAttempt, 'setId'>): boolean {
  return a.setId.startsWith('ca_');
}

export function isExpired(a: ExamAttempt, now = Date.now()): boolean {
  return now >= deadlineOf(a);
}

/**
 * Bài trong đề thầy cô giao đang thi dở trên máy này. Mở riêng bài đó để luyện thì sẽ thấy gợi ý và lời giải,
 * nên phải nộp bài thi xong mới luyện được.
 */
export function itemsUnderExam(owner: string, now = Date.now()): ReadonlySet<string> {
  const { active } = loadContestStore(owner);
  const running = active && isAssignedAttempt(active) && !isExpired(active, now);
  return new Set(running ? active.set?.problems.flatMap((p) => p.itemId ?? []) : []);
}

function withProblem(a: ExamAttempt, index: number, next: ExamProblemState): ExamAttempt {
  return { ...a, problems: { ...a.problems, [String(index)]: next } };
}

const isFullScore = (s: SubmissionRecord) => s.total > 0 && s.passed === s.total;

/** Thêm một lần nộp; các lần trước bỏ chi tiết từng test cho nhẹ */
export function addSubmission(a: ExamAttempt, index: number, code: string, sub: StoredSubmission): ExamAttempt {
  const submitted = code.slice(0, CODE_LIMIT);
  const prev = a.problems[String(index)] ?? { code: submitted, submissions: [] };
  const older = prev.submissions.map(({ results: _drop, ...rest }) => rest);
  const passedCode = isFullScore(sub) ? submitted : prev.passedCode;
  // Chấm mất vài giây, trong lúc đó học sinh có thể đã gõ tiếp: giữ code đang có trong khung soạn
  return withProblem(a, index, {
    code: prev.code,
    submissions: [...older, sub],
    dirty: prev.code !== submitted,
    ...(passedCode === undefined ? {} : { passedCode }),
  });
}

/**
 * Ghi lần phòng thi tự nộp lúc kết thúc. Hết giờ khi đang sửa dở thì code thường hỏng,
 * nên lần này chỉ được tính nếu cao điểm hơn lần học sinh nộp cuối cùng.
 */
export function addAutoSubmission(a: ExamAttempt, index: number, code: string, sub: StoredSubmission): ExamAttempt {
  const prev = a.problems[String(index)];
  const last = prev?.submissions[prev.submissions.length - 1];
  const better = !last || (a.scoring === 'icpc' ? isFullScore(sub) : shareOf(sub) > shareOf(last));
  if (better) return addSubmission(a, index, code, { ...sub, auto: true });
  return withProblem(a, index, { ...prev, dirty: false, dropped: { passed: sub.passed, total: sub.total } });
}

export function setCode(a: ExamAttempt, index: number, code: string): ExamAttempt {
  const prev = a.problems[String(index)] ?? { code: '', submissions: [] };
  const next = code.slice(0, CODE_LIMIT);
  return next === prev.code ? a : withProblem(a, index, { ...prev, code: next, dirty: true });
}

/** Còn code chưa nộp, và chấm thêm thì điểm có thể tăng: lúc kết thúc phải nộp nốt bài này */
export function hasPendingCode(a: ExamAttempt, index: number, starter: string): boolean {
  const p = a.problems[String(index)];
  if (!p?.code.trim()) return false;
  const last = p.submissions[p.submissions.length - 1];
  if (!last) return p.code.trim() !== starter.trim();
  const done = a.scoring === 'icpc' ? p.submissions.some(isFullScore) : isFullScore(last);
  return Boolean(p.dirty) && !done;
}

export function finishAttempt(store: ContestStore, attempt: ExamAttempt, now = Date.now()): ContestStore {
  const done = { ...attempt, endedAt: Math.min(now, deadlineOf(attempt)) };
  return { version: 1, active: null, history: [done, ...store.history.filter((h) => h.id !== done.id)].slice(0, HISTORY_LIMIT) };
}

export function standingsOf(set: ContestSet, a: ExamAttempt): ProblemStanding[] {
  return set.problems.map((p, i) => ({
    label: p.label,
    points: p.points,
    graded: Boolean(p.itemId),
    submissions: a.problems[String(i)]?.submissions ?? [],
  }));
}

export function minutesSinceStart(a: ExamAttempt, now = Date.now()): number {
  return Math.max(0, Math.floor((Math.min(now, deadlineOf(a)) - a.startedAt) / 60_000));
}
