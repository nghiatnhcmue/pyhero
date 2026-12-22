// Công cụ dựng bài cho các bộ đề PyHero tự soạn (originalSets*.ts).
import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { level, prog, type LargeTestSpec, type TestSpec } from '../curriculum/build.ts';

export { lines, rng, seq } from '../curriculum/bigData.ts';

export interface OriginalSpec {
  /** Dữ liệu vào, kết quả, giới hạn, cách chấm */
  format: string[];
  io: TestSpec[];
  large?: LargeTestSpec[];
  /** Phần điểm dành cho dữ liệu nhỏ, để cách làm chậm vẫn có điểm như đề thi thật */
  partial?: {
    /** Phần trăm số điểm của bài */
    percent: number;
    /** Điều kiện của phần này, viết như trong đề: "N ≤ 1000" */
    when: string;
    /** Test có thuộc phần này không. first là các số ở dòng đầu, input là cả tệp vào. */
    has: (first: number[], input: string) => boolean;
  };
  sol: string;
  hints: string[];
}

/** Mọi số từ dòng thứ hai trở đi đều không quá max */
export const restAtMost = (input: string, max: number) =>
  input.slice(input.indexOf('\n') + 1).split(/\s+/).every((x) => Number(x) <= max);

/** Bài tự soạn, vào ra bằng tệp <file>.INP và <file>.OUT như phòng thi */
export function bai(
  id: string,
  file: string,
  title: string,
  lv: ExerciseLevel,
  concept: string,
  statement: string,
  why: string,
  spec: OriginalSpec,
): CodeBossExercise {
  const { partial } = spec;
  const [item] = level(lv, [
    prog(id, concept, `${title} (${file})`, statement, why, {
      io: spec.io,
      large: spec.large,
      reqs: partial ? [...spec.format, `Chấm điểm: ${partial.percent}% số điểm dành cho các test có ${partial.when}.`] : spec.format,
      sol: spec.sol,
      hints: spec.hints,
      file,
      start: `# Đọc dữ liệu từ tệp ${file}.INP, ghi kết quả ra tệp ${file}.OUT\n`,
    }),
  ]);
  if (!partial || item.type !== 'code_boss') return item;
  let points: number[] | undefined;
  const share = () => {
    const small = item.testCases.map(({ stdin = '' }) => partial.has(stdin.split('\n', 1)[0].split(' ').map(Number), stdin));
    const count = small.filter(Boolean).length;
    return small.map((yes) => (yes ? partial.percent / count : (100 - partial.percent) / (small.length - count)));
  };
  // Muốn biết điểm phải dựng cả test lớn, nên chỉ tính khi chấm
  item.testCases.forEach((t, i) => Object.defineProperty(t, 'points', { get: () => (points ??= share())[i], enumerable: true }));
  return item;
}
