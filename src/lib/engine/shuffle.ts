import type { Exercise } from '../../types/curriculum.ts';

export type Rng = () => number;

/** Bộ sinh số ngẫu nhiên theo khóa: cùng một khóa luôn cho cùng một dãy số */
export function seededRng(key: string): Rng {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates, không sửa mảng gốc */
export function shuffled<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function startsWithSequence(list: readonly string[], prefix: readonly string[]): boolean {
  return prefix.length <= list.length && prefix.every((v, i) => list[i] === v);
}

/** Trộn cho đến khi không còn nằm sẵn đúng thứ tự; luôn dừng và luôn cho kết quả hợp lệ */
export function shuffledAvoiding<T>(items: readonly T[], isGiveaway: (candidate: T[]) => boolean, rng: Rng): T[] {
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = shuffled(items, rng);
    if (!isGiveaway(candidate)) return candidate;
  }
  // Xoay vòng để tìm một cách xếp không lộ đáp án
  for (let shift = 1; shift < items.length; shift++) {
    const candidate = [...items.slice(shift), ...items.slice(0, shift)];
    if (!isGiveaway(candidate)) return candidate;
  }
  return [...items];
}

/**
 * Trả về bản sao của câu hỏi với các lựa chọn đã trộn và chỉ số đáp án tính lại,
 * để học sinh không thể đoán theo vị trí.
 */
export function shuffleExercise(exercise: Exercise, rng: Rng = Math.random): Exercise {
  switch (exercise.type) {
    case 'fill_blank_choice':
      return { ...exercise, options: shuffled(exercise.options, rng) };

    case 'multiple_choice':
    case 'predict_output': {
      const order = shuffled(exercise.options.map((_, i) => i), rng);
      return {
        ...exercise,
        options: order.map((i) => exercise.options[i]),
        correctIndex: order.indexOf(exercise.correctIndex),
      };
    }

    case 'fix_bug': {
      const order = shuffled(exercise.fixOptions.map((_, i) => i), rng);
      return {
        ...exercise,
        fixOptions: order.map((i) => exercise.fixOptions[i]),
        fixedPrograms: exercise.fixedPrograms && order.map((i) => exercise.fixedPrograms![i]),
        correctFixIndex: order.indexOf(exercise.correctFixIndex),
      };
    }

    case 'token_build':
      return {
        ...exercise,
        tokenBank: shuffledAvoiding(
          exercise.tokenBank,
          (bank) => startsWithSequence(bank, exercise.answerTokens),
          rng,
        ),
      };

    case 'parsons_order': {
      const solutionIds = exercise.solution.map((s) => s.id);
      return {
        ...exercise,
        linesPool: shuffledAvoiding(
          exercise.linesPool,
          (pool) => startsWithSequence(pool.map((l) => l.id), solutionIds),
          rng,
        ),
      };
    }

    case 'code_boss':
      return exercise;
  }
}
