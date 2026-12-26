import { describe, expect, it } from 'vitest';
import type { Flashcard } from '../src/data/cards/index.ts';
import { ROBOT_LEVELS, type RobotLevel } from '../src/data/games/robotLevels.ts';
import { seededRng } from '../src/lib/engine/shuffle.ts';
import {
  BATTLE_LIVES,
  battleDamage,
  battleDeck,
  battleResult,
  battleStars,
  battleXp,
  BOSS_HP,
  newBattle,
  spendItem,
  strike,
  type BattleState,
} from '../src/lib/games/battle.ts';
import { askBibi, campBelow, climbLevel, climbXp, fiftyFifty, pickClimb, SUMMIT } from '../src/lib/games/climb.ts';
import { answerDuel, DUEL_TARGET, duelDeck, duelWinner, expireDuel, newDuel, nextDuelRound } from '../src/lib/games/duel.ts';
import { HUNT_BEST, huntClue, huntPoints, huntXp } from '../src/lib/games/hunt.ts';
import { buildTiles, memoryScore, memoryStars, pickPairs } from '../src/lib/games/memory.ts';
import {
  freshFirst,
  isQuickRead,
  learnedUnitIds,
  rememberSeen,
  shuffleOptions,
  toGameQuestion,
  type GameQuestion,
} from '../src/lib/games/questions.ts';
import { answerRace, newRace, raceDeck, raceXp } from '../src/lib/games/race.ts';
import {
  bibiModule,
  countCodeLines,
  judgeRobotRun,
  missesFunction,
  parseRobotMap,
  replayRobot,
  robotStars,
  studentLine,
} from '../src/lib/games/robot.ts';
import {
  deleteBack,
  isTypingSnippet,
  pendingErrors,
  typingAccuracy,
  typingSnippets,
  withAutoIndent,
  wordsPerMinute,
} from '../src/lib/games/typing.ts';
import type { Exercise, ExerciseLevel } from '../src/types/curriculum.ts';

const rng = (key = 'test') => seededRng(key);

/** Câu hỏi giả, phương án đúng luôn ghi chữ "đúng" */
const question = (id: string, level: ExerciseLevel = 2, over: Partial<GameQuestion> = {}): GameQuestion => ({
  id,
  unitId: 'unit-1',
  level,
  prompt: 'In ra gì?',
  options: ['đúng', 'sai 1', 'sai 2', 'sai 3'],
  correctIndex: 0,
  mono: true,
  why: '',
  exercise: { type: 'predict_output', code: 'print("đúng")' } as unknown as Exercise,
  ...over,
});
const many = (count: number, level?: ExerciseLevel) =>
  Array.from({ length: count }, (_, i) => question(`q${level ?? ''}-${i}`, level ?? (((i % 5) + 1) as ExerciseLevel)));
const hasRightAnswer = (q: GameQuestion) => q.options[q.correctIndex] === 'đúng';

describe('Câu hỏi dùng trong trò chơi', () => {
  const base = { id: 'e1', prompt: 'Đề', conceptTag: 'c', explanationVi: 'Vì vậy' };
  const convert = (exercise: object) =>
    toGameQuestion({ exercise: { ...base, ...exercise } as unknown as Exercise, unitId: 'unit-2', level: 3 });

  it('đổi được câu trắc nghiệm, đoán kết quả, điền một chỗ và bắt lỗi', () => {
    expect(convert({ type: 'multiple_choice', options: ['a', 'b'], correctIndex: 1 })).toMatchObject({ correctIndex: 1, mono: false });
    expect(
      convert({ type: 'fill_blank_choice', codeTemplate: 'x = {{0}}', blanksCount: 1, options: ['1', '2'], correctAnswer: ['2'] }),
    ).toMatchObject({ code: 'x = {{0}}', correctIndex: 1 });
    expect(
      convert({ type: 'fix_bug', buggyLines: ['a = 1', 'prnt(a)'], buggyLineNumber: 2, fixOptions: ['x', 'y'], correctFixIndex: 0 }),
    ).toMatchObject({ code: 'a = 1\nprnt(a)', bugLine: 2, correctIndex: 0, why: 'Vì vậy', unitId: 'unit-2', level: 3 });
  });

  it('bỏ câu không có đúng một lựa chọn', () => {
    expect(convert({ type: 'fill_blank_choice', codeTemplate: '{{0}} {{1}}', blanksCount: 2, options: ['1', '2'], correctAnswer: ['1', '2'] })).toBeNull();
    expect(convert({ type: 'code_boss', solutionCode: 'print(1)' })).toBeNull();
  });

  it('trộn phương án mà đáp án đúng không bị lệch', () => {
    const places = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const mixed = shuffleOptions(question('a'), rng(`k${i}`));
      expect(hasRightAnswer(mixed)).toBe(true);
      places.add(mixed.correctIndex);
    }
    expect(places.size).toBe(4);
  });

  it('câu vừa gặp xếp sau câu chưa gặp', () => {
    const list = many(10, 1).map((q) => ({ ...q, id: `seen-${q.id}` }));
    rememberSeen(list.slice(0, 4).map((q) => q.id));
    const order = freshFirst(list, rng()).map((q) => q.id);
    expect(new Set(order.slice(6))).toEqual(new Set(list.slice(0, 4).map((q) => q.id)));
  });

  it('chưa học gì thì chơi với câu của Unit 1', () => {
    expect(learnedUnitIds({})).toEqual(['unit-1']);
    expect(learnedUnitIds({ 'unit-3-node-1': {}, 'unit-1-node-2': {} })).toEqual(['unit-1', 'unit-3']);
  });
});

