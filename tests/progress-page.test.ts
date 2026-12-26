import { describe, expect, it } from 'vitest';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { CURRICULUM_UNITS, TOTAL_NODES_COUNT } from '../src/data/curriculum/index.ts';
import { ROBOT_LEVELS } from '../src/data/games/robotLevels.ts';
import { LAB_ALGORITHMS } from '../src/data/lab/algorithms.ts';
import { TRACE_TABLES } from '../src/data/practice/traceTables.ts';
import { VIDEO_LESSONS } from '../src/data/videos/index.ts';
import { addBadges, emptyActivity, mergeActivity, sanitizeActivity, type ActivityState } from '../src/lib/engine/activity.ts';
import { BADGES, COLLECTION_SIZES, badgeKey, badgeViews, newBadges } from '../src/lib/engine/badges.ts';
import {
  applyNodeCompletion,
  clearLearningProgress,
  type CompletedNodeRecord,
  type LearningProgress,
} from '../src/lib/engine/learningState.ts';
import type { MistakeRecord } from '../src/lib/engine/mistakes.ts';
import {
  addDays,
  calendarWeeks,
  compareWeeks,
  dayLevel,
  dayLookup,
  longestRun,
  mondayOf,
  rightPct,
  skillViews,
  weakestSkill,
  weekdayOf,
} from '../src/lib/engine/stats.ts';
import { nextNode, nodesLeft, paceFor, planView, savePlan, todayTasks, type TodayInput } from '../src/lib/engine/today.ts';
import { weakConcepts } from '../src/lib/weakConcepts.ts';
import { apiCall, approvedTeacher, createClass, joinClass } from './support.ts';

/** Thứ Năm */
const TODAY = '2026-12-10';
const NOW = { today: TODAY, iso: '2026-12-10T08:00:00.000Z' };
const DAY = { xp: 0, right: 0, wrong: 0, code: 0, focus: 0 };
const activity = (over: Partial<ActivityState> = {}): ActivityState => ({ ...emptyActivity(), ...over });
const progress = (over: Partial<LearningProgress> = {}): LearningProgress => ({ ...clearLearningProgress(), ...over });
const node = (date: string, over: Partial<CompletedNodeRecord> = {}): CompletedNodeRecord => ({
  bestAccuracy: 80,
  xpEarned: 20,
  completedAt: new Date(`${date}T10:00:00`).toISOString(),
  attempts: 1,
  ...over,
});
const firstNodes = (count: number, date = TODAY): Record<string, CompletedNodeRecord> =>
  Object.fromEntries(
    CURRICULUM_UNITS.flatMap((u) => u.nodes)
      .slice(0, count)
      .map((n) => [n.id, node(date)]),
  );

