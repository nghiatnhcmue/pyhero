import { describe, expect, it } from 'vitest';
import { FLASHCARDS } from '../src/data/cards/index.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { TRACE_TABLES } from '../src/data/practice/traceTables.ts';
import tableTraces from '../src/data/practice/tableTraces.json';
import { seededRng } from '../src/lib/engine/shuffle.ts';
import { battleDeck } from '../src/lib/games/battle.ts';
import { pickClimb } from '../src/lib/games/climb.ts';
import { duelDeck } from '../src/lib/games/duel.ts';
import { HUNT_ROUNDS } from '../src/lib/games/hunt.ts';
import { MEMORY_PAIRS, pickPairs } from '../src/lib/games/memory.ts';
import { bugExercises, gameQuestions, loadBankPool, loadPool, type PoolItem } from '../src/lib/games/questions.ts';
import { raceDeck } from '../src/lib/games/race.ts';
import { TYPING_SNIPPETS, typingSnippets } from '../src/lib/games/typing.ts';
import { KIND_LABEL } from '../src/lib/kindLabels.ts';
import { cardCounts, cardRun, CARDS_PER_RUN, NEW_CARDS_PER_RUN } from '../src/lib/practice/cards.ts';
import { buildExam, EXAM_FORMS, formatPoints, scoreExam } from '../src/lib/practice/exam.ts';
import { OUTPUT_TASKS_PER_RUN, outputMistake, outputTasks } from '../src/lib/practice/output.ts';
import { CUSTOM_KINDS, customKindOf, customSet, DAILY_SIZE, dailyChallenge, dailyUnits, matchingItems } from '../src/lib/practice/sets.ts';
import { cellMistake, cellsToFill, traceRows } from '../src/lib/practice/traceTable.ts';
import type { Trace } from '../src/lib/trace.ts';
import type { Exercise, ExerciseLevel } from '../src/types/curriculum.ts';

const rng = (key = 'test') => seededRng(key);
const [QUICK, FULL] = EXAM_FORMS;
const idsOf = (items: PoolItem[]) => items.map((i) => i.exercise.id);

const pools = await Promise.all(UNIT_IDS.map(async (unitId) => ({ unitId, pool: await loadPool([unitId]) })));
const bank = await loadBankPool(['unit-1', 'unit-2', 'unit-3']);

describe('Chọn riêng một Unit thì trò nào cũng đủ câu', () => {
  it.each(pools)('$unitId', ({ unitId, pool }) => {
    const questions = gameQuestions(pool);
    const { route, spares } = pickClimb(questions, rng());
    const cards = FLASHCARDS.filter((c) => c.unitId === unitId);
    const earlier = FLASHCARDS.filter((c) => UNIT_IDS.indexOf(c.unitId as never) < UNIT_IDS.indexOf(unitId));
    const counts = {
      race: raceDeck(questions, rng()).length,
      boss: battleDeck(questions, rng()).length,
      climb: route.length + spares.size,
      duel: duelDeck(questions, rng()).length,
      bugs: bugExercises(pool).length,
      typing: typingSnippets(pool).length,
      output: outputTasks(pool).length,
      memory: pickPairs(cards, MEMORY_PAIRS, earlier, rng()).length,
      daily: new Set(idsOf(dailyChallenge(pool, {}, '2026-12-10'))).size,
      quickExam: buildExam(pool, QUICK, rng()).questions.length,
      fullExam: buildExam(pool, FULL, rng()).questions.length,
      tasks: buildExam(pool, FULL, rng()).tasks.length,
    };
    const need = {
      race: 20,
      boss: 18,
      climb: 20,
      duel: 12,
      bugs: HUNT_ROUNDS,
      typing: TYPING_SNIPPETS,
      output: OUTPUT_TASKS_PER_RUN,
      memory: MEMORY_PAIRS,
      daily: DAILY_SIZE,
      quickExam: QUICK.questions,
      fullExam: FULL.questions,
      tasks: FULL.tasks,
    };
    const short = Object.entries(need).filter(([key, min]) => counts[key as keyof typeof need] < min);
    expect(short.map(([key, min]) => `${key}: ${counts[key as keyof typeof need]}/${min}`)).toEqual([]);
  });
});

describe('Thử thách mỗi ngày', () => {
  it('cả ngày ra cùng một bộ, hôm sau ra bộ khác', () => {
    const today = idsOf(dailyChallenge(bank, {}, '2026-12-10'));
    expect(idsOf(dailyChallenge(bank, {}, '2026-12-10'))).toEqual(today);
    expect(idsOf(dailyChallenge(bank, {}, '2026-12-11'))).not.toEqual(today);
  });

  it('có ít nhất 5 kiểu câu, dễ trước khó sau, câu chưa làm được chọn trước', () => {
    const set = dailyChallenge(bank, {}, '2026-12-10');
    expect(new Set(set.map((i) => i.exercise.type)).size).toBeGreaterThanOrEqual(5);
    expect(set.map((i) => i.level)).toEqual(set.map((i) => i.level).sort());
    const done = Object.fromEntries(idsOf(set).map((id) => [id, { passed: true, firstTry: true }]));
    expect(idsOf(dailyChallenge(bank, done, '2026-12-10')).filter((id) => done[id])).toEqual([]);
  });

  it('lấy hai Unit học gần nhất và vài Unit cũ, nhiều nhất 5 Unit', () => {
    const units = dailyUnits(UNIT_IDS.slice(0, 10), '2026-12-10');
    expect(units.slice(0, 2)).toEqual(['unit-9', 'unit-10']);
    expect(new Set(units).size).toBe(5);
    expect(dailyUnits(['unit-1'], '2026-12-10')).toEqual(['unit-1']);
  });
});

