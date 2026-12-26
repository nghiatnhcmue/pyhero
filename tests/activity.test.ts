import { describe, expect, it } from 'vitest';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import {
  BONUS_XP_PER_DAY,
  bonusXpLeft,
  CARD_BOXES,
  DAILY_CHALLENGE_XP,
  dailyChallengeStreak,
  emptyActivity,
  finishDailyChallenge,
  finishGameRun,
  finishRobotLevel,
  finishTrace,
  finishVideo,
  isCardDue,
  mergeActivity,
  reviewCard,
  ROBOT_STAR_XP,
  sanitizeActivity,
  TRACE_XP,
  VIDEO_XP,
  type ActivityState,
} from '../src/lib/engine/activity.ts';
import {
  buildCloudClientState,
  clearLearningProgress,
  hydrateCloudProgress,
  progressAfterSignIn,
} from '../src/lib/engine/learningState.ts';
import { apiCall, approvedTeacher, createClass, joinClass } from './support.ts';

const TODAY = '2026-12-10';
const activity = (over: Partial<ActivityState> = {}): ActivityState => ({ ...emptyActivity(), ...over });

describe('XP của trò chơi và luyện tự do', () => {
  it('cộng tới hạn mức trong ngày rồi thôi, hôm sau tính lại từ đầu', () => {
    let s = activity();
    let total = 0;
    for (let i = 0; i < 10; i++) {
      const run = finishGameRun(s, { key: 'race', score: 100 + i, xp: 20 }, TODAY);
      s = run.activity;
      total += run.xp;
    }
    expect(total).toBe(BONUS_XP_PER_DAY);
    expect(bonusXpLeft(s, TODAY)).toBe(0);
    expect(bonusXpLeft(s, '2026-12-11')).toBe(BONUS_XP_PER_DAY);
    // Hết hạn mức vẫn ghi kỷ lục và số ván
    expect(s.games.race).toEqual({ best: 109, bestOn: TODAY, plays: 10, last: TODAY });
  });

  it('nhớ ngày đạt kỷ lục, chơi lại điểm thấp hơn hay bằng thì giữ ngày cũ', () => {
    const play = (s: ActivityState, score: number, day: string) => finishGameRun(s, { key: 'race', score, xp: 0 }, day).activity;
    const first = play(activity(), 80, '2026-12-08');
    expect(play(first, 80, TODAY).games.race).toEqual({ best: 80, bestOn: '2026-12-08', plays: 2, last: TODAY });
    expect(play(first, 60, TODAY).games.race.bestOn).toBe('2026-12-08');
    expect(play(first, 90, TODAY).games.race.bestOn).toBe(TODAY);
    // Ván đầu 0 điểm vẫn phải có ngày
    expect(play(activity(), 0, TODAY).games.race.bestOn).toBe(TODAY);
  });

  it('không nhận XP âm hay lẻ', () => {
    expect(finishGameRun(activity(), { key: 'race', score: 1, xp: -5 }, TODAY).xp).toBe(0);
    expect(finishGameRun(activity(), { key: 'race', score: 1, xp: 2.9 }, TODAY).xp).toBe(2);
  });

  it('chỉ báo kỷ lục khi vượt điểm cũ; điểm 0 không phải kỷ lục', () => {
    const first = finishGameRun(activity(), { key: 'boss:unit-3', score: 2, xp: 0 }, TODAY);
    expect(first).toMatchObject({ isRecord: true, best: 2 });
    expect(finishGameRun(first.activity, { key: 'boss:unit-3', score: 2, xp: 0 }, TODAY).isRecord).toBe(false);
    expect(finishGameRun(first.activity, { key: 'boss:unit-3', score: 1, xp: 0 }, TODAY).best).toBe(2);
    expect(finishGameRun(activity(), { key: 'race', score: 0, xp: 0 }, TODAY).isRecord).toBe(false);
  });

  it('mỗi sao của màn robot chỉ thưởng một lần', () => {
    const one = finishRobotLevel(activity(), 'r-01', 1);
    expect(one.xp).toBe(ROBOT_STAR_XP);
    const three = finishRobotLevel(one.activity, 'r-01', 3);
    expect(three.xp).toBe(2 * ROBOT_STAR_XP);
    expect(finishRobotLevel(three.activity, 'r-01', 2)).toEqual({ activity: three.activity, xp: 0 });
  });

  it('video và bảng theo dõi biến chỉ thưởng lần đầu, giữ ngày làm đầu tiên', () => {
    for (const [finish, field, xp] of [[finishVideo, 'videos', VIDEO_XP], [finishTrace, 'traces', TRACE_XP]] as const) {
      const first = finish(activity(), 'x1-1', TODAY);
      expect(first.xp).toBe(xp);
      const again = finish(first.activity, 'x1-1', '2026-12-20');
      expect(again.xp).toBe(0);
      expect(again.activity[field]).toEqual({ 'x1-1': TODAY });
    }
  });
});

