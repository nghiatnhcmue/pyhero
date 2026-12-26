import { describe, expect, it } from 'vitest';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { itemPlace } from '../src/data/curriculum/unitIds.ts';
import { addToDay, dayOf, emptyActivity, mergeActivity, noteSkills, sanitizeActivity } from '../src/lib/engine/activity.ts';
import {
  applyAnswers,
  applyItemAttempt,
  applyXpAward,
  buildCloudClientState,
  clearLearningProgress,
  hydrateCloudProgress,
  type AnswerRecord,
} from '../src/lib/engine/learningState.ts';
import {
  MAX_MISTAKES,
  addMistake,
  mergeMistakes,
  sanitizeMistakes,
  sanitizeMistakeStats,
  trimMistakes,
  type MistakeRecord,
} from '../src/lib/engine/mistakes.ts';
import { apiCall, approvedTeacher, createClass, joinClass } from './support.ts';

const TODAY = '2026-12-10';
const at = (day: number, hour = 9) => new Date(2026, 11, day, hour);
const mistake = (exerciseId: string, over: Partial<MistakeRecord> = {}): MistakeRecord => ({
  exerciseId,
  ...itemPlace(exerciseId)!,
  conceptTag: 'c',
  wrongCount: 1,
  consecutiveCorrect: 0,
  lastWrongAt: '2026-12-01T00:00:00.000Z',
  lastCorrectDate: null,
  ...over,
});
const answer = (id: string, right: boolean): AnswerRecord => ({
  exercise: { id, type: 'predict_output', conceptTag: 'c' },
  right,
});
/** 1.840 mã câu trong Kho, đủ để thử giới hạn của sổ */
const bankIds = Array.from({ length: 23 }, (_, u) =>
  Array.from({ length: 80 }, (_, i) => `b${u + 1}-${String(i + 1).padStart(2, '0')}`),
).flat();

describe('Mã câu cho biết Unit và chặng', () => {
  it('khớp với nơi câu thật sự nằm trong lộ trình', () => {
    for (const unit of CURRICULUM_UNITS) {
      for (const node of unit.nodes) {
        for (const ex of node.exercises) expect(itemPlace(ex.id), ex.id).toEqual({ unitId: unit.id, nodeId: node.id });
      }
    }
    expect(itemPlace('b12-45')).toEqual({ unitId: 'unit-12', nodeId: '' });
    for (const id of ['tb_0123456789abcdef', 'b24-01', 'u1-n9-e1', '', 'constructor']) expect(itemPlace(id), id).toBeNull();
  });
});