describe('Luyện tự chọn', () => {
  const every = { kinds: CUSTOM_KINDS.map((k) => k.id), levels: [1, 2, 3, 4, 5] as ExerciseLevel[], filter: 'all' as const };

  it('đủ mọi kiểu câu thì không bỏ sót bài nào trong Kho', () => {
    expect(matchingItems(bank, every, {})).toHaveLength(bank.length);
  });

  it('lọc đúng kiểu, mức, câu chưa đúng và câu từng sai', () => {
    const bugs = matchingItems(bank, { ...every, kinds: ['bug'], levels: [2] }, {});
    expect(bugs.length).toBeGreaterThan(0);
    expect(bugs.every((i) => i.exercise.type === 'fix_bug' && i.level === 2)).toBe(true);
    const [a, b, c] = idsOf(bank);
    const done = { [a]: { passed: true, firstTry: true }, [b]: { passed: true, firstTry: false }, [c]: { passed: false, firstTry: false } };
    expect(idsOf(matchingItems(bank, { ...every, filter: 'missed' }, done))).toEqual([b, c]);
    const fresh = idsOf(matchingItems(bank, { ...every, filter: 'new' }, done));
    expect(fresh).toHaveLength(bank.length - 2);
    expect(fresh).toContain(c);
  });

  it('dạng câu nào ở trang Tiến bộ cũng dẫn tới mục luyện có câu dạng đó', () => {
    for (const type of Object.keys(KIND_LABEL) as Array<Exercise['type']>) {
      const kind = CUSTOM_KINDS.find((k) => k.id === customKindOf(type))!;
      expect(kind.types).toContain(type);
      expect(matchingItems(bank, { ...every, kinds: [kind.id] }, {}).length, type).toBeGreaterThan(0);
    }
  });

  it('chia đều cho các Unit và không lặp câu', () => {
    const set = customSet(bank, 15, rng());
    expect(new Set(idsOf(set)).size).toBe(15);
    for (const unitId of ['unit-1', 'unit-2', 'unit-3']) expect(set.filter((i) => i.unitId === unitId)).toHaveLength(5);
    expect(set.map((i) => i.level)).toEqual(set.map((i) => i.level).sort());
    expect(customSet(bank.slice(0, 3), 10, rng())).toHaveLength(3);
  });
});

describe('Thi thử', () => {
  it('mọi đề đều cộng lại thành 10 điểm', () => {
    for (const f of EXAM_FORMS) {
      expect(f.questions * f.pointsPerQuestion + f.tasks * f.pointsPerTask).toBeCloseTo(10);
    }
  });

  it('làm đúng hết được 10, bỏ trống được 0', () => {
    for (const form of EXAM_FORMS) {
      const paper = buildExam(bank, form, rng());
      const right = paper.questions.map((q) => q.correctIndex);
      const full = paper.tasks.map(() => ({ passed: 9, total: 9 }));
      expect(scoreExam(paper, right, full).total).toBe(10);
      expect(scoreExam(paper, right.map(() => null), paper.tasks.map(() => null)).total).toBe(0);
    }
  });

  it('bài viết code được điểm theo số test đạt', () => {
    const paper = buildExam(bank, FULL, rng());
    const score = scoreExam(paper, paper.questions.map(() => null), [{ passed: 1, total: 3 }, { passed: 0, total: 0 }]);
    expect(score).toMatchObject({ correct: 0, taskPoints: [0.67, 0], total: 0.7 });
    expect(formatPoints(8.5)).toBe('8,5');
    expect(formatPoints(10)).toBe('10');
  });

  it('câu trong đề không trùng nhau, đủ bốn phương án, có cả câu dễ và câu khó', () => {
    const paper = buildExam(bank, FULL, rng());
    expect(new Set(paper.questions.map((q) => q.id)).size).toBe(FULL.questions);
    expect(paper.questions.every((q) => q.options.length === 4 && q.correctIndex >= 0)).toBe(true);
    expect(paper.questions[0].level).toBe(1);
    expect(paper.questions.at(-1)!.level).toBeGreaterThanOrEqual(3);
    expect(paper.tasks.map((t) => t.level)).toEqual([2, 3]);
  });
});

