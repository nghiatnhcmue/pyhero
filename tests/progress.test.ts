import { describe, expect, it } from 'vitest';
import {
  applyNodeCompletion,
  applyXpAward,
  clearLearningProgress,
  creditCorrectReview,
  currentStreak,
  progressAfterSignIn,
  type LearningProgress,
  type MistakeRecord,
} from '../src/lib/engine/learningState.ts';
import {
  calculateAccuracyPct,
  calculateBossAccuracyPct,
  isMastered,
  isReviewDue,
  REPLAY_XP,
} from '../src/lib/engine/progress.ts';

const day = (d: number) => new Date(2026, 11, d, 9, 0, 0);
const mistake = (over: Partial<MistakeRecord> = {}): MistakeRecord => ({
  exerciseId: 'u1-n1-e1',
  unitId: 'unit-1',
  nodeId: 'unit-1-node-1',
  conceptTag: 'u1-assignment',
  wrongCount: 1,
  consecutiveCorrect: 0,
  lastWrongAt: day(1).toISOString(),
  ...over,
});
const complete = (state: LearningProgress, runXp: number, now: Date, nodeId = 'unit-1-node-1') =>
  applyNodeCompletion(state, { nodeId, runXp, accuracyPct: 100, isBoss: false }, now);

describe('Độ chính xác', () => {
  it('sai 1 trong 4 câu là 75%, không bị trừ hai lần', () => {
    expect(calculateAccuracyPct(3, 4)).toBe(75);
    expect(calculateAccuracyPct(4, 4)).toBe(100);
    expect(calculateAccuracyPct(0, 4)).toBe(0);
  });

  it('Boss trừ 10% mỗi lần nộp trượt và không xuống dưới 60%', () => {
    expect([0, 1, 4, 9].map(calculateBossAccuracyPct)).toEqual([100, 90, 60, 60]);
  });
});

describe('XP và streak', () => {
  it('làm lại chặng cũ chỉ nhận phần vượt kỷ lục cộng một khoản nhỏ', () => {
    const first = complete(clearLearningProgress(), 30, day(1));
    expect(first.xp).toBe(30);

    const sameScore = complete(first, 30, day(1));
    expect(sameScore.xp).toBe(30 + REPLAY_XP);

    const better = complete(sameScore, 36, day(1));
    expect(better.xp).toBe(30 + REPLAY_XP + 6 + REPLAY_XP);
    expect(better.completedNodes['unit-1-node-1']).toMatchObject({ xpEarned: 36, attempts: 3 });
  });

  it('học liên tiếp thì tăng streak, bỏ trọn một ngày thì về 0 rồi tính lại từ 1', () => {
    let s = applyXpAward(clearLearningProgress(), 10, day(1));
    s = applyXpAward(s, 10, day(1));
    expect(s.streak).toBe(1);
    s = applyXpAward(s, 10, day(2));
    expect(s.streak).toBe(2);
    expect(currentStreak(s, '2026-12-03')).toBe(2);
    expect(currentStreak(s, '2026-12-04')).toBe(0);
    expect(applyXpAward(s, 10, day(4)).streak).toBe(1);
  });

  it('sang ngày mới thì bộ đếm nhiệm vụ trong ngày bắt đầu lại', () => {
    const s = complete(complete(clearLearningProgress(), 30, day(1)), 25, day(2), 'unit-1-node-2');
    expect(s).toMatchObject({ xp: 55, todayXp: 25, todayNodesDone: 1, todayPerfectNodes: 1 });
  });
});

describe('Ôn cách quãng', () => {
  it('cần đúng hai lần ở hai ngày khác nhau mới coi là đã khắc phục', () => {
    let s: LearningProgress = { ...clearLearningProgress(), mistakes: { 'u1-n1-e1': mistake() } };
    s = creditCorrectReview(s, 'u1-n1-e1', '2026-12-02');
    expect(isReviewDue(s.mistakes['u1-n1-e1'], '2026-12-02')).toBe(false);

    const sameDay = creditCorrectReview(s, 'u1-n1-e1', '2026-12-02');
    expect(sameDay).toBe(s);

    s = creditCorrectReview(s, 'u1-n1-e1', '2026-12-03');
    expect(isMastered(s.mistakes['u1-n1-e1'])).toBe(true);
  });

  it('dữ liệu cũ chưa có lastCorrectDate vẫn ôn được', () => {
    expect(isReviewDue(mistake({ consecutiveCorrect: 1 }), '2026-12-02')).toBe(true);
  });
});

describe('Hai học sinh dùng chung một máy', () => {
  const studentA = complete(clearLearningProgress(), 200, day(1), 'unit-3-node-1');
  const serverB = {
    xp: 40,
    streak: 2,
    completedNodes: {
      'unit-1-node-1': { bestAccuracy: 90, xpEarned: 40, completedAt: day(1).toISOString(), attempts: 1 },
    },
  };

  it('B đăng nhập sau khi A đăng xuất chỉ thấy tiến độ của B', () => {
    const b = progressAfterSignIn(clearLearningProgress(), undefined, serverB);
    expect(b.xp).toBe(40);
    expect(Object.keys(b.completedNodes)).toEqual(['unit-1-node-1']);
    expect(b.streak).toBe(2);
  });

  it('A quay lại thì nhận đủ phần đã cất, gồm cả Kho lỗi sai và Unit đã mở vượt', () => {
    const archivedA: LearningProgress = {
      ...studentA,
      mistakes: { 'u1-n1-e1': mistake() },
      unlockedUnitJumpIds: ['unit-3'],
    };
    const a = progressAfterSignIn(clearLearningProgress(), archivedA, { xp: 200, streak: 1, completedNodes: studentA.completedNodes });
    expect(a).toMatchObject({ xp: 200, unlockedUnitJumpIds: ['unit-3'] });
    expect(Object.keys(a.mistakes)).toEqual(['u1-n1-e1']);
  });

  it('tiến độ học trước khi có tài khoản được giữ lại', () => {
    const joined = progressAfterSignIn(studentA, undefined, { xp: 0, streak: 0, completedNodes: {} });
    expect(joined.xp).toBe(200);
    expect(Object.keys(joined.completedNodes)).toEqual(['unit-3-node-1']);
  });
});