describe('Sổ lỗi sai', () => {
  it('ghi câu của bài học lẫn Kho bài, sai lại thì phải ôn lại từ đầu', () => {
    let book = addMistake({}, { id: 'b3-07', conceptTag: 'range()' }, 'T1');
    book = { ...book, 'b3-07': { ...book['b3-07'], consecutiveCorrect: 1, lastCorrectDate: TODAY } };
    book = addMistake(book, { id: 'b3-07', conceptTag: 'range()' }, 'T2');
    expect(book['b3-07']).toEqual({
      exerciseId: 'b3-07',
      unitId: 'unit-3',
      nodeId: '',
      conceptTag: 'range()',
      wrongCount: 2,
      consecutiveCorrect: 0,
      lastWrongAt: 'T2',
      lastCorrectDate: null,
    });
    // Câu thầy cô soạn có thể bị xóa nên không ghi
    expect(addMistake(book, { id: 'tb_0123456789abcdef', conceptTag: 'c' }, 'T3')).toBe(book);
  });

  it('đầy thì bỏ câu đã nhớ trước, rồi tới câu sai từ lâu nhất', () => {
    const full = Object.fromEntries(
      bankIds.slice(0, MAX_MISTAKES + 2).map((id, i) => [
        id,
        mistake(id, {
          lastWrongAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
          ...(i === 300 && { consecutiveCorrect: 2 }),
        }),
      ]),
    );
    const kept = trimMistakes(full);
    expect(Object.keys(kept)).toHaveLength(MAX_MISTAKES);
    expect(kept[bankIds[300]]).toBeUndefined();
    expect(kept[bankIds[0]]).toBeUndefined();
    expect(kept[bankIds[1]]).toBeDefined();
    expect(trimMistakes(kept)).toBe(kept);
  });

  it('gộp hai máy: lấy bên sai nhiều hơn, bằng nhau thì lấy bên ôn được nhiều hơn', () => {
    const a = { 'b1-01': mistake('b1-01', { wrongCount: 2 }), 'b1-02': mistake('b1-02', { consecutiveCorrect: 1, lastCorrectDate: TODAY }) };
    const b = { 'b1-01': mistake('b1-01', { consecutiveCorrect: 2 }), 'b1-02': mistake('b1-02'), 'b1-03': mistake('b1-03') };
    const merged = mergeMistakes(a, b);
    expect(merged).toEqual(mergeMistakes(b, a));
    expect(merged['b1-01'].wrongCount).toBe(2);
    expect(merged['b1-02'].consecutiveCorrect).toBe(1);
    expect(Object.keys(merged).sort()).toEqual(['b1-01', 'b1-02', 'b1-03']);
  });

  it('dữ liệu lạ bị bỏ hoặc đưa về giá trị hợp lệ', () => {
    const clean = sanitizeMistakes({
      'b1-01': { wrongCount: 'nhiều', consecutiveCorrect: -4, lastWrongAt: 'hôm qua', lastCorrectDate: '10/12', unitId: '<script>' },
      __proto__: { wrongCount: 1 },
      'bai-la': { wrongCount: 1 },
      'b1-02': null,
    });
    expect(Object.keys(clean)).toEqual(['b1-01']);
    expect(clean['b1-01']).toMatchObject({ unitId: 'unit-1', wrongCount: 1, consecutiveCorrect: 0, lastCorrectDate: null });
    expect(Number.isFinite(Date.parse(clean['b1-01'].lastWrongAt))).toBe(true);
    expect(sanitizeMistakes([1, 2])).toEqual({});
    expect(sanitizeMistakeStats({ 'b1-01': 3, 'bai-la': 9, 'b1-02': -1, 'b1-03': 'x' })).toEqual({ 'b1-01': 3 });
  });

  it('câu đã nhớ và được dọn khỏi sổ thì không quay lại từ số liệu đếm của máy chủ', () => {
    const state = { ...clearLearningProgress(), mistakes: { 'b1-01': mistake('b1-01') } };
    const server = { mistakeStats: { 'b1-01': 1, 'b1-02': 4 }, clientState: buildCloudClientState(state) };
    expect(Object.keys(hydrateCloudProgress(server, undefined, TODAY).mistakes)).toEqual(['b1-01']);
    // Tài khoản cũ chưa từng lưu sổ thì dựng lại từ số liệu đếm
    expect(Object.keys(hydrateCloudProgress({ mistakeStats: { 'b1-02': 4 } }, undefined, TODAY).mistakes)).toEqual(['b1-02']);
  });
});

describe('Ghi nhận câu trả lời', () => {
  it('câu sai vào sổ, câu đúng tính là một lần ôn, cả hai vào lịch học và mức làm đúng', () => {
    let s = applyAnswers(clearLearningProgress(), [answer('b1-01', false), answer('u2-n1-e1', true)], at(10));
    expect(Object.keys(s.mistakes)).toEqual(['b1-01']);
    expect(dayOf(s.activity, TODAY)).toMatchObject({ right: 1, wrong: 1 });
    expect(s.activity.skills).toMatchObject({
      'unit-1': { score: 0, count: 1 },
      'unit-2': { score: 1000, count: 1 },
      'kind:predict_output': { score: 500, count: 2 },
    });
    s = applyAnswers(s, [answer('b1-01', true)], at(11));
    expect(s.mistakes['b1-01']).toMatchObject({ consecutiveCorrect: 1, lastCorrectDate: '2026-12-11' });
  });

  it('gặp lại câu vừa sai ngay trong ván thì chưa tính là đã ôn', () => {
    const s = applyAnswers(clearLearningProgress(), [answer('b1-01', false), answer('b1-01', true)], at(10));
    expect(s.mistakes['b1-01'].consecutiveCorrect).toBe(0);
    expect(dayOf(s.activity, TODAY)).toMatchObject({ right: 1, wrong: 1 });
  });

  it('câu của thầy cô chỉ tính vào lịch học và dạng câu hỏi', () => {
    const s = applyAnswers(clearLearningProgress(), [answer('tb_0123456789abcdef', false)], at(10));
    expect(s.mistakes).toEqual({});
    expect(Object.keys(s.activity.skills)).toEqual(['kind:predict_output']);
  });

  it('bài viết code: chỉ lần nộp đầu và lần đầu đạt mới tính, làm lại bài cũ không cộng thêm', () => {
    const attempt = { itemId: 'b5-10', passed: false, passedTests: 1, totalTests: 5, code: 'x', xp: 10 };
    let s = applyItemAttempt(clearLearningProgress(), attempt, at(10));
    s = applyItemAttempt(s, attempt, at(10));
    expect(s.activity.skills['kind:code_boss']).toMatchObject({ score: 0, count: 1 });
    s = applyItemAttempt(s, { ...attempt, passed: true, passedTests: 5 }, at(10));
    s = applyItemAttempt(s, { ...attempt, passed: true, passedTests: 5 }, at(11));
    expect(s.activity.skills['kind:code_boss']).toMatchObject({ score: 500, count: 2 });
    expect(dayOf(s.activity, TODAY)).toMatchObject({ code: 1, xp: 10 });
    expect(dayOf(s.activity, '2026-12-11').code).toBe(0);
  });
});

