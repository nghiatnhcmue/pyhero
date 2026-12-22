// Tính điểm và khớp tệp nộp cho mục Đội tuyển. Hàm thuần, không gọi Pyodide, để test được bằng vitest.
import type { ContestProblemRef, ContestScoring } from '../../data/contest/types.ts';

/** AC đúng, WA sai kết quả, TLE quá giờ, RE lỗi khi chạy, SKIP không chấm vì đã quá giờ nhiều lần */
export type TestVerdict = 'AC' | 'WA' | 'TLE' | 'RE' | 'SKIP';

/** Kết quả chấm một lần nộp */
export interface TestTally {
  passed: number;
  total: number;
  /** Phần điểm đạt được, từ 0 tới 1, khi các test không bằng điểm nhau. Không ghi thì mỗi test một phần bằng nhau. */
  share?: number;
}

export interface SubmissionRecord extends TestTally {
  /** Phút thứ mấy kể từ lúc bắt đầu thi (làm tròn xuống) */
  atMin: number;
  verdicts: TestVerdict[];
}

export interface ProblemStanding {
  label: string;
  points: number;
  /** Bài không có test PyHero thì không tính vào tổng */
  graded: boolean;
  submissions: SubmissionRecord[];
}

/** Phần điểm đạt được, từ 0 tới 1 */
export function shareOf({ passed, total, share }: TestTally): number {
  if (total <= 0 || passed <= 0) return 0;
  return passed >= total ? 1 : (share ?? passed / total);
}

/** Điểm OI: điểm tối đa nhân phần điểm đạt được, làm tròn 2 chữ số như Themis */
export function oiScore(points: number, tally: TestTally): number {
  return Math.round(points * shareOf(tally) * 100) / 100;
}

/** OI tính theo lần nộp cuối, giống chấm bài thi thật: chấm tệp còn lại trong máy lúc hết giờ */
export function problemOiScore(p: ProblemStanding): number {
  const last = p.submissions[p.submissions.length - 1];
  return last ? oiScore(p.points, last) : 0;
}

export interface IcpcProblemResult {
  solved: boolean;
  /** Số lần nộp sai trước lần đạt đầu tiên (hoặc tất cả các lần, nếu chưa đạt) */
  wrong: number;
  solvedAtMin?: number;
}

export function icpcProblemResult(p: ProblemStanding): IcpcProblemResult {
  let wrong = 0;
  for (const s of p.submissions) {
    if (s.total > 0 && s.passed === s.total) return { solved: true, wrong, solvedAtMin: s.atMin };
    wrong += 1;
  }
  return { solved: false, wrong };
}

/** Mỗi lần nộp sai trước khi đạt bị cộng 20 phút, như luật ICPC */
export const ICPC_WRONG_PENALTY_MIN = 20;

export interface ExamTotals {
  /** OI: tổng điểm. ICPC: số bài đạt */
  score: number;
  maxScore: number;
  /** ICPC: tổng thời gian phạt (phút). OI: 0 */
  penaltyMin: number;
  solvedCount: number;
  gradedCount: number;
}

export function examTotals(scoring: ContestScoring, problems: ProblemStanding[]): ExamTotals {
  const graded = problems.filter((p) => p.graded);
  let score = 0;
  let penaltyMin = 0;
  let solvedCount = 0;
  for (const p of graded) {
    const r = icpcProblemResult(p);
    if (scoring === 'oi') {
      score += problemOiScore(p);
      const last = p.submissions[p.submissions.length - 1];
      if (last && last.total > 0 && last.passed === last.total) solvedCount += 1;
    } else if (r.solved) {
      solvedCount += 1;
      score += 1;
      penaltyMin += (r.solvedAtMin ?? 0) + ICPC_WRONG_PENALTY_MIN * r.wrong;
    }
  }
  return {
    score: Math.round(score * 100) / 100,
    maxScore: scoring === 'oi' ? graded.reduce((s, p) => s + p.points, 0) : graded.length,
    penaltyMin,
    solvedCount,
    gradedCount: graded.length,
  };
}

