import { describe, expect, it } from 'vitest';
import {
  applyItemAttempt,
  applyNodeCompletion,
  applyXpAward,
  buildCloudClientState,
  clearLearningProgress,
  creditCorrectReview,
  currentStreak,
  hydrateCloudProgress,
  mergeItemResults,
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

describe('Kết quả bài Kho', () => {
  const attempt = { itemId: 'b1-05', passed: false, passedTests: 4, totalTests: 5, xp: 10 };

  it('bộ test được rút ngắn thì số test đạt cũ không vượt quá tổng số test mới', () => {
    const before = applyItemAttempt(clearLearningProgress(), attempt, day(1));
    const after = applyItemAttempt(before, { ...attempt, passedTests: 1, totalTests: 3 }, day(2));
    expect(after.itemResults['b1-05']).toMatchObject({ passedTests: 3, totalTests: 3, attempts: 2, passed: false });
  });

  it('code đã đạt không bị bản chưa đạt ghi đè, bản đạt khác thì thay được', () => {
    const run = (s: LearningProgress, code: string, passed: boolean) => applyItemAttempt(s, { ...attempt, code, passed }, day(1));
    let s = run(clearLearningProgress(), 'sai 1', false);
    expect(s.itemResults['b1-05'].code).toBe('sai 1');
    s = run(run(s, 'đúng', true), 'sai 2', false);
    expect(s.itemResults['b1-05']).toMatchObject({ code: 'đúng', passed: true, attempts: 3 });
    expect(run(s, 'đúng hơn', true).itemResults['b1-05'].code).toBe('đúng hơn');
    // Code đạt nằm trên đám mây, máy này chưa có: không gửi bản sai lên thay
    const { code: _, ...known } = s.itemResults['b1-05'];
    expect(run({ ...s, itemResults: { 'b1-05': known } }, 'sai 3', false).itemResults['b1-05'].code).toBeUndefined();
  });

  it('gộp kết quả hai máy: số test đạt và tổng số test lấy trọn cặp của bên làm tốt hơn', () => {
    const local = applyItemAttempt(clearLearningProgress(), { ...attempt, passedTests: 2, totalTests: 10 }, day(1)).itemResults;
    const other = { 'b1-05': { ...local['b1-05'], passedTests: 3, totalTests: 4, attempts: 5 } };
    expect(mergeItemResults(local, other)['b1-05']).toMatchObject({ passedTests: 3, totalTests: 4, attempts: 5, passed: false });
    expect(mergeItemResults(other, local)['b1-05']).toMatchObject({ passedTests: 3, totalTests: 4, attempts: 5 });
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

describe('Đồng bộ Đám mây giữa các thiết bị', () => {
  const studentA = complete(clearLearningProgress(), 200, day(1), 'unit-3-node-1');
  const serverB = {
    xp: 40,
    streak: 2,
    completedNodes: {
      'unit-1-node-1': { bestAccuracy: 90, xpEarned: 40, completedAt: day(1).toISOString(), attempts: 1 },
    },
  };

  it('B đăng nhập trên máy mới chỉ nhận tiến độ đám mây của B', () => {
    const b = hydrateCloudProgress(serverB, undefined, '2026-12-01');
    expect(b.xp).toBe(40);
    expect(Object.keys(b.completedNodes)).toEqual(['unit-1-node-1']);
    expect(b.streak).toBe(2);
  });

  it('A đăng nhập lại trên máy khác nhận đủ Kho lỗi sai, Unit mở vượt và bộ đếm ngày hôm nay từ clientState', () => {
    const stateA: LearningProgress & { theme: 'dark'; soundEnabled: boolean } = {
      ...studentA,
      mistakes: { 'u1-n1-e1': mistake() },
      unlockedUnitJumpIds: ['unit-3'],
      theme: 'dark',
      soundEnabled: false,
    };
    const hydrated = hydrateCloudProgress(
      {
        xp: stateA.xp,
        streak: stateA.streak,
        hearts: 4,
        completedNodes: stateA.completedNodes,
        clientState: buildCloudClientState(stateA),
      },
      undefined,
      '2026-12-01',
    );
    expect(hydrated).toMatchObject({
      xp: 200,
      todayXp: 200,
      hearts: 4,
      unlockedUnitJumpIds: ['unit-3'],
    });
    expect(Object.keys(hydrated.mistakes)).toEqual(['u1-n1-e1']);
  });

  it('hết phiên giữa chừng: đăng nhập lại đúng tài khoản thì phần vừa học được gộp vào tiến độ đã lưu', () => {
    const saved = hydrateCloudProgress(serverB, undefined, '2026-12-01');
    const studied = applyItemAttempt(
      complete(saved, 30, day(2), 'unit-1-node-2'),
      { itemId: 'b1-01', passed: true, passedTests: 1, totalTests: 1, xp: 4 },
      day(2),
    );
    // Trong lúc đó máy khác đã học thêm một chặng
    const elsewhere = { bestAccuracy: 80, xpEarned: 20, completedAt: day(1).toISOString(), attempts: 1 };
    const server = { ...serverB, completedNodes: { ...serverB.completedNodes, 'unit-1-node-3': elsewhere } };
    const merged = progressAfterSignIn(studied, undefined, server);
    expect(merged).toMatchObject({ xp: 74, todayXp: 34, streak: studied.streak, lastActiveDate: '2026-12-02' });
    expect(Object.keys(merged.completedNodes).sort()).toEqual(['unit-1-node-1', 'unit-1-node-2', 'unit-1-node-3']);
    // Chưa đánh dấu đã gửi thì lần đồng bộ tới mới gửi lên lớp
    expect(merged.itemResults['b1-01']).toMatchObject({ passed: true });
    expect(merged.itemResults['b1-01'].synced).not.toBe(true);
  });

  it('tự động làm mới bộ đếm trong ngày khi sang ngày mới trên đám mây', () => {
    const hydrated = hydrateCloudProgress(
      {
        xp: 200,
        streak: 1,
        hearts: 5,
        completedNodes: studentA.completedNodes,
        clientState: buildCloudClientState(studentA),
      },
      undefined,
      '2026-12-05',
    );
    expect(hydrated.xp).toBe(200);
    expect(hydrated.todayXp).toBe(0);
    expect(progressAfterSignIn(clearLearningProgress(), undefined, serverB).xp).toBe(40);
  });
});
