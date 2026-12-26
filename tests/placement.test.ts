import { describe, expect, it } from 'vitest';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { emptyActivity, finishGameRun } from '../src/lib/engine/activity.ts';
import { seededRng } from '../src/lib/engine/shuffle.ts';
import { loadBankPool } from '../src/lib/games/questions.ts';
import { buildExam } from '../src/lib/practice/exam.ts';
import { CERTIFICATE_POINTS, COURSE_PARTS, partResult, unitRange } from '../src/lib/practice/parts.ts';
import { MAX_ASKS, placementQuestion, placementStep, type PlacementAnswer, type PlacementAsk } from '../src/lib/practice/placement.ts';

/** Cho một người học làm trọn lượt. reply trả lời câu hỏi của từng Unit. */
function take(reply: (unit: number) => PlacementAnswer): { startAt: number; asks: PlacementAsk[] } {
  const asks: PlacementAsk[] = [];
  for (;;) {
    const step = placementStep(asks);
    if ('startAt' in step) return { startAt: step.startAt, asks };
    asks.push({ unit: step.ask, answer: reply(step.ask) });
  }
}

/** Biết chắc các Unit đầu, gặp phần chưa học thì nói là chưa học */
const honest = (known: number) => take((unit) => (unit <= known ? 'right' : 'unknown'));

describe('Kiểm tra đầu vào', () => {
  it('người chưa học gì chỉ phải trả lời vài câu, bắt đầu từ Unit 1', () => {
    const { startAt, asks } = honest(0);
    expect(startAt).toBe(1);
    expect(asks.length).toBeLessThanOrEqual(6);
    expect(asks[0].unit).toBeLessThanOrEqual(5);
  });

  it('đúng thì hỏi Unit xa hơn, sai hoặc chưa học thì lùi lại', () => {
    const first = placementStep([]) as { ask: number };
    const after = (answer: PlacementAnswer) => (placementStep([{ unit: first.ask, answer }]) as { ask: number }).ask;
    expect(after('right')).toBeGreaterThan(first.ask);
    expect(after('wrong')).toBeLessThan(first.ask);
    expect(after('unknown')).toBeLessThanOrEqual(after('wrong'));
  });

  it('trả lời thật thì gợi ý đúng Unit kế tiếp, lệch không quá một', () => {
    for (let known = 0; known <= UNIT_IDS.length; known++) {
      const { startAt, asks } = honest(known);
      expect(Math.abs(startAt - (known + 1)), `biết ${known} Unit, gợi ý Unit ${startAt}`).toBeLessThanOrEqual(1);
      expect(asks.length).toBeLessThanOrEqual(MAX_ASKS);
    }
  });

  it('có lúc trả lời nhầm, có lúc đoán mò thì trung bình vẫn lệch chưa tới một Unit, hiếm khi gợi ý quá sức', () => {
    const rng = seededRng('kiem-tra-dau-vao');
    let off = 0;
    let tooFar = 0;
    const runs = 24 * 60;
    for (let i = 0; i < runs; i++) {
      const known = i % 24;
      const guesses = i % 2 === 0;
      const { startAt } = take((unit) => {
        if (unit <= known) return rng() < 0.9 ? 'right' : 'wrong';
        if (!guesses) return 'unknown';
        return rng() < 0.25 ? 'right' : 'wrong';
      });
      off += Math.abs(startAt - (known + 1)) / runs;
      if (startAt > known + 2) tooFar += 1 / runs;
    }
    expect(off).toBeLessThan(1);
    expect(tooFar).toBeLessThan(0.08);
  });

  it('Unit nào cũng đủ câu mức vừa, hỏi lại cùng một Unit không gặp câu cũ', () => {
    for (const { number } of CURRICULUM_UNITS) {
      const asked: string[] = [];
      for (let i = 0; i < 5; i++) {
        const q = placementQuestion(number, asked, seededRng(`${number}-${i}`));
        expect(q.unitId).toBe(`unit-${number}`);
        expect(q.level).toBe(2);
        expect(asked).not.toContain(q.id);
        expect(q.options[q.correctIndex]).toBeDefined();
        asked.push(q.id);
      }
    }
  });
});

describe('Tổng ôn từng phần', () => {
  it('ba phần gộp lại đủ mọi Unit, không trùng', () => {
    expect(COURSE_PARTS.flatMap((p) => p.units.map((u) => u.id))).toEqual([...UNIT_IDS]);
    expect(COURSE_PARTS.map(unitRange)).toEqual(['Unit 1 đến Unit 10', 'Unit 11 đến Unit 17', 'Unit 18 đến Unit 23']);
  });

  it.each(COURSE_PARTS)('đề tổng ôn "$title" hỏi đủ mọi Unit, chia đều', async ({ units, form }) => {
    const ids = units.map((u) => u.id);
    const pool = await loadBankPool(ids);
    for (const seed of ['a', 'b', 'c']) {
      const paper = buildExam(pool, form, seededRng(seed), ids);
      const perUnit = ids.map((id) => paper.questions.filter((q) => q.unitId === id).length);
      expect(paper.questions).toHaveLength(20);
      expect(new Set(paper.questions.map((q) => q.id)).size).toBe(20);
      expect(Math.max(...perUnit) - Math.min(...perUnit)).toBeLessThanOrEqual(1);
      expect(Math.min(...perUnit)).toBeGreaterThanOrEqual(2);
      expect(new Set(paper.questions.map((q) => q.level)).size).toBeGreaterThanOrEqual(3);
      expect(new Set(paper.tasks.map((t) => t.unitId)).size).toBe(2);
    }
  });

  it('từ 8 điểm thì có giấy chứng nhận, ngày ghi là ngày đạt điểm cao nhất', () => {
    const [part] = COURSE_PARTS;
    const sit = (activity = emptyActivity(), points: number, day: string) =>
      finishGameRun(activity, { key: `exam:${part.form.id}`, score: points * 10, xp: 0 }, day).activity;
    expect(partResult(emptyActivity(), part)).toBeNull();
    const low = sit(undefined, 7.9, '2026-12-01');
    expect(partResult(low, part)).toEqual({ points: 7.9, date: '2026-12-01', certified: false });
    const good = sit(low, CERTIFICATE_POINTS, '2026-12-05');
    const later = sit(good, 5, '2026-12-20');
    expect(partResult(later, part)).toEqual({ points: 8, date: '2026-12-05', certified: true });
    expect(partResult(later, COURSE_PARTS[1])).toBeNull();
  });
});