describe('Lịch học', () => {
  it('cộng trừ ngày qua tháng, qua năm, và tìm đúng thứ Hai', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(weekdayOf('2026-12-07')).toBe(0);
    expect(weekdayOf('2026-12-13')).toBe(6);
    expect(mondayOf('2026-12-13')).toBe('2026-12-07');
    expect(mondayOf('2026-12-07')).toBe('2026-12-07');
  });

  it('ngày học trước khi có lịch được suy ra từ chặng đã xong, có lịch rồi thì theo lịch', () => {
    const nodes = {
      'unit-1-node-1': node('2026-12-01', { xpEarned: 25 }),
      'unit-1-node-2': node('2026-12-09', { xpEarned: 30, firstAt: new Date('2026-12-01T09:00:00').toISOString() }),
    };
    const lookup = dayLookup(activity({ days: { '2026-12-09': { ...DAY, xp: 5, right: 2 } } }), nodes);
    expect(lookup('2026-12-01')).toEqual({ ...DAY, date: '2026-12-01', xp: 55, nodes: 2 });
    expect(lookup('2026-12-09')).toEqual({ ...DAY, date: '2026-12-09', xp: 5, right: 2, nodes: 0 });
    expect(dayLevel(lookup('2026-12-02'))).toBe(0);
  });

  it('ô lịch đậm dần theo XP, có học mà chưa được XP vẫn tô màu', () => {
    const level = (over: object) => dayLevel({ ...DAY, date: TODAY, nodes: 0, ...over });
    expect([0, 1, 19, 20, 49, 50, 99, 100, 900].map((xp) => level({ xp }))).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
    expect(level({ wrong: 1 })).toBe(1);
    expect(level({ focus: 15 })).toBe(1);
  });

  it('tuần cuối cùng chứa hôm nay, ngày chưa tới để trống', () => {
    const weeks = calendarWeeks(dayLookup(activity(), {}), TODAY, 3);
    expect(weeks.map((w) => w[0]?.date)).toEqual(['2026-11-23', '2026-11-30', '2026-12-07']);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[2].map((d) => d?.date ?? null)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', TODAY, null, null, null]);
  });

  it('so với tuần trước chỉ tính tới cùng thứ', () => {
    const days = {
      '2026-12-07': { ...DAY, right: 4 },
      [TODAY]: { ...DAY, right: 6, wrong: 2 },
      '2026-12-01': { ...DAY, right: 3 },
      // Thứ Sáu tuần trước: hôm nay mới thứ Năm nên chưa tính
      '2026-12-04': { ...DAY, right: 50 },
    };
    const { now, before } = compareWeeks(dayLookup(activity({ days }), {}), TODAY);
    expect(now).toMatchObject({ right: 10, wrong: 2, activeDays: 2 });
    expect(before).toMatchObject({ right: 3, activeDays: 1 });
    expect(rightPct(now)).toBe(83);
    expect(rightPct({ right: 0, wrong: 0 })).toBeNull();
  });

  it('chuỗi ngày dài nhất không cần đúng thứ tự, ngày trùng tính một lần', () => {
    expect(longestRun([])).toBe(0);
    expect(longestRun(['2026-12-03', '2026-12-01', '2026-12-02', '2026-12-02', '2026-12-06'])).toBe(3);
    expect(longestRun(['2026-12-31', '2027-01-01'])).toBe(2);
  });

  it('chỉ nhận xét khi đã làm đủ câu, mục yếu nhất không tính mục đã vững', () => {
    const skill = (score: number, count: number) => ({ score, count, last: TODAY });
    const a = activity({
      skills: { 'unit-1': skill(900, 20), 'unit-2': skill(200, 4), 'unit-3': skill(700, 9), 'unit-4': skill(550, 9) },
    });
    const views = skillViews(a, ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5']);
    expect(views.map((v) => v.level)).toEqual(['strong', 'new', 'fair', 'weak']);
    expect(weakestSkill(views)?.key).toBe('unit-4');
    expect(weakestSkill(views.slice(0, 2))).toBeNull();
  });
});