describe('Lịch học', () => {
  it('mọi XP nhận được đều ghi vào đúng ngày', () => {
    let s = applyXpAward(clearLearningProgress(), 10, at(10));
    s = applyXpAward(s, 5, at(10, 20));
    s = applyXpAward(s, 7, at(11));
    expect(s.activity.days).toMatchObject({ [TODAY]: { xp: 15 }, '2026-12-11': { xp: 7 } });
    expect(s).toMatchObject({ xp: 22, todayXp: 7 });
  });

  it('chỉ giữ 200 ngày gần nhất và gộp hai máy lấy số lớn hơn', () => {
    let a = emptyActivity();
    for (let i = 0; i < 230; i++) {
      a = addToDay(a, new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), { xp: 1 });
    }
    expect(Object.keys(a.days)).toHaveLength(200);
    expect(a.days['2026-01-30']).toBeUndefined();
    expect(a.days['2026-08-18']).toBeDefined();
    const x = addToDay(emptyActivity(), TODAY, { xp: 20, right: 3 });
    const y = addToDay(emptyActivity(), TODAY, { xp: 5, right: 9, focus: 15 });
    expect(mergeActivity(x, y).days[TODAY]).toEqual({ xp: 20, right: 9, wrong: 0, code: 0, focus: 15 });
  });

  it('mức làm đúng nghiêng về các câu gần đây: đang sai nhiều mà làm đúng 12 câu liền thì vượt 60%', () => {
    let a = emptyActivity();
    for (let i = 0; i < 40; i++) a = noteSkills(a, ['unit-3'], false, TODAY);
    expect(a.skills['unit-3']).toEqual({ score: 0, count: 40, last: TODAY });
    for (let i = 0; i < 12; i++) a = noteSkills(a, ['unit-3'], true, TODAY);
    expect(a.skills['unit-3'].score).toBeGreaterThan(600);
    for (let i = 0; i < 60; i++) a = noteSkills(a, ['unit-3'], true, TODAY);
    expect(a.skills['unit-3'].score).toBeGreaterThan(980);
  });

  it('dữ liệu lạ bị bỏ', () => {
    const clean = sanitizeActivity({
      days: { '2026-12-10': { xp: -5, right: 'x', focus: 99999 }, 'hôm nay': { xp: 1 }, '2026-12-11': 7 },
      skills: { 'unit-1': { score: 5000, count: 0, last: TODAY }, 'unit-2': { score: 1 }, '': { score: 1, count: 1, last: TODAY } },
    });
    expect(clean.days).toEqual({ '2026-12-10': { xp: 0, right: 0, wrong: 0, code: 0, focus: 1440 } });
    expect(clean.skills).toEqual({ 'unit-1': { score: 1000, count: 1, last: TODAY } });
  });

  it('máy chủ lưu và trả lại sổ lỗi sai, lịch học, mức làm đúng của câu trong Kho', async () => {
    const db = createSqliteD1(':memory:');
    const teacher = (await approvedTeacher(db, 'gv_so', 'GV Sổ')).token;
    const { id: classId } = await createClass(db, teacher, 'SOLOI1');
    const { token } = await joinClass(db, 'SOLOI1', 'sohs1');
    const s = applyXpAward(applyAnswers(clearLearningProgress(), [answer('b7-20', false)], at(10)), 12, at(10));
    const sync = await apiCall(db, '/api/student/sync', {
      method: 'POST',
      token,
      body: { xp: 12, clientState: buildCloudClientState(s), mistakeStats: { 'b7-20': 1, '<img>': 3 } },
    });
    expect(sync.status).toBe(200);
    const me = await apiCall(db, '/api/auth/me', { token });
    const back = hydrateCloudProgress(me.data.progress as Parameters<typeof hydrateCloudProgress>[0], undefined, TODAY);
    expect(back.mistakes['b7-20']).toMatchObject({ unitId: 'unit-7', wrongCount: 1 });
    expect(back.activity.days[TODAY]).toMatchObject({ xp: 12, wrong: 1 });
    expect(back.activity.skills['unit-7']).toMatchObject({ count: 1 });
    const board = await apiCall(db, `/api/teacher/classes/${classId}/dashboard`, { token: teacher });
    expect(board.data.commonMistakes).toEqual([{ exerciseId: 'b7-20', count: 1 }]);
  });
});
