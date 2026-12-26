/** Câu luyện thêm và thẻ lý thuyết gợi ý sau khi làm sai */
import { beforeAll, describe, expect, it } from 'vitest';
import { CURRICULUM_UNITS, getUnitById } from '../src/data/curriculum/index.ts';
import { itemPlace } from '../src/data/curriculum/unitIds.ts';
import { loadBankPool, type PoolItem } from '../src/lib/games/questions.ts';
import { closestCardIds, SIMILAR_SIZE, similarItems } from '../src/lib/practice/similar.ts';
import type { Exercise } from '../src/types/curriculum.ts';

const LESSON_QUESTIONS = CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises)).filter((ex) => ex.type !== 'code_boss');
const question = (id: string): Exercise => LESSON_QUESTIONS.find((ex) => ex.id === id)!;
/** Không trộn, để kết quả không đổi giữa các lần chạy */
const noShuffle = () => 0.999999;

let pool: PoolItem[];
beforeAll(async () => {
  pool = await loadBankPool(CURRICULUM_UNITS.map((u) => u.id));
});

describe('câu gần giống câu vừa sai', () => {
  it('câu nào trong bài học cũng tìm được đủ câu nhanh cùng Unit, không lặp', () => {
    for (const ex of LESSON_QUESTIONS) {
      const items = similarItems([ex], pool, {});
      const ids = items.map((i) => i.exercise.id);
      expect(new Set(ids).size, ex.id).toBe(SIMILAR_SIZE);
      expect(items.every((i) => i.unitId === itemPlace(ex.id)!.unitId && i.exercise.type !== 'code_boss'), ex.id).toBe(true);
    }
  });

  it('sai câu kiểm tra khóa trong từ điển thì được luyện đúng việc đó', () => {
    const [ex] = LESSON_QUESTIONS.filter((q) => itemPlace(q.id)?.unitId === 'unit-11' && q.prompt.includes('có bán bút'));
    expect(similarItems([ex], pool, {}, 2, noShuffle).map((i) => i.exercise.prompt).join(' ')).toMatch(/danh bạ|Toán tử in/);
  });

  it('câu chưa làm đúng được chọn trước, không đưa lại chính câu vừa sai', () => {
    const wrong = pool.filter((i) => i.unitId === 'unit-4' && i.exercise.type === 'predict_output').slice(0, 2).map((i) => i.exercise);
    const first = similarItems(wrong, pool, {}, 5, noShuffle).map((i) => i.exercise.id);
    expect(first.some((id) => wrong.some((ex) => ex.id === id))).toBe(false);
    const done = Object.fromEntries(first.map((id) => [id, { passed: true, firstTry: true }]));
    const second = similarItems(wrong, pool, done, 5, noShuffle).map((i) => i.exercise.id);
    expect(second.filter((id) => first.includes(id)).length).toBeLessThan(3);
  });

  it('sai ở nhiều Unit thì Unit nào cũng có câu luyện, xếp từ dễ tới khó', () => {
    const items = similarItems([question('u3-n1-e2'), question('u7-n1-e1'), question('u11-n1-e1')], pool, {});
    expect(new Set(items.map((i) => i.unitId))).toEqual(new Set(['unit-3', 'unit-7', 'unit-11']));
    const levels = items.map((i) => i.level);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
  });

  it('bài thầy cô tự soạn không gắn với Unit nào thì không có câu gần giống', () => {
    expect(similarItems([{ ...question('u3-n1-e2'), id: 'tb_0123456789abcdef' }], pool, {})).toEqual([]);
  });
});

describe('thẻ lý thuyết nên đọc lại', () => {
  it('câu trong chặng học mở đúng thẻ của chặng, câu hỏi về == mở thẻ so sánh trước', () => {
    for (const unit of CURRICULUM_UNITS) {
      for (const node of unit.nodes.filter((n) => n.introCardIds?.length)) {
        for (const ex of node.exercises) expect(node.introCardIds, ex.id).toContain(closestCardIds(ex, unit)[0]);
      }
    }
    const unit3 = getUnitById('unit-3')!;
    const [first] = closestCardIds(question('u3-n1-e1'), unit3);
    expect(unit3.handbook.find((c) => c.id === first)?.title).toContain('Toán tử so sánh');
  });

  it('câu trong Kho không có thẻ riêng vẫn tìm được thẻ của đúng Unit', () => {
    for (const { exercise, unitId } of pool) {
      const cards = getUnitById(unitId)!.handbook.map((c) => c.id);
      const found = closestCardIds(exercise, getUnitById(unitId)!);
      expect(found.length, exercise.id).toBeGreaterThan(0);
      expect(found.every((id) => cards.includes(id)), exercise.id).toBe(true);
    }
  });
});