describe('Huy hiệu', () => {
  it('số sao, số bảng, số video, số thử thách ghi sẵn khớp với dữ liệu thật', () => {
    expect(COLLECTION_SIZES).toEqual({
      robotStars: ROBOT_LEVELS.length * 3,
      traces: TRACE_TABLES.length,
      videos: VIDEO_LESSONS.length,
      labs: LAB_ALGORITHMS.length,
    });
  });

  it('ba mốc của mỗi huy hiệu tăng dần, không trùng mã, lưu lên máy chủ không bị loại', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
    for (const { id, steps } of BADGES) {
      expect(steps[0], id).toBeGreaterThan(0);
      expect(steps[1], id).toBeGreaterThan(steps[0]);
      expect(steps[2], id).toBeGreaterThan(steps[1]);
    }
    const all = BADGES.flatMap((b) => [1, 2, 3].map((tier) => badgeKey(b.id, tier)));
    const saved = sanitizeActivity(addBadges(activity(), all, TODAY));
    expect(Object.keys(saved.badges)).toEqual(all);
  });

  it('người mới chưa có huy hiệu nào', () => {
    expect(newBadges(progress())).toEqual([]);
    expect(badgeViews(progress()).every((b) => b.tier === 0 && b.count === 0 && b.next === b.info.steps[0])).toBe(true);
  });

  it('đạt mốc thì được bậc tương ứng, mỗi bậc chỉ báo một lần', () => {
    const p = progress({ completedNodes: firstNodes(TOTAL_NODES_COUNT) });
    const fresh = newBadges(p).map((b) => b.key);
    expect(fresh).toEqual(expect.arrayContaining(['nodes:1', 'nodes:2', 'nodes:3', 'boss:3']));
    const saved = { ...p, activity: addBadges(p.activity, fresh, TODAY) };
    expect(newBadges(saved)).toEqual([]);
    expect(badgeViews(saved).find((b) => b.info.id === 'nodes')).toMatchObject({ tier: 3, next: null, date: TODAY });
  });

  it('huy hiệu đã nhận không mất khi số đếm giảm, ngày nhận giữ ngày đầu tiên', () => {
    const once = addBadges(activity(), ['streak:1', 'streak:2'], TODAY);
    expect(addBadges(once, ['streak:2'], '2026-12-20')).toBe(once);
    const view = badgeViews(progress({ activity: once })).find((b) => b.info.id === 'streak');
    expect(view).toMatchObject({ tier: 2, next: 30, count: 0, date: TODAY });
    const merged = mergeActivity(once, addBadges(activity(), ['streak:1'], '2026-12-01'));
    expect(merged.badges).toEqual({ 'streak:1': '2026-12-01', 'streak:2': TODAY });
  });

  it('đếm đúng từng loại việc', () => {
    const p = progress({
      completedNodes: { 'unit-1-node-1': node('2026-12-01', { bestAccuracy: 100 }), 'unit-1-node-5': node('2026-12-02') },
      itemResults: Object.fromEntries(
        [
          ['b1-01', true, 1],
          ['b1-02', true, 6],
          ['b1-03', false, 6],
          ['dt-abc-a', true, 9],
        ].map(([id, passed, totalTests]) => [
          id,
          { passed, firstTry: true, attempts: 1, passedTests: 1, totalTests, updatedAt: NOW.iso } as never,
        ]),
      ),
      mistakes: { 'b1-01': { consecutiveCorrect: 2 } as MistakeRecord, 'b1-02': { consecutiveCorrect: 1 } as MistakeRecord },
      activity: activity({
        games: {
          race: { best: 5, bestOn: TODAY, plays: 1, last: TODAY },
          'boss:unit-1': { best: 5, bestOn: TODAY, plays: 1, last: TODAY },
          'boss:unit-2': { best: 5, bestOn: TODAY, plays: 1, last: TODAY },
          'exam:quick': { best: 85, bestOn: TODAY, plays: 1, last: TODAY },
        },
        robot: { 'r-01': 3, 'r-02': 1 },
        cards: { 'c1-01': { box: 3, seen: TODAY }, 'c1-02': { box: 2, seen: TODAY } },
        days: { '2026-12-03': { ...DAY, right: 7, focus: 25 }, '2026-12-04': { ...DAY, right: 1, wrong: 4 } },
      }),
    });
    const counts = Object.fromEntries(badgeViews(p).map((b) => [b.info.id, b.count]));
    expect(counts).toMatchObject({
      streak: 4,
      nodes: 2,
      boss: 1,
      perfect: 1,
      answers: 8,
      code: 2,
      mistakes: 1,
      cards: 1,
      games: 3,
      robot: 4,
      contest: 1,
      focus: 25,
    });
    expect(badgeViews(p).find((b) => b.info.id === 'exam')).toMatchObject({ tier: 2, count: 8, next: 10 });
  });
});

/** Đã xong những chặng này, đã vượt cấp tới những Unit này */
const at = (completedNodes: Record<string, CompletedNodeRecord> = {}, unlockedUnitJumpIds: string[] = []) => ({
  completedNodes,
  unlockedUnitJumpIds,
});

