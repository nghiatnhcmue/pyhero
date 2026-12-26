import type { ExerciseLevel, PredictOutputExercise } from '../../types/curriculum.ts';
import type { PoolItem } from '../games/questions.ts';

export const OUTPUT_TASKS_PER_RUN = 8;
export const OUTPUT_XP = 2;

export interface OutputTask {
  id: string;
  unitId: string;
  level: ExerciseLevel;
  prompt: string;
  code: string;
  answer: string;
  why: string;
  /** Câu gốc trong bài học hoặc Kho bài */
  exercise: PredictOutputExercise;
}

/** Các câu đoán kết quả mà chương trình chạy trọn vẹn, nên có đúng một kết quả để gõ lại */
export function outputTasks(pool: readonly PoolItem[]): OutputTask[] {
  return pool.flatMap(({ exercise, unitId, level }) => {
    if (exercise.type !== 'predict_output') return [];
    const answer = exercise.options[exercise.correctIndex];
    if (/^(?:[\s\S]*\n)?Lỗi \w+$/.test(answer)) return [];
    const { id, prompt, code, explanationVi: why } = exercise;
    return [{ id, unitId, level, prompt, code, answer, why, exercise }];
  });
}

/** Dấu cách cuối dòng và dòng trống cuối không nhìn thấy được nên bỏ qua */
function visibleLines(text: string): string[] {
  const lines = text.normalize('NFC').replace(/\r/g, '').split('\n').map((l) => l.trimEnd());
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/** null nếu đúng, còn sai thì trả về lời nhắc giúp tìm ra chỗ sai */
export function outputMistake(answer: string, typed: string): string | null {
  const want = visibleLines(answer);
  const got = visibleLines(typed);
  if (want.join('\n') === got.join('\n')) return null;
  if (got.length === 0) return 'Bạn chưa gõ gì cả.';
  const squeeze = (lines: string[]) => lines.join('\n').replace(/[ \t]/g, '');
  const noQuotes = (lines: string[]) => lines.join('\n').replace(/['"]/g, '');
  if (noQuotes(want) === noQuotes(got)) {
    return want.join('').length < got.join('').length
      ? 'print() in chuỗi ra không kèm dấu nháy.'
      : 'Chuỗi nằm trong danh sách, tuple, dict hay set thì in ra có dấu nháy đơn.';
  }
  if (squeeze(want) === squeeze(got)) return 'Đúng chữ rồi nhưng sai dấu cách.';
  if (want.join('').replace(/\s/g, '') === got.join('').replace(/\s/g, '')) {
    return `Đúng chữ rồi nhưng xuống dòng chưa đúng: kết quả có ${want.length} dòng.`;
  }
  if (want.join('\n').toLowerCase() === got.join('\n').toLowerCase()) return 'Sai chữ hoa, chữ thường.';
  if (want.length !== got.length) return `Kết quả có ${want.length} dòng, bạn gõ ${got.length} dòng.`;
  const line = want.findIndex((l, i) => l !== got[i]) + 1;
  const isFloat = /^-?\d+\.0$/.test(want[line - 1]) && want[line - 1] === `${got[line - 1]}.0`;
  if (isFloat) return `Dòng ${line} là số thực nên in ra có phần .0`;
  return want.length > 1 ? `Dòng ${line} chưa đúng.` : 'Chưa đúng, thử tính lại từng dòng code nhé.';
}
