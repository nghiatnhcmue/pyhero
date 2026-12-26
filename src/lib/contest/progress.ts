// Tính một lượt thi Đội tuyển vào tiến độ học: XP, trang Tiến bộ, huy hiệu và kỷ lục của từng bộ đề.
import type { ContestSet } from '../../data/contest/types.ts';
import type { CodeBossExercise } from '../../types/curriculum.ts';
import type { GameRecord, GameRun } from '../engine/activity.ts';
import type { ItemAttempt } from '../engine/learningState.ts';
import { itemXp, toDateStr } from '../engine/progress.ts';
import { isAssignedAttempt, standingsOf, type ExamAttempt, type ExamProblemState } from './examStore.ts';
import { examTotals, shareOf, type TestTally } from './scoring.ts';

const isFull = (s: TestTally) => s.total > 0 && s.passed === s.total;

/** Bản đã đạt, nếu còn giữ. Lượt thi cũ chỉ có code trong khung soạn, và chỉ đúng là bản đã đạt khi chưa sửa thêm. */
function passingCode(p: ExamProblemState): string | undefined {
  if (p.passedCode !== undefined) return p.passedCode;
  const last = p.submissions[p.submissions.length - 1];
  return isFull(last) && !p.dirty && !p.dropped ? p.code : undefined;
}

/**
 * Kết quả từng bài của một lượt thi đã xong. Lấy lần nộp tốt nhất, vì tiến độ học ghi việc đã làm được,
 * khác với điểm thi OI tính theo lần nộp cuối. Bài chưa nộp lần nào thì bỏ qua.
 */
export function itemAttemptsOf(
  set: ContestSet,
  attempt: ExamAttempt,
  items: ReadonlyMap<string, CodeBossExercise>,
): ItemAttempt[] {
  const day = toDateStr(new Date(attempt.endedAt ?? attempt.startedAt));
  return set.problems.flatMap((ref, i) => {
    const problem = attempt.problems[String(i)];
    const item = ref.itemId ? items.get(ref.itemId) : undefined;
    if (!item || !problem || problem.submissions.length === 0) return [];
    const best = problem.submissions.reduce((a, b) => (shareOf(b) > shareOf(a) ? b : a));
    const passed = isFull(best);
    const code = passed ? passingCode(problem) : problem.code;
    return [
      {
        itemId: item.id,
        passed,
        passedTests: best.passed,
        totalTests: best.total,
        ...(code?.trim() ? { code } : {}),
        xp: itemXp(true, item.level ?? 1),
        tries: problem.submissions.length,
        firstTry: isFull(problem.submissions[0]),
        day,
      },
    ];
  });
}

const recordKey = (setId: string) => `contest:${setId}`;

/** Điểm OI có thể lẻ, nên kỷ lục được lưu gấp 100 lần. ICPC lưu số bài đạt. */
const RECORD_SCALE = 100;

/** Kỷ lục của bộ đề, đi theo tài khoản sang máy khác. Đề giáo viên giao đã có bảng điểm của lớp nên không ghi. */
export function setRunOf(set: ContestSet, attempt: ExamAttempt): GameRun | null {
  if (isAssignedAttempt(attempt)) return null;
  const { score } = examTotals(set.scoring, standingsOf(set, attempt));
  return { key: recordKey(set.id), score: Math.round(score * RECORD_SCALE), xp: 0 };
}

export interface SetRecord {
  /** Điểm OI, hoặc số bài đạt nếu tính theo ICPC */
  best: number;
  plays: number;
}

export function setRecordOf(games: Readonly<Record<string, GameRecord>>, setId: string): SetRecord | null {
  const saved = games[recordKey(setId)];
  return saved ? { best: saved.best / RECORD_SCALE, plays: saved.plays } : null;
}