describe('Thẻ ghi nhớ', () => {
  it('nhớ thì lên hộp và lâu hơn mới phải ôn, quên thì về hộp 1', () => {
    let s = reviewCard(activity(), 'c1-01', true, '2026-12-01').activity;
    expect(s.cards['c1-01']).toEqual({ box: 1, seen: '2026-12-01' });
    expect(isCardDue(s.cards['c1-01'], '2026-12-01')).toBe(false);
    expect(isCardDue(s.cards['c1-01'], '2026-12-02')).toBe(true);
    s = reviewCard(s, 'c1-01', true, '2026-12-02').activity;
    expect(s.cards['c1-01'].box).toBe(2);
    expect(isCardDue(s.cards['c1-01'], '2026-12-03')).toBe(false);
    s = reviewCard(s, 'c1-01', false, '2026-12-03').activity;
    expect(s.cards['c1-01']).toEqual({ box: 1, seen: '2026-12-03' });
  });

  it('ôn đi ôn lại trong ngày không được lên hộp hay nhận thêm XP', () => {
    const once = reviewCard(activity(), 'c1-01', true, TODAY);
    expect(once.xp).toBe(1);
    expect(reviewCard(once.activity, 'c1-01', true, TODAY)).toEqual({ activity: once.activity, xp: 0 });
  });

  it('không vượt quá hộp cuối', () => {
    const s = activity({ cards: { c: { box: CARD_BOXES, seen: '2026-01-01' } } });
    expect(reviewCard(s, 'c', true, TODAY).activity.cards.c.box).toBe(CARD_BOXES);
  });
});

describe('Thử thách mỗi ngày', () => {
  it('thưởng một lần mỗi ngày, giữ số câu đúng cao nhất', () => {
    const first = finishDailyChallenge(activity(), TODAY, 4);
    expect(first.xp).toBe(DAILY_CHALLENGE_XP);
    const again = finishDailyChallenge(first.activity, TODAY, 3);
    expect(again).toMatchObject({ xp: 0, activity: { daily: { [TODAY]: 4 } } });
  });

  it('đếm ngày liền kể cả khi hôm nay chưa làm, đứt một ngày thì tính lại', () => {
    const daily = { '2026-12-06': 5, '2026-12-08': 5, '2026-12-09': 7 };
    expect(dailyChallengeStreak(activity({ daily }), TODAY)).toBe(2);
    expect(dailyChallengeStreak(activity({ daily: { ...daily, [TODAY]: 1 } }), TODAY)).toBe(3);
    expect(dailyChallengeStreak(activity({ daily }), '2026-12-11')).toBe(0);
    expect(dailyChallengeStreak(activity(), TODAY)).toBe(0);
  });

  it('chỉ giữ hai tháng gần nhất', () => {
    let s = activity();
    for (let d = 0; d < 90; d++) {
      const date = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      s = finishDailyChallenge(s, date, 5).activity;
    }
    expect(Object.keys(s.daily)).toHaveLength(62);
    expect(Object.keys(s.daily).sort().at(-1)).toBe('2026-03-31');
  });
});

