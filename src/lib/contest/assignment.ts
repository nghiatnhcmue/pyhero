// Kiểu dữ liệu và phép đổi dùng chung cho đề giáo viên ghép và đề giao cho lớp (máy chủ và trình duyệt cùng dùng).
// Chỉ nhập danh mục bộ đề, không nhập test, để gói máy chủ nhẹ.
import type { ContestProblemRef, ContestScoring, ContestSet } from '../../data/contest/types.ts';
import type { ExamAttempt } from './examStore.ts';
import { examTotals, icpcProblemResult, type ExamTotals, type ProblemStanding, type TestTally } from './scoring.ts';

export const MAX_TEACHER_SET_PROBLEMS = 12;
export const MIN_DURATION_MIN = 15;
export const MAX_DURATION_MIN = 600;
/** Cho phép gửi kết quả trễ một chút sau giờ kết thúc, vì chấm trên trình duyệt có thể còn đang chạy */
export const RESULT_GRACE_MS = 3 * 60_000;

export interface TeacherSetProblem {
  itemId: string;
  points: number;
}

/** Đề giáo viên tự ghép từ các bài chấm được */
export interface TeacherContestSet {
  id: string;
  title: string;
  durationMin: number;
  scoring: ContestScoring;
  problems: TeacherSetProblem[];
  createdAt: string;
  updatedAt: string;
}

/** Kết quả một bài, gửi từ trình duyệt; máy chủ tự tính điểm theo điểm tối đa trong bản chụp đề */
export interface ResultProblem extends TestTally {
  /** Số lần nộp. passed, total và share là của lần nộp cuối. */
  attempts: number;
  /** ICPC: phút nộp đúng đầu tiên, null nếu chưa đúng */
  solvedAtMin: number | null;
  /** ICPC: số lần sai trước lần đúng đầu tiên (hoặc tất cả các lần, nếu chưa đúng) */
  wrongBefore: number;
}

export interface ContestResultInfo {
  startedAt: string;
  endedAt: string | null;
  score: number;
  maxScore: number;
  penaltyMin: number;
  solved: number;
  problems: ResultProblem[];
}

export interface ContestAssignmentInfo {
  id: string;
  classroomId: string;
  classroomName: string;
  title: string;
  setRef: string;
  /** Bản chụp đề lúc giao: giáo viên sửa đề sau đó không làm đổi bài đang thi. Chưa đến giờ mở thì học sinh nhận danh sách bài trống. */
  set: ContestSet;
  problemCount: number;
  opensAt: string | null;
  closesAt: string | null;
  hideResults: boolean;
  createdAt: string;
  /** Chỉ có khi học sinh xem */
  myResult?: ContestResultInfo | null;
  /** Chỉ có khi giáo viên xem */
  startedCount?: number;
  finishedCount?: number;
  studentCount?: number;
}

export interface ScoreboardRow {
  studentId: string;
  displayName: string;
  avatar: string;
  rank: number | null;
  result: ContestResultInfo | null;
}

/** Chỉ mục bài chấm được: mã bài → bài đầu tiên mang mã đó trong danh mục */
export function buildProblemIndex(sets: ContestSet[]): Map<string, ContestProblemRef & { setTitle: string }> {
  const index = new Map<string, ContestProblemRef & { setTitle: string }>();
  for (const s of sets) {
    for (const p of s.problems) {
      if (p.itemId && !index.has(p.itemId)) index.set(p.itemId, { ...p, setTitle: s.title });
    }
  }
  return index;
}

/** Tên bài khi ghép vào đề mới: bỏ nhãn "Bài n" của đề gốc, giữ tên riêng nếu có */
function problemNameFrom(ref: ContestProblemRef & { setTitle: string }): string {
  if (ref.name && ref.name !== ref.label) return ref.name;
  return `${ref.setTitle} - ${ref.label}`;
}

