import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadAllContestItems, ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS } from '../src/data/contest/index.ts';
import { CONTEST_TOPICS, ITEM_TOPICS } from '../src/data/contest/topics.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { itemsUnderExam, newAttempt, saveContestStore } from '../src/lib/contest/examStore.ts';
import { filterProblems, inTopic, problemStatus, TOPIC_PROBLEMS } from '../src/lib/contest/topics.ts';
import type { ItemResultRecord } from '../src/lib/engine/learningState.ts';

const SETS = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS];
const USED_IDS = [...new Set(SETS.flatMap((s) => s.problems.flatMap((p) => p.itemId ?? [])))];
const EVERY = { level: null, status: null, query: '' } as const;

const result = (passed: boolean): ItemResultRecord => ({
  passed,
  firstTry: passed,
  attempts: 1,
  passedTests: passed ? 5 : 2,
  totalTests: 5,
  updatedAt: '2026-12-26T00:00:00.000Z',
});

describe('chủ đề của bài Đội tuyển', () => {
  it('bài nào chấm được cũng có chủ đề, không thừa mã cũ', () => {
    expect(USED_IDS.filter((id) => !ITEM_TOPICS[id])).toEqual([]);
    const used = new Set(USED_IDS);
    expect(Object.keys(ITEM_TOPICS).filter((id) => !used.has(id))).toEqual([]);
  });

  it('chủ đề đều có trong danh sách, mỗi bài từ 1 đến 3 chủ đề khác nhau', () => {
    const known = new Set(CONTEST_TOPICS.map((t) => t.id));
    for (const [id, [, ...topics]] of Object.entries(ITEM_TOPICS)) {
      expect(topics.length, id).toBeGreaterThanOrEqual(1);
      expect(topics.length, id).toBeLessThanOrEqual(3);
      expect(new Set(topics).size, id).toBe(topics.length);
      expect(topics.filter((t) => !known.has(t)), id).toEqual([]);
    }
  });

  it('chủ đề nào cũng đủ bài để luyện và dẫn tới Unit có thật', () => {
    for (const topic of CONTEST_TOPICS) {
      expect(inTopic(topic.id).length, topic.id).toBeGreaterThanOrEqual(20);
      for (const n of topic.units) expect(CURRICULUM_UNITS[n - 1]?.number, topic.id).toBe(n);
    }
  });

  it('độ khó ghi trong tệp trùng với độ khó của bài', async () => {
    const items = await loadAllContestItems();
    const wrong = USED_IDS.filter((id) => items.get(id)?.level !== ITEM_TOPICS[id][0]);
    expect(wrong).toEqual([]);
  }, 60_000);
});

describe('danh sách luyện theo chủ đề', () => {
  it('mỗi bài hiện đúng một lần, dễ trước khó sau', () => {
    expect(TOPIC_PROBLEMS.map((p) => p.id).sort()).toEqual([...USED_IDS].sort());
    const levels = TOPIC_PROBLEMS.map((p) => p.level);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
  });

  it('lọc theo chưa làm, đang dở, đã đạt', () => {
    const [a, b, c] = inTopic('qhd');
    const results = { [a.id]: result(true), [b.id]: result(false) };
    expect([a, b, c].map((p) => problemStatus(p.id, results))).toEqual(['passed', 'trying', 'todo']);
    const pick = (status: 'todo' | 'trying' | 'passed') => filterProblems([a, b, c], { ...EVERY, status }, results);
    expect(pick('passed')).toEqual([a]);
    expect(pick('trying')).toEqual([b]);
    expect(pick('todo')).toEqual([c]);
  });

  it('tìm không cần dấu, theo tên bài lẫn tên đề, gõ các từ theo thứ tự nào cũng được', () => {
    const find = (query: string) => filterProblems(TOPIC_PROBLEMS, { ...EVERY, query }, {}).map((p) => p.name);
    expect(find('lai lon nhat')).toContain('Lãi lớn nhất');
    expect(find('NHẤT lãi')).toContain('Lãi lớn nhất');
    expect(find('nam dinh work')).toEqual(['Work']);
    expect(find('zzz')).toEqual([]);
  });

  it('lọc theo mức chỉ ra bài của mức đó', () => {
    const found = filterProblems(TOPIC_PROBLEMS, { ...EVERY, level: 3 }, {});
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((p) => p.level === 3)).toBe(true);
  });
});

describe('bài đang nằm trong đề thầy cô giao', () => {
  afterEach(() => vi.unstubAllGlobals());

  const running = (setId: string, now: number) => {
    const saved = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => saved.get(k) ?? null,
      setItem: (k: string, v: string) => void saved.set(k, v),
      removeItem: (k: string) => void saved.delete(k),
    });
    const set = { ...ORIGINAL_CONTEST_SETS[0], id: setId };
    const active = { ...newAttempt(set, false, () => '', now), set };
    saveContestStore('hs1', { version: 1, active, history: [] });
    return set;
  };

  it('chưa nộp bài thi thì không mở riêng ra luyện được, bạn khác thì vẫn luyện bình thường', () => {
    const set = running('ca_1', 1000);
    expect([...itemsUnderExam('hs1', 2000)].sort()).toEqual(set.problems.flatMap((p) => p.itemId ?? []).sort());
    expect(itemsUnderExam('hs2', 2000).size).toBe(0);
  });

  it('hết giờ hoặc là đề tự luyện thì không khóa', () => {
    const set = running('ca_1', 1000);
    expect(itemsUnderExam('hs1', 1000 + set.durationMin * 60_000).size).toBe(0);
    running('tl-01', 1000);
    expect(itemsUnderExam('hs1', 2000).size).toBe(0);
  });
});