describe('Lượt ôn thẻ ghi nhớ', () => {
  const cards = FLASHCARDS.slice(0, 60);
  const seen = (box: number, date: string) => ({ box, seen: date });

  it('thẻ tới hạn đứng trước thẻ mới, mỗi lượt không quá nhiều thẻ mới', () => {
    const progress = {
      [cards[0].id]: seen(3, '2026-12-01'),
      [cards[1].id]: seen(1, '2026-12-01'),
      [cards[2].id]: seen(5, '2026-12-09'),
    };
    const run = cardRun(cards, progress, '2026-12-10', rng());
    expect(run.slice(0, 2).map((c) => c.id)).toEqual([cards[1].id, cards[0].id]);
    expect(run).toHaveLength(2 + NEW_CARDS_PER_RUN);
    expect(run.map((c) => c.id)).not.toContain(cards[2].id);
    expect(cardCounts(cards, progress, '2026-12-10')).toEqual({ due: 2, fresh: 57, known: 1 });
  });

  it('dồn nhiều thẻ tới hạn thì lượt này chưa thêm thẻ mới', () => {
    const progress = Object.fromEntries(cards.slice(0, 30).map((c) => [c.id, seen(1, '2026-11-01')]));
    const run = cardRun(cards, progress, '2026-12-10', rng());
    expect(run).toHaveLength(CARDS_PER_RUN);
    expect(run.every((c) => progress[c.id])).toBe(true);
  });
});

describe('Tự gõ kết quả', () => {
  it('bỏ qua dấu cách cuối dòng và dòng trống cuối, còn lại phải đúng từng ký tự', () => {
    expect(outputMistake('1 2 \n3', '1 2\n3\n\n')).toBeNull();
    expect(outputMistake('Đạt', 'Đạt')).toBeNull();
    expect(outputMistake('1', '')).toContain('chưa gõ gì');
  });

  it('nhắc đúng chỗ sai', () => {
    const cases: Array<[answer: string, typed: string, hint: string]> = [
      ['abc', "'abc'", 'không kèm dấu nháy'],
      ["['a', 'b']", '[a, b]', 'có dấu nháy đơn'],
      ['1 2', '12', 'dấu cách'],
      ['1\n2', '12', 'có 2 dòng'],
      ['True', 'true', 'chữ hoa'],
      ['1\n2\n3', '1\n2', 'có 3 dòng'],
      ['5.0', '5', '.0'],
      ['1\n2', '1\n7', 'Dòng 2'],
      ['8', '9', 'Chưa đúng'],
    ];
    for (const [answer, typed, hint] of cases) expect(outputMistake(answer, typed), `${typed} ≠ ${answer}`).toContain(hint);
  });
});

describe('Bảng theo dõi biến', () => {
  const traces = tableTraces as unknown as Record<string, Trace>;
  const rowsOf = (id: string) => traceRows(TRACE_TABLES.find((t) => t.id === id)!, traces[id]);
  const cellsOf = (id: string) => rowsOf(id).map((r) => [r.line, ...r.cells.map((c) => c.value)]);

  it('mỗi lần dòng chạy xong là một hàng, nhánh không chạy thì không có hàng', () => {
    expect(cellsOf('t1-2')).toEqual([[1, '3', null, null], [2, '3', '8', null], [3, '3', '8', '3'], [4, '8', '8', '3'], [5, '8', '3', '3']]);
    expect(rowsOf('t3-1').map((r) => r.line)).toEqual([1, 2, 6, 7, 9]);
    // Hàng đầu cho sẵn, biến chưa có thì không hỏi
    expect(cellsToFill(rowsOf('t1-2'))).toBe(2 + 3 + 3 + 3);
  });

  it('dòng trong vòng lặp ghi rõ lần thứ mấy', () => {
    const inLoop = rowsOf('t4-1').filter((r) => r.line === 3);
    expect(inLoop.map((r) => r.hit)).toEqual([1, 2, 3, 4, 5]);
    // Dòng chỉ chạy một lần thì không cần đánh số
    expect(rowsOf('t1-2').map((r) => r.hit)).toEqual([0, 0, 0, 0, 0]);
  });

  it('không bắt lỗi vặt: loại dấu nháy, dấu cách, thứ tự trong set', () => {
    expect(cellMistake('5', ' 5 ')).toBeNull();
    expect(cellMistake("'an'", '"an"')).toBeNull();
    expect(cellMistake("'an'", 'an')).toBeNull();
    expect(cellMistake({ list: ['1', '2'] }, '[1,2]')).toBeNull();
    expect(cellMistake({ set: ['1', '2', '3'] }, '{3, 1, 2}')).toBeNull();
    expect(cellMistake({ dict: [["'a'", '1'], ["'b'", '2']] }, "{'b': 2, 'a': 1}")).toBeNull();
    expect(cellMistake({ tuple: ['1', '2'] }, '(2, 1)')).not.toBeNull();
    expect(cellMistake({ list: ['1', '2'] }, '[2, 1]')).not.toBeNull();
  });

  it('nhắc khi nhầm kiểu', () => {
    expect(cellMistake('5', '')).toContain('trống');
    expect(cellMistake('2.0', '2')).toContain('.0');
    expect(cellMistake('2', '2.0')).toContain('số nguyên');
    expect(cellMistake('True', 'true')).toContain('viết hoa');
    expect(cellMistake({ list: ['1', '2'] }, '1, 2')).toContain('ngoặc vuông');
  });
});