describe('Kế hoạch học', () => {
  it('chia đều số chặng cho số ngày còn lại, tính cả hôm nay', () => {
    expect(paceFor(30, '2026-12-24', TODAY)).toEqual({ daysLeft: 15, perDay: 2, perWeek: 14 });
    expect(paceFor(3, '2027-01-08', TODAY)).toEqual({ daysLeft: 30, perDay: 1, perWeek: 1 });
    expect(paceFor(5, TODAY, TODAY)).toEqual({ daysLeft: 1, perDay: 5, perWeek: 5 });
    expect(paceFor(5, '2026-12-01', TODAY).daysLeft).toBe(0);
  });

  it('biết đang đúng tiến độ, đang chậm, quá ngày hay đã xong', () => {
    const start = savePlan(activity(), { goalXp: 100, untilUnit: 2, by: '2026-12-16' }, at({}), NOW).plan;
    expect(start).toMatchObject({ from: TODAY, total: 14, goalXp: 100 });
    expect(planView(start, at({}), TODAY)).toMatchObject({ left: 14, perDay: 2, behind: 0, status: 'on_track' });
    // Sau ba ngày phải xong 6 chặng
    expect(planView(start, at(firstNodes(4)), '2026-12-13')).toMatchObject({ left: 10, behind: 2, status: 'behind' });
    expect(planView(start, at(firstNodes(6)), '2026-12-13')).toMatchObject({ behind: 0, status: 'on_track' });
    expect(planView(start, at(firstNodes(6)), '2026-12-17')).toMatchObject({ daysLeft: 0, status: 'overdue' });
    expect(planView(start, at(firstNodes(14)), '2026-12-17')?.status).toBe('done');
    expect(planView(activity().plan, at({}), TODAY)).toBeNull();
  });

  it('chỉ đổi mục tiêu XP thì giữ mốc bắt đầu, bỏ đích thì xóa ngày', () => {
    const first = savePlan(activity(), { goalXp: 50, untilUnit: 3, by: '2026-12-31' }, at({}), NOW);
    const later = { today: '2026-12-15', iso: '2026-12-15T08:00:00.000Z' };
    expect(savePlan(first, { goalXp: 20, untilUnit: 3, by: '2026-12-31' }, at(firstNodes(3)), later).plan).toEqual({
      ...first.plan,
      goalXp: 20,
      at: later.iso,
    });
    expect(savePlan(first, { goalXp: 50, untilUnit: 4, by: '2026-12-31' }, at(firstNodes(3)), later).plan).toMatchObject({
      from: later.today,
      total: nodesLeft(4, at(firstNodes(3))).length,
    });
    expect(savePlan(first, { goalXp: 50, untilUnit: 0, by: '2026-12-31' }, at({}), later).plan).toMatchObject({ by: '', from: '', total: 0 });
  });

  it('làm sạch kế hoạch lạ, gộp hai máy thì lấy bản lưu sau', () => {
    const plan = savePlan(activity(), { goalXp: 150, untilUnit: 5, by: '2027-01-15' }, at({}), NOW).plan;
    expect(sanitizeActivity({ plan }).plan).toEqual(plan);
    expect(sanitizeActivity({ plan: { ...plan, goalXp: 9999, untilUnit: 99 } }).plan).toMatchObject({ goalXp: 50, untilUnit: 23 });
    expect(sanitizeActivity({ plan: { ...plan, by: 'mai' } }).plan).toMatchObject({ goalXp: 150, untilUnit: 0, by: '' });
    expect(sanitizeActivity({ plan: 'x' }).plan).toEqual(emptyActivity().plan);
    const newer = { ...plan, goalXp: 20, at: '2026-12-11T08:00:00.000Z' };
    expect(mergeActivity(activity({ plan }), activity({ plan: newer })).plan).toBe(newer);
    expect(mergeActivity(activity({ plan: newer }), activity({ plan })).plan).toBe(newer);
    // Máy mới chưa đặt gì không được xóa kế hoạch đã lưu
    expect(mergeActivity(activity({ plan }), activity()).plan).toBe(plan);
  });
});