export function teacherSetToContestSet(
  t: Pick<TeacherContestSet, 'id' | 'title' | 'durationMin' | 'scoring' | 'problems'>,
  index: Map<string, ContestProblemRef & { setTitle: string }>,
): ContestSet {
  return {
    id: t.id,
    title: t.title,
    kind: 'giao-vien',
    origin: 'teacher',
    durationMin: t.durationMin,
    scoring: t.scoring,
    problems: t.problems.map((p, i) => {
      const ref = index.get(p.itemId);
      return {
        label: t.scoring === 'icpc' ? String.fromCharCode(65 + i) : `Bài ${i + 1}`,
        name: ref ? problemNameFrom(ref) : p.itemId,
        vnoiCode: ref?.vnoiCode,
        itemId: p.itemId,
        points: t.scoring === 'icpc' ? 1 : p.points,
      };
    }),
  };
}

/** Đổi kết quả gửi lên thành bảng điểm để tính tổng bằng cùng một hàm với phòng thi */
export function standingsFromResult(set: ContestSet, problems: ResultProblem[]): ProblemStanding[] {
  return set.problems.map((p, i) => {
    const r = problems[i];
    const subs = [];
    if (r && p.itemId) {
      if (set.scoring === 'icpc') {
        for (let k = 0; k < r.wrongBefore; k += 1) subs.push({ atMin: 0, passed: 0, total: 1, verdicts: [] });
        if (r.solvedAtMin !== null) subs.push({ atMin: r.solvedAtMin, passed: 1, total: 1, verdicts: [] });
      } else if (r.total > 0) {
        subs.push({ atMin: 0, passed: r.passed, total: r.total, share: r.share, verdicts: [] });
      }
    }
    return { label: p.label, points: p.points, graded: Boolean(p.itemId), submissions: subs };
  });
}

export function totalsFromResult(set: ContestSet, problems: ResultProblem[]): ExamTotals {
  return examTotals(set.scoring, standingsFromResult(set, problems));
}

/** Kết quả gửi lên lớp, lấy từ lượt thi lưu trên máy */
export function resultFromAttempt(set: ContestSet, a: ExamAttempt): ResultProblem[] {
  return set.problems.map((p, i) => {
    const subs = a.problems[String(i)]?.submissions ?? [];
    const last = subs[subs.length - 1];
    const icpc = icpcProblemResult({ label: p.label, points: p.points, graded: true, submissions: subs });
    return {
      passed: last?.passed ?? 0,
      total: last?.total ?? 0,
      share: last?.share,
      attempts: subs.length,
      solvedAtMin: icpc.solved ? (icpc.solvedAtMin ?? 0) : null,
      wrongBefore: icpc.wrong,
    };
  });
}

/**
 * Gộp kết quả vừa gửi với kết quả đã có trên lớp. Đổi máy giữa chừng thì máy mới bắt đầu từ trang trắng:
 * bài nào máy này chưa nộp thì giữ kết quả cũ, không để điểm tụt về 0.
 */
export function mergeResultProblems(scoring: ContestScoring, saved: ResultProblem[], sent: ResultProblem[]): ResultProblem[] {
  return sent.map((r, i) => {
    const old = saved[i];
    if (!old || old.attempts === 0) return r;
    if (r.attempts === 0) return old;
    // ICPC: bài đã đúng thì tính theo lần đúng sớm nhất
    if (scoring === 'icpc' && old.solvedAtMin !== null && (r.solvedAtMin === null || r.solvedAtMin > old.solvedAtMin)) return old;
    return r;
  });
}

/** Xếp hạng: OI theo điểm; ICPC theo số bài rồi thời gian phạt. Hòa thì cùng hạng. Chưa làm thì không xếp hạng. */
export function rankRows(scoring: ContestScoring, rows: ScoreboardRow[]): ScoreboardRow[] {
  const key = (r: ScoreboardRow) => (r.result ? [scoring === 'oi' ? r.result.score : r.result.solved, -r.result.penaltyMin] : null);
  const sorted = [...rows].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    if (!ka || !kb) return ka ? -1 : kb ? 1 : a.displayName.localeCompare(b.displayName, 'vi');
    return kb[0] - ka[0] || kb[1] - ka[1] || a.displayName.localeCompare(b.displayName, 'vi');
  });
  let prev: number[] | null = null;
  let rank = 0;
  return sorted.map((r, i) => {
    const k = key(r);
    if (!k) return { ...r, rank: null };
    if (!prev || prev[0] !== k[0] || prev[1] !== k[1]) rank = i + 1;
    prev = k;
    return { ...r, rank };
  });
}
