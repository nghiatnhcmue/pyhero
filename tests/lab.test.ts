import { describe, expect, it } from 'vitest';
import { callPython, RUNTIME } from '../scripts/python.ts';
import { findLabProblems } from '../scripts/labChecks.ts';
import { greedyCoins, LAB_ALGORITHMS } from '../src/data/lab/algorithms.ts';
import { LAB_RACES } from '../src/data/lab/races.ts';
import type { LabData } from '../src/data/lab/types.ts';
import { VIDEO_LESSONS } from '../src/data/videos/index.ts';
import { emptyActivity, finishLab, LAB_XP, mergeActivity, sanitizeActivity } from '../src/lib/engine/activity.ts';
import { niceTicks, spreadLabels } from '../src/lib/lab/chart.ts';
import { countLine, counterLines, readData } from '../src/lib/lab/input.ts';
import { expandTrace, type Trace } from '../src/lib/trace.ts';

const algorithm = (id: string) => LAB_ALGORITHMS.find((a) => a.id === id)!;
const read = (id: string, texts: Record<string, string>) => readData(algorithm(id), texts);

/** Một lời giải cho thử thách của từng thuật toán */
const SOLUTIONS: Record<string, LabData> = {
  max: { a: [1, 2, 3, 4, 5, 6] },
  palindrome: { s: 'abcdxba' },
  linear: { a: [1, 2, 3, 4, 5, 6, 7, 8], x: 50 },
  binary: { a: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], x: 16 },
  'two-pointers': { a: [1, 2, 3, 4, 5, 6, 7, 8], x: 198 },
  'prefix-sum': { a: [3, 1, 4, 1, 5], l: 0, r: 4 },
  bubble: { a: [9, 7, 5, 3, 1] },
  selection: { a: [1, 2, 3, 4, 5, 6] },
  insertion: { a: [1, 2, 3, 4, 5, 6] },
  merge: { a: [1, 2, 3, 4, 5, 6, 7, 8] },
  'to-binary': { n: 63 },
  euclid: { a: 89, b: 55 },
  sieve: { n: 25 },
  fib: { n: 6 },
  hanoi: { n: 4 },
  brackets: { s: '([)]' },
  bfs: { canh: 'AB BC CD DE' },
  coins: { xu: [1, 3, 4], x: 6 },
};

describe('Phòng thí nghiệm', () => {
  it('thuật toán nào cũng ra kết quả đúng, đếm đúng dòng và xem hết được từng bước', async () => {
    expect(await findLabProblems()).toEqual([]);
  }, 120_000);

  it('thử thách nào cũng có lời giải nhập được vào ô', async () => {
    expect(Object.keys(SOLUTIONS).sort()).toEqual(LAB_ALGORITHMS.map((a) => a.id).sort());
    const programs = LAB_ALGORITHMS.map((a) => ({ code: a.code(SOLUTIONS[a.id]) }));
    const traces = await callPython<Trace[]>('trace_runner.py', { runtime: RUNTIME, programs });
    LAB_ALGORITHMS.forEach((a, i) => {
      const states = expandTrace(traces[i]);
      const counts = counterLines(a, programs[i].code).map((c) => countLine(states, c.line));
      expect(a.challenge.done(SOLUTIONS[a.id], counts, traces[i].out), `${a.id}: ${counts}`).toBe(true);
    });
  }, 60_000);

  it('đọc được dữ liệu gõ có dấu phẩy, thừa dấu cách; gõ sai thì nói rõ sai ở đâu', () => {
    expect(read('bubble', { a: ' 5, 4 ,3  2;1 ' })).toEqual({ data: { a: [5, 4, 3, 2, 1] } });
    expect(read('bubble', { a: '5' })).toHaveProperty('error', expect.stringContaining('Dãy số'));
    expect(read('bubble', { a: '5 a' })).toHaveProperty('error');
    expect(read('bubble', { a: '' })).toHaveProperty('error');
    expect(read('bubble', { a: '1.5 2' })).toHaveProperty('error');
    expect(read('hanoi', { n: '99' })).toHaveProperty('error');
    expect(read('prefix-sum', { a: '1 2 3', l: '2', r: '1' })).toHaveProperty('error');
    expect(read('prefix-sum', { a: '1 2 3', l: '0', r: '3' })).toHaveProperty('error');
  });

  it('dữ liệu gõ vào không bao giờ thành code chạy được', () => {
    for (const a of LAB_ALGORITHMS) {
      for (const field of a.fields) {
        const texts = Object.fromEntries(a.fields.map((f) => [f.key, '1 2 3']));
        const tried = readData(a, { ...texts, [field.key]: '__import__("os")\nprint(1)' });
        expect(tried, `${a.id}.${field.key}`).toHaveProperty('error');
      }
    }
  });

  it('tham lam lấy đồng to nhất trước, có khi không đổi được', () => {
    expect([greedyCoins([1, 3, 4], 6), greedyCoins([1, 2, 5], 9), greedyCoins([3, 4], 6)]).toEqual([3, 3, Infinity]);
  });

  it('video gắn với thuật toán và cách chơi So tài đều có thật', () => {
    const videos = new Set(VIDEO_LESSONS.map((v) => v.id));
    for (const a of LAB_ALGORITHMS) if (a.video) expect(videos, a.id).toContain(a.video);
    expect(new Set(LAB_RACES.map((r) => r.id)).size).toBe(LAB_RACES.length);
  });

  it('giải thử thách chỉ được cộng XP lần đầu, hai máy gộp lại giữ ngày sớm hơn', () => {
    const first = finishLab(emptyActivity(), 'bubble', '2026-12-20');
    expect(first.xp).toBe(LAB_XP);
    expect(finishLab(first.activity, 'bubble', '2026-12-21').xp).toBe(0);
    const other = finishLab(emptyActivity(), 'bubble', '2026-12-18').activity;
    expect(mergeActivity(first.activity, other).labs).toEqual({ bubble: '2026-12-18' });
    expect(sanitizeActivity({ labs: { bubble: 'hôm qua', max: '2026-12-20' } }).labs).toEqual({ max: '2026-12-20' });
  });
});

describe('Biểu đồ So tài', () => {
  it('vạch chia tròn số, phủ gần hết trục', () => {
    expect(niceTicks(200, 6)).toEqual([0, 50, 100, 150, 200]);
    expect(niceTicks(19900, 4)).toEqual([0, 5000, 10000, 15000]);
    expect(niceTicks(3, 4)).toEqual([0, 1, 2, 3]);
    for (const max of [1, 7, 39, 199, 995, 21891]) {
      const ticks = niceTicks(max, 4);
      expect(ticks.length, String(max)).toBeGreaterThanOrEqual(2);
      expect(ticks.length, String(max)).toBeLessThanOrEqual(6);
      expect(ticks[ticks.length - 1]).toBeLessThanOrEqual(max);
    }
  });

  it('nhãn cuối đường không chồng nhau và không tụt khỏi biểu đồ', () => {
    for (const ys of [[14, 236, 238], [240, 239, 240], [100, 100, 100], [14, 130, 220]]) {
      const out = spreadLabels(ys, 17, 240);
      const sorted = [...out].sort((a, b) => a - b);
      for (let i = 1; i < sorted.length; i += 1) expect(sorted[i] - sorted[i - 1]).toBeGreaterThanOrEqual(17);
      expect(Math.max(...out)).toBeLessThanOrEqual(240);
    }
    expect(spreadLabels([14, 130, 220], 17, 240)).toEqual([14, 130, 220]);
  });
});
