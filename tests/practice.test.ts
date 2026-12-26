import { describe, expect, it } from 'vitest';
import { CURRICULUM_UNITS, getExerciseById } from '../src/data/curriculum/index.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { gradeExercise } from '../src/lib/engine/grader.ts';
import { pickHeartPractice, pickJumpQuiz, pickMistakeDrill } from '../src/lib/engine/practice.ts';
import { shuffleExercise } from '../src/lib/engine/shuffle.ts';
import type { Exercise, FixBugExercise, PredictOutputExercise } from '../src/types/curriculum.ts';

/** Bộ sinh số giả ngẫu nhiên cố định để test luôn cho cùng kết quả */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
const allExercises = CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises));
const open = (exerciseId: string, over = {}) => ({ exerciseId, wrongCount: 1, consecutiveCorrect: 0, ...over });

describe('Trộn đáp án', () => {
  it('đáp án đúng vẫn được chấm đúng sau khi trộn, ở mọi câu', () => {
    const rng = seeded(7);
    for (const ex of allExercises) {
      const s = shuffleExercise(ex, rng);
      if (s.type === 'predict_output') {
        expect(s.options[s.correctIndex]).toBe((ex as PredictOutputExercise).options[(ex as PredictOutputExercise).correctIndex]);
        expect(gradeExercise(s, { type: 'predict_output', selectedIndex: s.correctIndex }).correct).toBe(true);
      } else if (s.type === 'fix_bug') {
        expect(s.fixOptions[s.correctFixIndex]).toBe((ex as FixBugExercise).fixOptions[(ex as FixBugExercise).correctFixIndex]);
      } else if (s.type === 'token_build') {
        expect(s.tokenBank.slice(0, s.answerTokens.length), ex.id).not.toEqual(s.answerTokens);
        expect([...s.tokenBank].sort()).toEqual([...(ex as typeof s).tokenBank].sort());
      } else if (s.type === 'parsons_order') {
        expect(s.linesPool.map((l) => l.id), ex.id).not.toEqual(s.solution.map((l) => l.id));
      }
    }
  });

  it('vị trí đáp án đúng trải đều cả 4 ô', () => {
    const rng = seeded(11);
    const seen = [0, 0, 0, 0];
    for (let round = 0; round < 10; round++) {
      for (const ex of allExercises) {
        const s = shuffleExercise(ex, rng);
        if (s.type === 'predict_output') seen[s.correctIndex]++;
        if (s.type === 'fix_bug') seen[s.correctFixIndex]++;
      }
    }
    const total = seen.reduce((a, b) => a + b, 0);
    for (const n of seen) expect(n / total).toBeGreaterThan(0.2);
  });
});

describe('Cách làm tương đương được chấm đúng', () => {
  const grade = (id: string, answer: Parameters<typeof gradeExercise>[1]) =>
    gradeExercise(getExerciseById(id)!.exercise, answer).correct;
  const flat = (...ids: string[]) => ({ type: 'parsons_order' as const, lines: ids.map((id) => ({ id, indent: 0 as const })) });

  it('đổi chỗ hai lệnh gán độc lập', () => {
    expect(grade('u1-n4-e2', flat('b', 'a', 'c'))).toBe(true);
    expect(grade('u1-n4-e2', flat('c', 'a', 'b'))).toBe(false);
    expect(grade('u2-n2-e3', flat('p2', 'p1', 'p3'))).toBe(true);
  });

  it('đổi hai vế của and và thứ tự ngoại lệ', () => {
    expect(grade('u3-n1-e4', { type: 'token_build', tokens: ['if', 'x <= 10', 'and', 'x >= 1', ':'] })).toBe(true);
    expect(
      grade('u8-n4-e4', { type: 'token_build', tokens: ['except', '(', 'ZeroDivisionError', ',', 'ValueError', ')', ':'] }),
    ).toBe(true);
  });
});

describe('Chọn câu luyện tập', () => {
  const today = '2026-12-16';
  const nodeOf = (ex: Exercise) => getExerciseById(ex.id)!.node.id;

  it('Hồi tim ưu tiên lỗi đến hạn, phần còn lại lấy từ chặng đã học', () => {
    const done = { 'unit-2-node-1': {}, 'unit-2-node-2': {} };
    const picked = pickHeartPractice({ 'u3-n1-e1': open('u3-n1-e1') }, done, today, seeded(3));
    expect(picked).toHaveLength(5);
    expect(picked[0].id).toBe('u3-n1-e1');
    for (const ex of picked.slice(1)) expect(Object.keys(done)).toContain(nodeOf(ex));
    expect(new Set(picked.map((e) => e.id)).size).toBe(5);
  });

  it('Hồi tim đổi câu giữa các lượt và người mới vẫn có đủ 5 câu', () => {
    const ids = (seed: number) => pickHeartPractice({}, {}, today, seeded(seed)).map((e) => e.id).join();
    expect(ids(1).split(',')).toHaveLength(5);
    expect(new Set([1, 2, 3, 4, 5].map(ids)).size).toBeGreaterThan(1);
  });

  it('Kho lỗi sai bỏ qua câu đã khắc phục và câu vừa ôn đúng hôm nay', () => {
    const picked = pickMistakeDrill(
      {
        a: open('u1-n1-e1', { consecutiveCorrect: 2 }),
        b: open('u1-n1-e2', { consecutiveCorrect: 1, lastCorrectDate: today }),
        c: open('u1-n1-e3'),
      },
      today,
    );
    expect(picked).toEqual(['u1-n1-e3']);
  });

  it('Kho lỗi sai ôn được cả câu trong Kho bài, lọc theo Unit hoặc ôn đúng một câu', () => {
    const early = { consecutiveCorrect: 1, lastCorrectDate: today };
    const mistakes = {
      'u1-n1-e1': open('u1-n1-e1', { wrongCount: 5 }),
      'b1-07': open('b1-07'),
      'b12-30': open('b12-30', early),
      'b2-11': open('b2-11', { consecutiveCorrect: 2 }),
    };
    expect(pickMistakeDrill(mistakes, today)).toEqual(['u1-n1-e1', 'b1-07']);
    expect(pickMistakeDrill(mistakes, today, { unitId: 'unit-1' })).toEqual(['u1-n1-e1', 'b1-07']);
    // Unit này chưa có câu nào đến hạn thì ôn sớm
    expect(pickMistakeDrill(mistakes, today, { unitId: 'unit-12' })).toEqual(['b12-30']);
    expect(pickMistakeDrill(mistakes, today, { unitId: 'unit-2' })).toEqual([]);
    expect(pickMistakeDrill(mistakes, today, { only: 'b2-11' })).toEqual(['b2-11']);
    expect(pickMistakeDrill(mistakes, today, { only: 'b9-99' })).toEqual([]);
  });

  it('Học vượt hỏi Unit ngay trước, không hỏi Boss và không lặp câu', () => {
    for (const unitId of UNIT_IDS.slice(1)) {
      const quiz = pickJumpQuiz(unitId, {}, seeded(5));
      expect(quiz.every((e) => e.type !== 'code_boss')).toBe(true);
      expect(new Set(quiz.map((e) => e.id)).size).toBe(quiz.length);
      expect(quiz).toHaveLength(unitId === 'unit-2' ? 5 : 7);
    }
    expect(pickJumpQuiz('unit-1')).toEqual([]);
  });
});
