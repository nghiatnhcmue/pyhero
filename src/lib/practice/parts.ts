/** Tổng ôn từng phần của lộ trình và giấy chứng nhận */
import { CURRICULUM_PARTS, CURRICULUM_UNITS } from '../../data/curriculum/index.ts';
import type { CurriculumUnit } from '../../types/curriculum.ts';
import type { ActivityState } from '../engine/activity.ts';
import { EXAM_FORMS, type ExamForm } from './exam.ts';

export interface CoursePart {
  /** Dùng trong đường dẫn: /practice/exam?part=1 */
  id: string;
  title: string;
  units: CurriculumUnit[];
  /** Đề 45 phút, kỷ lục ghi riêng cho từng phần */
  form: ExamForm;
}

export const COURSE_PARTS: readonly CoursePart[] = CURRICULUM_PARTS.map((part, i) => {
  const next = CURRICULUM_PARTS[i + 1]?.firstUnit ?? Infinity;
  const id = String(i + 1);
  return {
    id,
    title: part.title,
    units: CURRICULUM_UNITS.filter((u) => u.number >= part.firstUnit && u.number < next),
    form: { ...EXAM_FORMS.find((f) => f.id === 'full')!, id: `part-${id}`, title: `Tổng ôn Phần ${id}` },
  };
});

export const unitRange = ({ units }: CoursePart): string => `Unit ${units[0].number} đến Unit ${units.at(-1)!.number}`;

/** Từ chừng này điểm thì được giấy chứng nhận */
export const CERTIFICATE_POINTS = 8;

export interface PartResult {
  points: number;
  /** Ngày đạt điểm này */
  date: string;
  certified: boolean;
}

/** Điểm cao nhất của một phần, null nếu chưa làm */
export function partResult(activity: Pick<ActivityState, 'games'>, part: CoursePart): PartResult | null {
  const record = activity.games[`exam:${part.form.id}`];
  if (!record) return null;
  const points = record.best / 10;
  return { points, date: record.bestOn, certified: points >= CERTIFICATE_POINTS };
}
