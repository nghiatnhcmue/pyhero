/** Săn bọ: tìm dòng sai trong chương trình rồi chọn cách sửa. */
import type { FixBugExercise } from '../../types/curriculum.ts';

export const HUNT_ROUNDS = 6;
export const HUNT_BEST = HUNT_ROUNDS * 100;

/** Mỗi con bọ tối đa 100 điểm: trừ theo số lần chỉ nhầm dòng, chọn sai cách sửa và thời gian */
export function huntPoints(wrongLines: number, wrongFixes: number, seconds: number): number {
  return Math.max(10, 100 - wrongLines * 20 - wrongFixes * 25 - Math.min(30, Math.floor(seconds / 3)));
}

export const huntXp = (score: number): number => Math.max(4, Math.round((score / HUNT_BEST) * 20));

export interface HuntClue {
  /** Chương trình định làm gì, null khi đề chỉ nói về dòng sai */
  story: string | null;
  /** Thông báo của Python hoặc kết quả sai đang in ra */
  symptom: string;
  /** Kết quả cần có, null khi đã nằm trong symptom */
  wanted: string | null;
}

/** Đề của câu bắt lỗi thường nói luôn dòng nào sai. Bỏ những câu đó, chỉ giữ phần kể chương trình cần làm gì. */
export function huntClue(ex: Pick<FixBugExercise, 'prompt' | 'tracebackRaw' | 'fixedStdout'>): HuntClue {
  const story = ex.prompt
    .split(/(?<=[.:!?])\s+/)
    .filter((s) => !/dòng \d/i.test(s) && !/^(Hãy )?(chọn|sửa|tìm)/i.test(s))
    .join(' ')
    .trim();
  const wanted = ex.fixedStdout?.trim() ?? '';
  return {
    story: story || null,
    symptom: ex.tracebackRaw,
    wanted: wanted && !ex.tracebackRaw.includes(wanted) ? wanted : null,
  };
}