describe('Làm sạch và gộp dữ liệu', () => {
  it('bỏ mọi thứ sai kiểu, sai khóa hoặc quá lớn', () => {
    expect(sanitizeActivity(null)).toEqual(emptyActivity());
    expect(sanitizeActivity({ games: [], cards: 'x', bonusXp: { date: 'hôm nay', amount: 5 } })).toEqual(emptyActivity());
    const clean = sanitizeActivity({
      games: { race: { best: 1e12, plays: -3, last: TODAY }, '<b>': { best: 1, plays: 1, last: TODAY }, duel: { best: 1, plays: 1 } },
      robot: { 'r-01': 9, 'r-02': 'abc' },
      cards: { 'c1-01': { box: 99, seen: TODAY }, 'c1-02': { box: 2, seen: '01/12/2026' } },
      daily: { [TODAY]: 7, 'hôm qua': 7 },
      videos: { 'v1-1': TODAY, 'v1-2': true },
      traces: { ['t'.repeat(60)]: TODAY },
      bonusXp: { date: TODAY, amount: 25 },
      la: 'không biết',
    });
    expect(clean).toEqual({
      // Kỷ lục lưu từ bản cũ chưa có ngày đạt thì lấy ngày chơi gần nhất
      games: { race: { best: 1_000_000, bestOn: TODAY, plays: 1, last: TODAY } },
      robot: { 'r-01': 3, 'r-02': 1 },
      cards: { 'c1-01': { box: CARD_BOXES, seen: TODAY } },
      daily: { [TODAY]: 7 },
      videos: { 'v1-1': TODAY },
      traces: {},
      bonusXp: { date: TODAY, amount: 25 },
      days: {},
      skills: {},
      badges: {},
      plan: emptyActivity().plan,
      labs: {},
      notes: {},
      projects: {},
    });
    expect(sanitizeActivity({ cards: Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`c${i}`, { box: 1, seen: TODAY }])) }).cards)
      .toSatisfy((cards: object) => Object.keys(cards).length === 800);
  });

  const phone = activity({
    games: { race: { best: 80, bestOn: '2026-12-05', plays: 4, last: '2026-12-09' } },
    robot: { 'r-01': 3, 'r-02': 1 },
    cards: { 'c1-01': { box: 1, seen: '2026-12-09' } },
    daily: { '2026-12-09': 6 },
    videos: { 'v1-1': '2026-12-09' },
    bonusXp: { date: '2026-12-09', amount: 70 },
  });
  const laptop = activity({
    games: {
      race: { best: 120, bestOn: '2026-12-07', plays: 2, last: '2026-12-08' },
      bugs: { best: 300, bestOn: '2026-12-08', plays: 1, last: '2026-12-08' },
    },
    robot: { 'r-01': 2, 'r-03': 2 },
    cards: { 'c1-01': { box: 4, seen: '2026-12-01' } },
    daily: { '2026-12-09': 7, '2026-12-08': 5 },
    videos: { 'v1-1': '2026-12-02' },
    traces: { 't1-1': '2026-12-08' },
    bonusXp: { date: '2026-12-08', amount: 80 },
  });

  it('gộp hai máy: giữ kỷ lục, sao, ngày xem đầu tiên và lần ôn thẻ mới nhất', () => {
    const merged = mergeActivity(phone, laptop);
    expect(merged).toEqual({
      games: {
        race: { best: 120, bestOn: '2026-12-07', plays: 4, last: '2026-12-09' },
        bugs: { best: 300, bestOn: '2026-12-08', plays: 1, last: '2026-12-08' },
      },
      robot: { 'r-01': 3, 'r-02': 1, 'r-03': 2 },
      cards: { 'c1-01': { box: 1, seen: '2026-12-09' } },
      daily: { '2026-12-09': 7, '2026-12-08': 5 },
      videos: { 'v1-1': '2026-12-02' },
      traces: { 't1-1': '2026-12-08' },
      bonusXp: { date: '2026-12-09', amount: 70 },
      days: {},
      skills: {},
      badges: {},
      plan: emptyActivity().plan,
      labs: {},
      notes: {},
      projects: {},
    });
    // Gộp theo chiều nào, gộp mấy lần cũng ra như nhau
    expect(mergeActivity(laptop, phone)).toEqual(merged);
    expect(mergeActivity(merged, phone)).toEqual(merged);
  });

  it('tên trùng với thuộc tính có sẵn của JavaScript không làm hỏng dữ liệu', () => {
    const odd = sanitizeActivity(JSON.parse(`{"games":{"constructor":{"best":5,"plays":1,"last":"${TODAY}"}}}`));
    expect(mergeActivity(activity(), odd).games.constructor).toEqual({ best: 5, bestOn: TODAY, plays: 1, last: TODAY });
  });

  it('đăng nhập trên máy khác nhận đủ, máy đang chơi dở không mất gì', () => {
    const saved = { ...clearLearningProgress(), activity: laptop, theme: 'light' as const, soundEnabled: true };
    const server = { xp: 10, clientState: buildCloudClientState(saved) };
    expect(hydrateCloudProgress(server, undefined, TODAY).activity).toEqual(laptop);
    const local = { ...clearLearningProgress(), activity: phone };
    expect(progressAfterSignIn(local, undefined, server).activity).toEqual(mergeActivity(laptop, phone));
  });

  it('máy chủ gộp dữ liệu từ nhiều máy và không tin số liệu gửi lên', async () => {
    const db = createSqliteD1(':memory:');
    const teacher = await approvedTeacher(db, 'co_mai', 'Cô Mai');
    await createClass(db, teacher.token, 'GAME01');
    const { token } = await joinClass(db, 'GAME01', 'minh_an');
    const sync = (data: unknown) =>
      apiCall(db, '/api/student/sync', { method: 'POST', token, body: { xp: 0, clientState: { activity: data } } });

    expect((await sync(phone)).status).toBe(200);
    // Máy còn dữ liệu cũ gửi lên sau cũng không làm mất sao và kỷ lục
    await sync(laptop);
    await sync({ robot: { 'r-01': 1, 'r-04': 50 }, games: 'hỏng' });
    const { data } = await sync(undefined);
    expect(data.progress.clientState.activity).toEqual({ ...mergeActivity(phone, laptop), robot: { 'r-01': 3, 'r-02': 1, 'r-03': 2, 'r-04': 3 } });
  });
});
