/** Tính lượt thi Đội tuyển vào tiến độ học: kết quả từng bài, XP, lịch học, huy hiệu, kỷ lục bộ đề. */
import { describe, expect, it } from 'vitest';
import type { ContestSet } from '../src/data/contest/types.ts';
import { addAutoSubmission, addSubmission, newAttempt, setCode, type ExamAttempt } from '../src/lib/contest/examStore.ts';
import { itemAttemptsOf, setRecordOf, setRunOf } from '../src/lib/contest/progress.ts';
import { dayOf, emptyActivity, finishGameRun, mergeActivity, sanitizeActivity } from '../src/lib/engine/activity.ts';
import { badgeCounts } from '../src/lib/engine/badges.ts';
import { applyItemAttempt, clearLearningProgress, type LearningProgress } from '../src/lib/engine/learningState.ts';
import type { CodeBossExercise } from '../src/types/curriculum.ts';

const item = (id: string, level: 4 | 5) => ({ id, level, type: 'code_boss', testCases: [] }) as unknown as CodeBossExercise;
const ITEMS = new Map([item('dt-demo-a', 4), item('dt-demo-b', 5), item('dt-demo-c', 5)].map((i) => [i.id, i]));

const SET: ContestSet = {
  id: 'demo',
  title: 'Đề thử',
  kind: 'tu-luyen',
  origin: 'original',
  durationMin: 60,
  scoring: 'oi',
  problems: [
    { label: 'Bài 1', name: 'Một', itemId: 'dt-demo-a', points: 6 },
    { label: 'Bài 2', name: 'Hai', itemId: 'dt-demo-b', points: 7 },
    { label: 'Bài 3', name: 'Ba', itemId: 'dt-demo-c', points: 7 },
    { label: 'Bài 4', name: 'Chưa chấm được', points: 0 },
  ],
};

const START = new Date(2026, 11, 20, 8, 0).getTime();
const sub = (passed: number, total = 10) => ({ atMin: 1, passed, total, verdicts: [] });
/** Gõ code rồi nộp, như trong phòng thi */
const submit = (a: ExamAttempt, index: number, code: string, passed: number) => addSubmission(setCode(a, index, code), index, code, sub(passed));
const begin = () => newAttempt(SET, false, () => '# mẫu', START);
const ended = (a: ExamAttempt): ExamAttempt => ({ ...a, endedAt: START + 30 * 60_000 });

const record = (p: LearningProgress, a: ExamAttempt, now: Date) =>
  itemAttemptsOf(SET, a, ITEMS).reduce((state, attempt) => applyItemAttempt(state, attempt, now), p);

describe('kết quả từng bài của lượt thi', () => {
  it('lấy lần nộp tốt nhất, đếm đủ số lần nộp, bỏ bài chưa nộp', () => {
    let a = submit(begin(), 0, 'sai', 4);
    a = submit(a, 0, 'đúng', 10);
    a = submit(a, 1, 'được một phần', 7);
    const results = itemAttemptsOf(SET, ended(a), ITEMS);
    expect(results).toEqual([
      { itemId: 'dt-demo-a', passed: true, passedTests: 10, totalTests: 10, code: 'đúng', xp: 30, tries: 2, firstTry: false, day: '2026-12-20' },
      { itemId: 'dt-demo-b', passed: false, passedTests: 7, totalTests: 10, code: 'được một phần', xp: 40, tries: 1, firstTry: false, day: '2026-12-20' },
    ]);
  });

  it('đạt rồi còn sửa tiếp hoặc nộp bản kém hơn thì vẫn giữ đúng bản đã đạt', () => {
    const passed = submit(begin(), 0, 'bản đạt', 10);
    const edited = setCode(passed, 0, 'đang sửa dở');
    const worse = submit(passed, 0, 'bản kém', 3);
    for (const a of [passed, edited, worse]) {
      expect(itemAttemptsOf(SET, ended(a), ITEMS)[0]).toMatchObject({ passed: true, passedTests: 10, code: 'bản đạt' });
    }
  });

  it('đang chấm mà gõ tiếp thì bản được chấm mới là bản đã đạt', () => {
    const typing = setCode(begin(), 0, 'gõ tiếp trong lúc chấm');
    const a = addSubmission(typing, 0, 'bản đã nộp', sub(10));
    expect(itemAttemptsOf(SET, ended(a), ITEMS)[0].code).toBe('bản đã nộp');
  });

  it('lượt thi cũ chưa giữ riêng bản đã đạt: chỉ lấy code khi chắc chắn đó là bản đã đạt', () => {
    const old = (a: ExamAttempt) => {
      const { passedCode: _gone, ...rest } = a.problems['0'];
      return ended({ ...a, problems: { ...a.problems, 0: rest } });
    };
    const passed = submit(begin(), 0, 'bản đạt', 10);
    expect(itemAttemptsOf(SET, old(passed), ITEMS)[0].code).toBe('bản đạt');
    const changed = itemAttemptsOf(SET, old(setCode(passed, 0, 'sửa thêm')), ITEMS)[0];
    expect(changed.passed).toBe(true);
    expect(changed).not.toHaveProperty('code');
  });

  it('bài phòng thi tự nộp lúc hết giờ mà không cao điểm hơn thì giữ kết quả của lần nộp cuối', () => {
    const a = addAutoSubmission(setCode(submit(begin(), 1, 'nộp lần cuối', 8), 1, 'sửa dở'), 1, 'sửa dở', sub(2));
    expect(itemAttemptsOf(SET, ended(a), ITEMS)[0]).toMatchObject({ passed: false, passedTests: 8, tries: 1 });
  });
});

