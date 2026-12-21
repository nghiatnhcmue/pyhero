// Công cụ dựng bài cho các bộ đề PyHero tự soạn (originalSets*.ts).
import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { level, prog } from '../curriculum/build.ts';

/** [dữ liệu vào, kết quả, gợi ý nếu là test ẩn] */
export type Test = [string, string, string?];

export interface OriginalSpec {
  /** Dữ liệu vào, kết quả, giới hạn, cách chấm */
  format: string[];
  io: Test[];
  large?: Test[];
  sol: string;
  hints: string[];
}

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
  const [item] = level(lv, [
    prog(id, concept, `${title} (${file})`, statement, why, {
      io: spec.io,
      large: spec.large,
      reqs: spec.format,
      sol: spec.sol,
      hints: spec.hints,
      file,
      start: `# Đọc dữ liệu từ tệp ${file}.INP, ghi kết quả ra tệp ${file}.OUT\n`,
    }),
  ]);
  return item;
}

export const seq = (n: number, f: (i: number) => number | string) => Array.from({ length: n }, (_, i) => f(i)).join(' ');
export const lines = (n: number, f: (i: number) => number | string) =>
  Array.from({ length: n }, (_, i) => f(i)).join('\n');

/** Sinh số giả ngẫu nhiên cố định (Park–Miller) để test lớn lần nào cũng như nhau */
export function rng(seed: number) {
  let x = seed;
  return (n: number) => {
    x = (x * 48271) % 2147483647;
    return x % n;
  };
}