describe('Đua tốc độ', () => {
  it('đúng liên tiếp thì điểm mỗi câu tăng dần tới mức trần, sai thì về lại từ đầu', () => {
    let s = newRace();
    const gains: number[] = [];
    for (let i = 0; i < 7; i++) {
      const next = answerRace(s, true, 1);
      gains.push(next.score - s.score);
      s = next;
    }
    expect(gains).toEqual([10, 12, 14, 16, 18, 20, 20]);
    s = answerRace(s, false, 1);
    expect(s).toMatchObject({ combo: 0, bestCombo: 7, correct: 7, wrong: 1, score: 110 });
    expect(answerRace(s, true, 5).score - s.score).toBe(18);
  });

  it('chỉ dùng câu đọc nhanh, mở đầu bằng câu dễ', () => {
    const slow = question('dai', 1, { code: 'x = 1\n'.repeat(12) });
    expect(isQuickRead(slow)).toBe(false);
    const deck = raceDeck([...many(30), slow], rng());
    expect(deck).toHaveLength(30);
    expect(deck.every(hasRightAnswer)).toBe(true);
    expect(deck.slice(0, 4).every((q) => q.level <= 2)).toBe(true);
  });

  it('XP một ván không quá 20', () => {
    expect(raceXp({ ...newRace(), correct: 60, score: 2000 })).toBe(20);
    expect(raceXp(newRace())).toBe(0);
  });
});

describe('Đấu trùm', () => {
  const hit = (s: BattleState, right = true) => strike(s, right, 1, 0);

  it('đánh đúng làm trùm mất máu, sai thì mất mạng và mất chuỗi', () => {
    const s = hit(newBattle());
    expect(s).toMatchObject({ hp: BOSS_HP - battleDamage(0, 1, 0), combo: 1, lives: BATTLE_LIVES });
    expect(hit(s, false)).toMatchObject({ lives: BATTLE_LIVES - 1, combo: 0, hp: s.hp });
    expect(battleDamage(0, 1, 30)).toBeGreaterThan(battleDamage(0, 1, 5));
  });

  it('khiên đỡ đúng một đòn; cú đúp nhân đôi đúng một đòn', () => {
    let s = spendItem(newBattle(), 'shield');
    expect(s).toMatchObject({ shieldUp: true, items: { shield: 0 } });
    s = hit(s, false);
    expect(s).toMatchObject({ lives: BATTLE_LIVES, shieldUp: false, lastHit: { blocked: true, damage: 0 } });
    expect(hit(s, false).lives).toBe(BATTLE_LIVES - 1);

    const armed = spendItem({ ...newBattle(), items: { shield: 0, double: 1, fifty: 0 } }, 'double');
    const after = hit(armed);
    expect(BOSS_HP - after.hp).toBe(2 * battleDamage(0, 1, 0));
    expect(after.doubleUp).toBe(false);
  });

  it('không dùng được vật phẩm đã hết hoặc đang có hiệu lực', () => {
    const none = newBattle();
    expect(spendItem(none, 'double')).toBe(none);
    const up = { ...spendItem(none, 'shield'), items: { shield: 2, double: 0, fifty: 0 } };
    expect(spendItem(up, 'shield')).toBe(up);
  });

  it('cứ 3 câu đúng liên tiếp thì được một vật phẩm', () => {
    let s = newBattle();
    for (let i = 0; i < 6; i++) s = hit({ ...s, hp: BOSS_HP });
    expect(s.items).toEqual({ shield: 2, double: 1, fifty: 1 });
  });

  it('bộ câu luôn đủ để thắng dù trả lời chậm và chỉ còn một mạng', () => {
    const deck = battleDeck(many(40), rng());
    expect(deck).toHaveLength(18);
    expect(deck.map((q) => q.level)).toEqual(deck.map((q) => q.level).sort());
    expect((deck.length - (BATTLE_LIVES - 1)) * battleDamage(0, 1, 0)).toBeGreaterThanOrEqual(BOSS_HP);
  });

  it('thắng được sao theo số mạng còn lại, thua không có sao', () => {
    const won = { ...newBattle(), hp: 0, lives: 2 };
    expect([battleResult(won), battleStars(won), battleXp(won)]).toEqual(['won', 2, 20]);
    const lost = { ...newBattle(), lives: 0, correct: 5 };
    expect([battleResult(lost), battleStars(lost), battleXp(lost)]).toEqual(['lost', 0, 5]);
    expect(battleResult(newBattle())).toBeNull();
  });
});

