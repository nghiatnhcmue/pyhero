// Kiểu dữ liệu cho mục Đội tuyển: bộ đề thi thật và bộ đề PyHero tự soạn.
import type { CodeBossExercise } from '../../types/curriculum.ts';

/**
 * tinh: đề thi cấp tỉnh, thành phố. tre: Tin học trẻ. khu-vuc: Duyên Hải, Olympic 30/4, các trường chuyên.
 * quoc-gia: VOI. icpc: ICPC. sinh-vien: Olympic Sinh viên. truc-tuyen: VNOI Cup. tu-luyen: PyHero tự soạn.
 * giao-vien: giáo viên ghép từ các bài chấm được của PyHero.
 */
export type ContestKind =
  | 'tinh'
  | 'tre'
  | 'khu-vuc'
  | 'quoc-gia'
  | 'icpc'
  | 'sinh-vien'
  | 'truc-tuyen'
  | 'tu-luyen'
  | 'giao-vien';

/** oi: điểm từng bài là tổng điểm các test đạt. icpc: chỉ tính bài đạt hết test, hòa thì xét thời gian. */
export type ContestScoring = 'oi' | 'icpc';

export interface ContestProblemRef {
  /** Nhãn trong bộ đề: "Bài 1", "A" */
  label: string;
  name: string;
  /** Mã bài trên VNOI, dùng để ghi nguồn và tìm bài. Bài tự soạn và đề thi không có trên VNOI thì không có. */
  vnoiCode?: string;
  /** Mã bài chấm trong PyHero. Không có nghĩa là PyHero chưa có đề và test. */
  itemId?: string;
  /** Điểm tối đa của bài */
  points: number;
}

export interface ContestSet {
  /** Mã ngắn, dùng trong mã bài: dt-<id>-a */
  id: string;
  title: string;
  kind: ContestKind;
  year?: number;
  /** real: đề thi thật. original: PyHero tự soạn. teacher: giáo viên ghép, có thể lẫn hai loại trên */
  origin: 'real' | 'original' | 'teacher';
  /** Thời gian làm bài gợi ý, tính bằng phút */
  durationMin: number;
  scoring: ContestScoring;
  problems: ContestProblemRef[];
  /** Bộ đề tự soạn: mã các bộ đề thật dùng làm khuôn (số bài, chủ đề, độ khó tăng dần) */
  basedOn?: string[];
  note?: string;
}

/** Bài chấm được trong mục Đội tuyển, gồm bài tự soạn và bài của đề thi thật có test của PyHero */
export type ContestItem = CodeBossExercise;

/** Mã bài của mục Đội tuyển: dt-<mã bộ đề>-<chữ cái>. Bộ đề nhiều bài nhất có 16 bài. */
export const CONTEST_ITEM_ID = /^dt-[a-z0-9]{2,12}-[a-p]$/;

export const CONTEST_KIND_LABEL: Record<ContestKind, string> = {
  tinh: 'Cấp tỉnh, thành phố',
  tre: 'Tin học trẻ',
  'khu-vuc': 'Khu vực, trường chuyên',
  'quoc-gia': 'Quốc gia',
  icpc: 'ICPC',
  'sinh-vien': 'Olympic Sinh viên',
  'truc-tuyen': 'VNOI Cup',
  'tu-luyen': 'PyHero tự soạn',
  'giao-vien': 'Giáo viên ghép',
};
