// Lưu lượt thi Đội tuyển trên máy (localStorage), tách theo tài khoản vì máy phòng học dùng chung.
// Chưa đồng bộ lên máy chủ: kết quả chỉ để tự luyện.
import type { ContestScoring, ContestSet } from '../../data/contest/types.ts';
import type { ExamTestResult } from './examGrader.ts';
import type { ProblemStanding, SubmissionRecord } from './scoring.ts';

export interface StoredSubmission extends SubmissionRecord {
  /** Chỉ lần nộp cuối của mỗi bài giữ chi tiết từng test, để xem lại sau giờ thi */
  results?: ExamTestResult[];
}

export interface ExamProblemState {
  code: string;
  submissions: StoredSubmission[];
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
  /** Khóa là số thứ tự bài trong bộ đề */
  problems: Record<string, ExamProblemState>;
}

interface ContestStore {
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

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadContestStore(owner: string): ContestStore {
  const raw = storage()?.getItem(KEY_PREFIX + owner);
  if (!raw) return emptyStore();
  try {
    const parsed = JSON.parse(raw) as ContestStore;
    if (parsed?.version !== 1 || !Array.isArray(parsed.history)) return emptyStore();
    return parsed;
  } catch {
    return emptyStore();
  }
}

/** Trả về false nếu bộ nhớ trình duyệt đầy: khi đó bỏ bớt lịch sử cũ rồi thử lại một lần */
export function saveContestStore(owner: string, store: ContestStore): boolean {
  const s = storage();
  if (!s) return false;
  const write = (st: ContestStore) => s.setItem(KEY_PREFIX + owner, JSON.stringify(st));
  try {
    write(store);
    return true;
  } catch {
    try {
      write({ ...store, history: store.history.slice(0, 5) });
      return true;
    } catch {
      return false;
    }
  }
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

export function isExpired(a: ExamAttempt, now = Date.now()): boolean {
  return now >= deadlineOf(a);
}

/** Thêm một lần nộp; các lần trước bỏ chi tiết từng test cho nhẹ */
export function addSubmission(a: ExamAttempt, index: number, code: string, sub: StoredSubmission): ExamAttempt {
  const key = String(index);
  const prev = a.problems[key] ?? { code: '', submissions: [] };
  const older = prev.submissions.map(({ results: _drop, ...rest }) => rest);
  return {
    ...a,
    problems: { ...a.problems, [key]: { code: code.slice(0, CODE_LIMIT), submissions: [...older, sub] } },
  };
}

export function setCode(a: ExamAttempt, index: number, code: string): ExamAttempt {
  const key = String(index);
  const prev = a.problems[key] ?? { code: '', submissions: [] };
  return { ...a, problems: { ...a.problems, [key]: { ...prev, code: code.slice(0, CODE_LIMIT) } } };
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
