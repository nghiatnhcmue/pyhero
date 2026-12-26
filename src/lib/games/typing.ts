/** Gõ code: chép lại đoạn code đúng từng ký tự, đo tốc độ và độ chính xác. */
import type { PoolItem } from './questions.ts';

const WORD = 5;
export const TYPING_SNIPPETS = 3;

/** Đoạn code hợp để luyện gõ: không dấu tiếng Việt (bộ gõ sẽ chen vào), 2–7 dòng, không quá dài */
export function isTypingSnippet(code: string): boolean {
  const lines = code.split('\n');
  return (
    lines.length >= 2 &&
    lines.length <= 7 &&
    code.length >= 28 &&
    code.length <= 170 &&
    lines.every((l) => l.length <= 46 && l.trim().length > 0 && l === l.trimEnd()) &&
    /^[\x20-\x7e\n]*$/.test(code)
  );
}

export function typingSnippets(pool: readonly PoolItem[]): Array<{ id: string; unitId: string; code: string }> {
  const seen = new Set<string>();
  return pool.flatMap(({ exercise, unitId }) => {
    const code =
      exercise.type === 'predict_output' || exercise.type === 'multiple_choice'
        ? exercise.code
        : exercise.type === 'code_boss'
          ? exercise.solutionCode
          : undefined;
    if (!code || seen.has(code) || !isTypingSnippet(code)) return [];
    seen.add(code);
    return [{ id: exercise.id, unitId, code }];
  });
}

const indentAt = (target: string, at: number): string => target.slice(at).match(/^ */)![0];

/**
 * Phần đã gõ sau khi tự thêm thụt lề: gõ xong một dòng thì con trỏ nhảy tới chữ đầu tiên của dòng sau,
 * giống trình soạn code. Phần gõ thừa so với mẫu bị bỏ.
 */
export function withAutoIndent(target: string, typed: string): string {
  if (typed.endsWith('\n') && target[typed.length - 1] === '\n') return typed + indentAt(target, typed.length);
  return typed.slice(0, target.length);
}

/** Xóa lùi ở đầu dòng thì xóa luôn phần thụt lề đã tự thêm và dấu xuống dòng */
export function deleteBack(target: string, typed: string): string {
  const line = typed.slice(typed.lastIndexOf('\n') + 1);
  const auto = indentAt(target, typed.length - line.length);
  if (typed.includes('\n') && line.length > 0 && line === auto) return typed.slice(0, typed.length - line.length - 1);
  return typed.slice(0, -1);
}

/** Số từ mỗi phút, quy ước 5 ký tự là một từ */
export function wordsPerMinute(chars: number, ms: number): number {
  return ms <= 0 ? 0 : Math.round((chars / WORD) * (60_000 / ms));
}

/** Độ chính xác tính trên mọi lần bấm phím, kể cả lần đã sửa lại */
export function typingAccuracy(chars: number, mistakes: number): number {
  return chars <= 0 ? 0 : Math.max(0, Math.round((chars / (chars + mistakes)) * 100));
}

export const typingXp = (accuracy: number): number => (accuracy >= 95 ? 12 : accuracy >= 85 ? 9 : 6);

export const typingScore = (wpm: number, accuracy: number): number => Math.round((wpm * accuracy) / 100);

/** Gõ sai liên tiếp chừng này ký tự thì phải xóa bớt mới gõ tiếp được */
export const MAX_PENDING_ERRORS = 6;

/** Số ký tự sai nằm liền nhau ở cuối phần đã gõ */
export function pendingErrors(target: string, typed: string): number {
  let n = 0;
  while (n < typed.length && typed[typed.length - 1 - n] !== target[typed.length - 1 - n]) n += 1;
  return n;
}