/** Bỏ dấu tiếng Việt, đổi đ thành d, chỉ giữ chữ và số, viết hoa: "Bài 1" thành "BAI1" */
export function fileKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();
}

/**
 * Các tên tệp chấp nhận cho từng bài của một bộ đề: tên tệp vào ra, nhãn bài, và chữ cái theo thứ tự (A, B, …).
 * Chữ cái theo thứ tự chỉ dùng khi nhãn của bộ đề không phải chữ cái (đề ICPC hay bỏ chữ I, nên J có thể là bài thứ 9)
 * và không trùng tên thật của bài khác.
 */
export function acceptedFileKeysForSet(
  problems: Pick<ContestProblemRef, 'label'>[],
  ioFiles: (string | undefined)[],
): string[][] {
  const explicit = problems.map((p, i) => {
    const keys = new Set<string>([fileKey(p.label)]);
    const io = ioFiles[i];
    if (io) keys.add(fileKey(io));
    keys.delete('');
    return keys;
  });
  const claimed = new Set(explicit.flatMap((k) => [...k]));
  const lettersAreLabels = problems.some((p) => /^[A-Z]$/.test(fileKey(p.label)));
  return explicit.map((keys, i) => {
    const letter = String.fromCharCode(65 + i);
    if (!lettersAreLabels && i < 26 && !claimed.has(letter)) keys.add(letter);
    return [...keys];
  });
}

export interface UploadMatch {
  fileName: string;
  problemIndex: number;
}

export interface UploadPlan {
  matched: UploadMatch[];
  /** Tệp không trùng tên bài nào */
  unmatched: string[];
  /** Tệp không phải .py hoặc quá lớn */
  rejected: { fileName: string; reason: string }[];
  /** Hai tệp cùng trỏ vào một bài: chỉ nhận tệp đứng sau */
  replaced: string[];
}

export const MAX_UPLOAD_BYTES = 64 * 1024;

/**
 * Khớp tệp nộp với bài theo tên, giống Themis: TIENLE.py vào bài có tệp TIENLE.INP.
 * Không phân biệt hoa thường, chấp nhận thêm nhãn bài (BAI1.py) hoặc chữ cái (A.py).
 * Bỏ phần đuôi " (1)" mà trình duyệt tự thêm khi tải trùng tên.
 */
export function planUpload(
  files: { name: string; size: number }[],
  problems: { keys: string[] }[],
): UploadPlan {
  const plan: UploadPlan = { matched: [], unmatched: [], rejected: [], replaced: [] };
  const byProblem = new Map<number, UploadMatch>();
  for (const f of files) {
    const m = /^(.*)\.py$/i.exec(f.name.trim());
    if (!m) {
      plan.rejected.push({ fileName: f.name, reason: 'Chỉ nhận tệp .py' });
      continue;
    }
    if (f.size > MAX_UPLOAD_BYTES) {
      plan.rejected.push({ fileName: f.name, reason: 'Tệp lớn hơn 64 KB' });
      continue;
    }
    const key = fileKey(m[1].replace(/\s*\(\d+\)$/, ''));
    const idx = problems.findIndex((p) => p.keys.includes(key));
    if (idx < 0) {
      plan.unmatched.push(f.name);
      continue;
    }
    const prev = byProblem.get(idx);
    if (prev) plan.replaced.push(prev.fileName);
    byProblem.set(idx, { fileName: f.name, problemIndex: idx });
  }
  plan.matched = [...byProblem.values()].sort((a, b) => a.problemIndex - b.problemIndex);
  return plan;
}

/** Bỏ BOM và đổi xuống dòng kiểu Windows, vì tệp soạn trên Notepad hay Themis thường có cả hai */
export function cleanUploadedCode(text: string): string {
  return text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}