describe('tính vào tiến độ', () => {
  const a = ended(submit(submit(begin(), 0, 'x = 1', 10), 1, 'y = 2', 5));

  it('bài đạt cộng XP một lần, vào lịch học và huy hiệu Tuyển thủ', () => {
    const now = new Date(START + 31 * 60_000);
    const once = record(clearLearningProgress(), a, now);
    expect(once.xp).toBe(30);
    expect(once.streak).toBe(1);
    expect(dayOf(once.activity, '2026-12-20')).toMatchObject({ xp: 30, code: 1 });
    expect(badgeCounts(once)).toMatchObject({ contest: 1, code: 1 });
    expect(once.itemResults['dt-demo-b']).toMatchObject({ passed: false, passedTests: 5, totalTests: 10, code: 'y = 2' });

    const twice = record(once, a, now);
    expect(twice.xp).toBe(30);
    expect(twice.itemResults['dt-demo-a'].attempts).toBe(2);
  });

  it('lượt thi hôm trước giờ mới tính: XP vào đúng ngày đã thi, không tính là hôm nay có học', () => {
    const before: LearningProgress = { ...clearLearningProgress(), xp: 100, todayXp: 15, streak: 4, lastActiveDate: '2026-12-25' };
    const after = record(before, a, new Date(2026, 11, 26, 9));
    expect(after).toMatchObject({ xp: 130, todayXp: 15, streak: 4, lastActiveDate: '2026-12-25' });
    expect(dayOf(after.activity, '2026-12-20')).toMatchObject({ xp: 30, code: 1 });
    expect(after.activity.days['2026-12-26']).toBeUndefined();
  });

  it('kỷ lục bộ đề giữ điểm lẻ, chỉ tăng, đi theo tài khoản sang máy khác', () => {
    const run = setRunOf(SET, a)!;
    expect(run).toEqual({ key: 'contest:demo', score: 950, xp: 0 });
    const first = finishGameRun(emptyActivity(), run, '2026-12-20').activity;
    const worse = finishGameRun(first, { ...run, score: 125 }, '2026-12-21').activity;
    expect(setRecordOf(worse.games, 'demo')).toEqual({ best: 9.5, plays: 2 });
    expect(setRecordOf(worse.games, 'khac')).toBeNull();

    const synced = mergeActivity(emptyActivity(), sanitizeActivity(JSON.parse(JSON.stringify(worse))));
    expect(setRecordOf(synced.games, 'demo')).toEqual({ best: 9.5, plays: 2 });
  });

  it('đề giáo viên giao đã có bảng điểm của lớp nên không ghi kỷ lục riêng', () => {
    expect(setRunOf({ ...SET, id: 'ca_1' }, { ...a, setId: 'ca_1' })).toBeNull();
  });

  it('thi hết mọi bộ đề vẫn không làm rơi kỷ lục nào', () => {
    const games = Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`contest:de${i}`, { best: 100, plays: 1, last: '2026-12-20' }]));
    expect(Object.keys(sanitizeActivity({ ...emptyActivity(), games }).games)).toHaveLength(300);
  });
});
