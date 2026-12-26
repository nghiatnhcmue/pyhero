// Bài chấm được của các bộ đề nằm trong thư mục items, mỗi bộ một tệp (tạo bằng scripts/contest/build.py).
import type { CodeBossExercise, ExerciseLevel } from '../../types/curriculum.ts';
import { level, prog, type TestSpec } from '../curriculum/build.ts';
import { makeInput, type RecipePart } from './recipe.ts';

export interface ExamItemData {
  id: string;
  level: ExerciseLevel;
  concept: string;
  /** Đề bài viết bằng lời của PyHero */
  prompt: string;
  /** Vào, Ra, Giới hạn */
  reqs: string[];
  sol: string;
  hints: string[];
  why: string;
  /** Vào ra bằng tệp <file>.INP và <file>.OUT */
  file?: string;
  io: TestSpec[];
  /** [công thức dựng dữ liệu vào, kết quả, gợi ý] */
  large?: [RecipePart[], string, string][];
  /** Điểm của từng test (io trước, large sau) khi đề chia điểm. Bỏ trống thì các test bằng điểm nhau. */
  points?: number[];
}

export function examItem(data: ExamItemData, title: string): CodeBossExercise {
  const { file } = data;
  const prompt = file ? `${data.prompt}\nChương trình đọc tệp ${file}.INP và ghi kết quả ra tệp ${file}.OUT.` : data.prompt;
  const [item] = level(data.level, [
    prog(data.id, data.concept, title, prompt, data.why, {
      io: data.io,
      large: data.large?.map(([parts, out, hint]) => [() => makeInput(parts), out, hint]),
      reqs: data.reqs,
      sol: data.sol,
      hints: data.hints,
      file,
      start: file ? `# Đọc dữ liệu từ tệp ${file}.INP, ghi kết quả ra tệp ${file}.OUT\n` : undefined,
    }),
  ]);
  data.points?.forEach((points, i) => (item.testCases[i].points = points));
  return item;
}