describe('Hôm nay học gì', () => {
  const input = (over: Partial<TodayInput> = {}): TodayInput => ({ ...progress(), unlockedUnitIds: [], dailySize: 7, ...over });
  const mistake = (over: Partial<MistakeRecord>): MistakeRecord => ({
    exerciseId: 'b1-01',
    unitId: 'unit-1',
    nodeId: '',
    conceptTag: 'x',
    wrongCount: 1,
    consecutiveCorrect: 0,
    lastWrongAt: NOW.iso,
    lastCorrectDate: null,
    ...over,
  });

  it('người mới có chặng đầu tiên và thử thách trong ngày', () => {
    const tasks = todayTasks(input(), TODAY);
    expect(tasks.map((t) => t.id)).toEqual(['lesson', 'daily']);
    expect(tasks[0]).toMatchObject({ to: '/lesson/unit-1-node-1', done: false });
  });

  it('có câu trả lời của thầy cô thì nhắc đọc trước tiên', () => {
    const [first] = todayTasks(input({ newAnswers: 2, mistakes: { a: mistake({}) } }), TODAY);
    expect(first).toMatchObject({ id: 'answer', note: '2 câu trả lời chưa đọc', to: '/classroom#questions' });
  });

  it('câu đến hạn đứng đầu, ôn xong thì đánh dấu', () => {
    const due = todayTasks(input({ mistakes: { a: mistake({}), b: mistake({ lastCorrectDate: TODAY, consecutiveCorrect: 1 }) } }), TODAY);
    expect(due[0]).toMatchObject({ id: 'review', done: false, note: '1 câu đến hạn ôn', to: '/practice/mistakes/drill' });
    const done = todayTasks(input({ mistakes: { b: mistake({ lastCorrectDate: TODAY, consecutiveCorrect: 1 }) } }), TODAY);
    expect(done[0]).toMatchObject({ id: 'review', done: true, to: '/practice/mistakes' });
  });

  it('chặng tiếp theo theo đúng thứ tự mở khóa của bản đồ', () => {
    expect(nextNode(at({}), [])?.node.id).toBe('unit-1-node-1');
    // Học xong hai chặng đầu của Unit 1 thì chưa mở Unit 2, dù thầy cô mở sẵn Unit 5
    const two = firstNodes(2);
    expect(nextNode(at(two), ['unit-5'])?.unit.id).toBe('unit-1');
    expect(nextNode(at(firstNodes(TOTAL_NODES_COUNT)), [])).toBeNull();
    // Mọi chặng gợi ý đều phải đang mở và chưa học
    let nodes: Record<string, CompletedNodeRecord> = {};
    for (let i = 0; i < TOTAL_NODES_COUNT; i++) {
      const next = nextNode(at(nodes), []);
      expect(next, `sau ${i} chặng`).not.toBeNull();
      expect(nodes[next!.node.id]).toBeUndefined();
      nodes = { ...nodes, [next!.node.id]: node(TODAY) };
    }
  });

  it('học tiếp sau chặng vừa học, bỏ chặng nào thì để cuối', () => {
    const day = (n: number) => node(`2026-12-${n}`);
    const nodes = { 'unit-1-node-1': day(10), 'unit-1-node-2': day(11), 'unit-1-node-3': day(12), 'unit-2-node-1': day(13) };
    expect(nextNode(at(nodes), [])?.node.id).toBe('unit-2-node-2');
    // Làm lại chặng cũ thì đi tiếp từ đó
    expect(nextNode(at({ ...nodes, 'unit-1-node-3': day(14) }), [])?.node.id).toBe('unit-1-node-4');
  });

  it('vượt cấp tới Unit nào thì học tiếp từ Unit đó, kế hoạch không tính các Unit đã vượt', () => {
    const jumped = at(firstNodes(1), ['unit-4', 'unit-6']);
    const unlocked = jumped.unlockedUnitJumpIds;
    expect(nextNode(jumped, unlocked)?.node.id).toBe('unit-6-node-1');
    expect(nodesLeft(6, jumped).map((n) => n.unitId)).toEqual(Array(7).fill('unit-6'));
    expect(nodesLeft(4, jumped)).toEqual([]);
    // Đã học ở Unit mới rồi thì theo chặng vừa học, kể cả khi quay lại Unit cũ
    const later = at({ 'unit-6-node-1': node('2026-12-11'), 'unit-2-node-1': node('2026-12-12') }, unlocked);
    expect(nextNode(later, [...unlocked, 'unit-2'])?.node.id).toBe('unit-2-node-2');
  });

  it('có kế hoạch thì đủ số chặng của ngày mới tính là xong', () => {
    const plan = savePlan(activity(), { goalXp: 50, untilUnit: 2, by: '2026-12-16' }, at({}), NOW);
    let state = input({ activity: plan });
    const lesson = () => todayTasks(state, TODAY).find((t) => t.id === 'lesson')!;
    expect(lesson().note).toContain('hôm nay 0/2 chặng');
    const learn = (nodeId: string) => {
      state = {
        ...state,
        ...applyNodeCompletion(state, { nodeId, runXp: 20, accuracyPct: 90, isBoss: false }, new Date(`${TODAY}T09:00:00`)),
      };
    };
    learn('unit-1-node-1');
    expect(lesson()).toMatchObject({ done: false, note: 'Chặng tiếp theo, Unit 1 • hôm nay 1/2 chặng' });
    learn('unit-1-node-2');
    expect(lesson().done).toBe(true);
    // Sang hôm sau tính lại từ đầu
    expect(todayTasks(state, '2026-12-11').find((t) => t.id === 'lesson')?.done).toBe(false);
  });

  it('nhắc thẻ tới hạn, thử thách đã làm và Unit đang yếu', () => {
    const tasks = todayTasks(
      input({
        activity: activity({
          cards: { 'c1-01': { box: 1, seen: '2026-12-01' }, 'c1-02': { box: 5, seen: TODAY } },
          daily: { [TODAY]: 6 },
          skills: { 'unit-4': { score: 480, count: 12, last: TODAY } },
        }),
      }),
      TODAY,
    );
    const byId = Object.fromEntries(tasks.map((t) => [t.id, t]));
    expect(byId.cards).toMatchObject({ note: '1 thẻ tới hạn ôn', done: false });
    expect(byId.daily).toMatchObject({ note: 'Đúng ngay 6/7 câu', done: true });
    expect(byId.weak).toMatchObject({ to: '/practice/custom?unit=unit-4', done: false });
  });

  it('chỉ kể khái niệm sai từ hai lần, sai nhiều đứng trước, bỏ câu đã nhớ', () => {
    const list = [
      mistake({ conceptTag: 'u1-assignment', wrongCount: 2 }),
      mistake({ conceptTag: 'u2-modulo', wrongCount: 3 }),
      mistake({ conceptTag: 'u2-power', wrongCount: 1 }),
      mistake({ conceptTag: 'u1-comment', wrongCount: 9, consecutiveCorrect: 2 }),
    ];
    expect(weakConcepts(list, 5)).toEqual(['Chia lấy phần dư %', 'Lệnh gán =']);
    expect(weakConcepts(list, 1)).toHaveLength(1);
  });
});