describe('Leo đỉnh', () => {
  it('trại giữ lại độ cao đã qua', () => {
    expect([0, 4, 5, 9, 10, 14].map(campBelow)).toEqual([0, 0, 5, 5, 10, 10]);
    expect([1, 3, 4, 15].map(climbLevel)).toEqual([1, 1, 2, 5]);
    expect([0, 7, SUMMIT].map(climbXp)).toEqual([0, 7, 25]);
  });

  it('đủ 15 câu khác nhau, khó dần, kèm câu dự phòng cho quyền Đổi câu', () => {
    const { route, spares } = pickClimb(many(60), rng());
    expect(route.map((q) => q.level)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
    const ids = [...route, ...spares.values()].map((q) => q.id);
    expect(new Set(ids).size).toBe(20);
    expect(route.every(hasRightAnswer)).toBe(true);
  });

  it('thiếu câu khó thì lấy mức gần nhất thay vì để thiếu tầng', () => {
    const { route } = pickClimb([...many(10, 1), ...many(10, 3)], rng());
    expect(route).toHaveLength(SUMMIT);
    expect(route.map((q) => q.level)).toEqual(route.map((q) => q.level).sort());
    expect(route.at(-1)!.level).toBe(3);
  });

  it('quyền 50:50 bỏ hai phương án sai, không bao giờ bỏ phương án đúng', () => {
    for (let i = 0; i < 30; i++) {
      const hidden = fiftyFifty({ options: ['a', 'b', 'c', 'd'], correctIndex: i % 4 }, rng(`h${i}`));
      expect(new Set(hidden).size).toBe(2);
      expect(hidden).not.toContain(i % 4);
    }
    expect(fiftyFifty({ options: ['a', 'b'], correctIndex: 0 })).toEqual([]);
  });

  it('Bibi không đoán phương án đã bị bỏ, càng lên cao càng hay nhầm', () => {
    const next = rng('bibi');
    const rate = (floor: number) => {
      let right = 0;
      for (let i = 0; i < 2000; i++) {
        const guess = askBibi({ options: ['a', 'b', 'c', 'd'], correctIndex: 2 }, floor, [0, 1], next);
        expect([2, 3]).toContain(guess.index);
        expect(guess.sure).toBeLessThan(100);
        if (guess.index === 2) right += 1;
      }
      return right / 2000;
    };
    const [low, high] = [rate(1), rate(15)];
    expect(low).toBeGreaterThan(0.88);
    expect(high).toBeLessThan(0.65);
    expect(high).toBeGreaterThan(0.45);
  });
});

describe('Lật thẻ', () => {
  const card = (id: string, front: string, back: string): Flashcard => ({ id, unitId: 'unit-1', kind: 'value', front, back });

  it('không chọn hai cặp có cùng giá trị, thiếu thì lấy thêm từ Unit khác', () => {
    const own = [card('a', '1 + 1', '2'), card('b', '4 // 2', '2'), card('c', 'len("abc")', '3'), card('d', 'x\ny', '9')];
    const pairs = pickPairs(own, 4, [card('e', '3', '3.0'), card('f', '2 * 5', '10'), card('g', 'abs(-3)', '3')], rng());
    const texts = pairs.flatMap((p) => [p.front, p.back]);
    expect(new Set(texts).size).toBe(texts.length);
    expect(pairs.map((p) => p.id)).toContain('f');
    expect(pairs.map((p) => p.id)).not.toContain('d');
  });

  it('mỗi cặp ra hai ô; càng ít lượt càng nhiều sao', () => {
    const tiles = buildTiles([card('a', '1 + 1', '2'), card('c', 'len("abc")', '3')], rng());
    expect(tiles.map((t) => t.key).sort()).toEqual(['a-b', 'a-f', 'c-b', 'c-f']);
    expect([8, 12, 13, 19, 20, 60].map((turns) => memoryStars(turns, 8))).toEqual([3, 3, 2, 2, 1, 1]);
    expect(memoryScore(8, 8, 0)).toBe(800);
    expect(memoryScore(100, 8, 900)).toBe(50);
  });
});

describe('Gõ code', () => {
  const target = 'for i in range(3):\n    print(i)\nprint("x")';

  it('xuống dòng thì tự thụt lề, xóa lùi ở đầu dòng thì về cuối dòng trước', () => {
    const line1 = 'for i in range(3):';
    expect(withAutoIndent(target, `${line1}\n`)).toBe(`${line1}\n    `);
    expect(deleteBack(target, `${line1}\n    `)).toBe(line1);
    expect(deleteBack(target, `${line1}\n    pr`)).toBe(`${line1}\n    p`);
    // Dòng sau không thụt lề thì không thêm gì
    expect(withAutoIndent(target, `${line1}\n    print(i)\n`)).toBe(`${line1}\n    print(i)\n`);
    // Xuống dòng sai chỗ không được cho sẵn dấu cách
    expect(withAutoIndent(target, 'for\n')).toBe('for\n');
    expect(withAutoIndent('ab', 'abc')).toBe('ab');
  });

  it('đếm lỗi, tốc độ và độ chính xác', () => {
    expect(pendingErrors('print', 'prixx')).toBe(2);
    expect(pendingErrors('print', 'xxint')).toBe(0);
    expect(wordsPerMinute(150, 60_000)).toBe(30);
    expect(wordsPerMinute(10, 0)).toBe(0);
    expect(typingAccuracy(95, 5)).toBe(95);
    expect(typingAccuracy(0, 0)).toBe(0);
  });

  it('chỉ lấy đoạn code gõ được bằng bàn phím thường, không lặp lại', () => {
    expect(isTypingSnippet('a = int(input())\nprint(a * 2 + 1)')).toBe(true);
    expect(isTypingSnippet("print('Xin chào các bạn')\nprint(12345)")).toBe(false);
    expect(isTypingSnippet('print(1)')).toBe(false);
    const item = (id: string) => ({
      exercise: { id, type: 'code_boss', solutionCode: 'a = int(input())\nprint(a * 2 + 1)' } as unknown as Exercise,
      unitId: 'unit-1',
      level: 1 as ExerciseLevel,
    });
    expect(typingSnippets([item('x'), item('y')])).toHaveLength(1);
  });
});

describe('Săn bọ', () => {
  it('trừ điểm khi chỉ nhầm dòng, sửa sai, nghĩ lâu; thấp nhất 10 điểm', () => {
    expect(huntPoints(0, 0, 2)).toBe(100);
    expect(huntPoints(1, 1, 30)).toBe(45);
    expect(huntPoints(9, 9, 999)).toBe(10);
    expect([huntXp(HUNT_BEST), huntXp(60)]).toEqual([20, 4]);
  });

  it('gợi ý không để lộ dòng sai', () => {
    const clue = huntClue({
      prompt: 'Chương trình cần in tổng các số từ 1 tới 5. Dòng 3 bị sai: hãy chọn cách sửa.',
      tracebackRaw: 'In ra 10',
      fixedStdout: '15\n',
    });
    expect(clue).toEqual({ story: 'Chương trình cần in tổng các số từ 1 tới 5.', symptom: 'In ra 10', wanted: '15' });
    expect(huntClue({ prompt: 'Sửa dòng 2.', tracebackRaw: 'Cần in 15 nhưng ra 10', fixedStdout: '15' })).toMatchObject({ story: null, wanted: null });
  });
});

describe('Đấu đôi', () => {
  it('ai đúng trước được điểm, người sai phải chờ câu sau', () => {
    let s = answerDuel(newDuel(), 0, false);
    expect(s).toMatchObject({ locked: [true, false], round: null });
    expect(answerDuel(s, 0, true)).toBe(s);
    s = answerDuel(s, 1, true);
    expect(s).toMatchObject({ scores: [0, 1], round: { winner: 1 } });
    // Câu đã xong thì bấm thêm không tính
    expect(answerDuel(s, 0, true)).toBe(s);
    expect(nextDuelRound(s)).toMatchObject({ scores: [0, 1], locked: [false, false], round: null });
  });

  it('cả hai cùng sai hoặc hết giờ thì không ai được điểm', () => {
    const bothWrong = answerDuel(answerDuel(newDuel(), 0, false), 1, false);
    expect(bothWrong).toMatchObject({ scores: [0, 0], round: { winner: null } });
    expect(expireDuel(newDuel()).round).toEqual({ winner: null });
    expect(expireDuel(bothWrong)).toBe(bothWrong);
  });

  it('đủ điểm là thắng; bộ câu chỉ gồm câu ngắn', () => {
    expect(duelWinner({ ...newDuel(), scores: [DUEL_TARGET - 1, DUEL_TARGET] })).toBe(1);
    expect(duelWinner({ ...newDuel(), scores: [DUEL_TARGET - 1, 0] })).toBeNull();
    const wide = many(20, 1).map((q) => ({ ...q, id: `rong-${q.id}`, options: ['đúng', 'x'.repeat(40), 'y', 'z'] }));
    const deck = duelDeck([...many(14, 2), ...wide], rng());
    expect(deck).toHaveLength(14);
    expect(deck.every(hasRightAnswer)).toBe(true);
  });
});

describe('Robot Bibi', () => {
  const map = parseRobotMap(['B*#', '..F'], 0);
  const run = (events: string) => replayRobot(map, events.replace(/@/g, '\x1f'));

  it('đọc bản đồ và báo ký hiệu lạ', () => {
    expect(map).toMatchObject({ rows: 2, cols: 3, flag: '1,2', start: { row: 0, col: 0, dir: 0 } });
    expect([[...map.walls], [...map.stars]]).toEqual([['0,2'], ['0,1']]);
    expect(() => parseRobotMap(['B?'], 0)).toThrow('ký hiệu lạ');
    expect(bibiModule(map)).toContain('DICH = (1,2)');
  });

  it('diễn lại đúng từng bước: đi, nhặt, rẽ, in ra', () => {
    const { frames, printed } = run('@d2;@n3;@r4;@d5;xong\n@l6;@d6;');
    expect(frames.map((f) => f.kind)).toEqual(['start', 'move', 'pick', 'turn', 'move', 'print', 'turn', 'move']);
    expect(frames.at(-1)).toMatchObject({ row: 1, col: 2, dir: 0, angle: 0, line: 5 });
    expect(frames.at(-1)!.stars.size).toBe(0);
    expect(printed).toBe('xong\n');
    // Phần in của học sinh không thể giả làm bước đi
    expect(run('d2;').frames.map((f) => f.kind)).toEqual(['start', 'print']);
  });

  it('chấm: tới cờ, đủ sao mới thắng; đụng tường nói rõ dòng nào', () => {
    const level = { ...ROBOT_LEVELS[0], prints: undefined } as RobotLevel;
    const judge = (events: string, lv = level) => judgeRobotRun(lv, 0, map, run(events));
    expect(judge('@d2;@n3;@r4;@d5;@l6;@d6;')).toEqual({ won: true, message: '' });
    expect(judge('@d2;@r4;@d5;@l6;@d6;').message).toContain('1 ngôi sao');
    expect(judge('@d2;').message).toContain('chưa đứng ở lá cờ');
    expect(judge('@d2;@x3;').message).toContain('đụng tường ở dòng 2');
    expect(judge('@e2;').message).toContain('không có sao');
    expect(judge('@b2;').message).toContain('hết pin');
    const asks = { ...level, prints: ['7'] };
    expect(judge('@d2;@n3;@r4;@d5;@l6;@d6;', asks).message).toContain('thiếu lệnh print');
    expect(judge('@d2;@n3;@r4;@d5;@l6;@d6;8\n', asks).message).toContain('đáp số đúng là 7');
    expect(judge('@d2;@n3;@r4;@d5;@l6;@d6;7\n', asks).won).toBe(true);
  });

  it('đếm dòng để tính sao, không kể dòng trống và chú thích', () => {
    expect(countCodeLines('di()\n\n# rẽ\n  trai()  # quay\n')).toBe(2);
    const level = { ...ROBOT_LEVELS[0], best: 2 };
    expect(['a\nb', 'a\nb\nc', 'a\nb\nc\nd\ne\nf'].map((code) => robotStars(level, code))).toEqual([3, 2, 1]);
    const needsDef = { ...level, needsDef: true };
    expect(missesFunction(needsDef, 'di()')).toBe(true);
    expect(missesFunction(needsDef, 'def buoc():\n    di()\nbuoc()')).toBe(false);
    expect([studentLine(1), studentLine(4), studentLine(null)]).toEqual([null, 3, null]);
  });
});