describe('API tiến bộ của học sinh', () => {
  it('thầy cô của lớp xem được, người khác thì không', async () => {
    const db = createSqliteD1(':memory:');
    const teacher = await approvedTeacher(db, 'co.lan', 'Cô Lan');
    const other = await approvedTeacher(db, 'thay.nam', 'Thầy Nam');
    const cls = await createClass(db, teacher.token, 'PYTIENBO');
    const student = await joinClass(db, cls.code, 'an');
    const path = `/api/teacher/students/${student.id}/progress`;

    await apiCall(db, '/api/student/sync', {
      method: 'POST',
      token: student.token,
      body: {
        xp: 90,
        streak: 2,
        hearts: 4,
        completedNodes: { 'unit-1-node-1': node(TODAY) },
        mistakeStats: {},
        clientState: {
          lastActiveDate: TODAY,
          theme: 'dark',
          activity: activity({
            days: { [TODAY]: { ...DAY, xp: 90, right: 9 } },
            badges: { 'streak:1': TODAY },
            projects: { guess: { step: 1, best: 1, code: 'bi_mat = 7', at: '2026-12-25T01:00:00.000Z' } },
            notes: { 'n-a': { title: 'Chuyện riêng', text: 'Chỉ mình em đọc', code: '', unit: 0, at: '2026-12-25T01:00:00.000Z' } },
          }),
        },
        itemResults: [],
      },
    });

    const seen = await apiCall(db, path, { token: teacher.token });
    expect(seen.status).toBe(200);
    expect(seen.data.progress).toMatchObject({ xp: 90, clientState: { lastActiveDate: TODAY } });
    expect(seen.data.progress.clientState.activity.days[TODAY].right).toBe(9);
    expect(seen.data.progress.clientState.activity.badges).toEqual({ 'streak:1': TODAY });
    expect(seen.data.progress.clientState).not.toHaveProperty('theme');
    // Bài làm dự án thì thầy cô đọc được, trang dự án đã nói rõ điều này với học sinh
    expect(seen.data.progress.clientState.activity.projects.guess.code).toBe('bi_mat = 7');
    // Ghi chú là của riêng học sinh: em đăng nhập lại thì vẫn còn, thầy cô thì không thấy
    expect(seen.data.progress.clientState.activity.notes).toEqual({});
    expect(JSON.stringify(seen.data)).not.toContain('Chuyện riêng');
    const mine = await apiCall(db, '/api/auth/me', { token: student.token });
    expect(mine.data.progress.clientState.activity.notes['n-a'].text).toBe('Chỉ mình em đọc');

    expect((await apiCall(db, path, { token: other.token })).status).toBeGreaterThanOrEqual(403);
    expect((await apiCall(db, path, { token: student.token })).status).toBeGreaterThanOrEqual(401);
    expect((await apiCall(db, path)).status).toBe(401);
    expect((await apiCall(db, '/api/teacher/students/khong-co/progress', { token: teacher.token })).status).toBe(404);
  });
});
