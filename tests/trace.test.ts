import { describe, expect, it } from 'vitest';
import type { VideoLesson } from '../src/data/videos/types.ts';
import { expandTrace, finishesLine, valueText, type Trace } from '../src/lib/trace.ts';
import { buildTimeline, clockText, frameAt, runTarget } from '../src/lib/video/timeline.ts';
import { spokenText } from '../src/lib/voice.ts';

/**
 * def gap(n):          1
 *     k = n * 2        2
 *     return k         3
 * a = gap(4)           4
 * print(a)             5
 */
const CODE = 'def gap(n):\n    k = n * 2\n    return k\na = gap(4)\nprint(a)';
const TRACE: Trace = {
  steps: [
    { l: 1 },
    { l: 4, d: 1, n: 'gap', s: [[1, 'n', '4']] },
    { l: 2, s: [[1, 'k', '8']] },
    { l: 3, r: '8' },
    { l: 4, d: 1, s: [[0, 'a', '8']] },
    { l: 5, o: 2 },
  ],
  out: '8\n',
};
const states = expandTrace(TRACE);

describe('Vết chạy chương trình', () => {
  it('dựng lại đủ khung hàm, biến và phần đã in ở từng bước', () => {
    expect(states.map((s) => s.frames.map((f) => f.name))).toEqual([[''], ['', 'gap'], ['', 'gap'], ['', 'gap'], [''], ['']]);
    expect(Object.fromEntries(states[2].frames[1].vars)).toEqual({ n: '4', k: '8' });
    expect([...states[2].changed]).toEqual(['1:k']);
    expect(states[3].returned).toBe('8');
    expect(Object.fromEntries(states[4].frames[0].vars)).toEqual({ a: '8' });
    expect(states.map((s) => s.stdout)).toEqual(['', '', '', '', '', '8\n']);
    // Bước sau không sửa lại bước trước
    expect(states[1].frames[1].vars.has('k')).toBe(false);
  });

  it('dòng gọi hàm chỉ xong khi hàm đã trả về', () => {
    expect(states.map((_, i) => finishesLine(states, i))).toEqual([true, false, true, true, true, true]);
  });

  it('viết giá trị giống Python', () => {
    expect(valueText({ list: ['1', { tuple: ['2'] }, { set: [] }] })).toBe('[1, (2,), set()]');
    expect(valueText({ dict: [["'a'", { list: ['1'] }]] })).toBe("{'a': [1]}");
    expect(valueText({ deque: ['1', '2'] })).toBe('deque([1, 2])');
    expect(valueText({ name: 'Diem', object: [['x', '1'], ['y', '2']] })).toBe('Diem(x=1, y=2)');
  });
});

describe('Dòng thời gian của video', () => {
  const lesson: VideoLesson = {
    id: 'v8-9',
    unitId: 'unit-8',
    title: 'Hàm',
    summary: '',
    scenes: [
      { kind: 'intro', say: 'Chào bạn.' },
      {
        kind: 'code',
        title: 'Gấp đôi',
        code: CODE,
        beats: [
          { say: 'Định nghĩa hàm.', type: 3 },
          { say: 'Gọi hàm rồi in.', type: 5, focus: 4 },
          { say: 'Chạy vào hàm.', run: 'call' },
          { say: 'Hàm trả về 8.', run: 'return' },
          { say: 'In ra 8.', run: 'end' },
        ],
      },
      { kind: 'quiz', question: '2 + 2 bằng mấy?', options: ['4', '3', '5', '22'], correct: 0, why: '' },
      { kind: 'recap', points: ['Một', 'Hai'], say: 'Nhớ nhé.' },
    ],
  };
  const timeline = buildTimeline(lesson, { 'v8-9:1': TRACE });

  it('tìm đúng bước theo dòng, theo lần, theo lúc vào hàm và trả về', () => {
    expect(runTarget(states, -1, 4)).toBe(4);
    expect(runTarget(states, -1, 'call')).toBe(1);
    expect(runTarget(states, 1, 'return')).toBe(3);
    expect(runTarget(states, 0, 'end')).toBe(5);
    expect(() => runTarget(states, -1, [2, 2])).toThrow('Không chạy tới được');
  });

  it('các nhịp nối liền nhau, tiếp tục từ chỗ nhịp trước dừng', () => {
    const { beats } = timeline;
    expect(beats).toHaveLength(8);
    beats.slice(1).forEach((b, i) => expect(b.start).toBeCloseTo(beats[i].start + beats[i].length));
    expect(timeline.seconds).toBeCloseTo(beats.at(-1)!.start + beats.at(-1)!.length);
    expect(beats.slice(1, 6).map((b) => b.step)).toEqual([[-1, -1], [-1, -1], [-1, 1], [1, 3], [3, 5]]);
    expect(beats[1].typed).toEqual([0, CODE.indexOf('\na = ')]);
    expect(beats[2].typed[1]).toBe(CODE.length);
    expect(beats[2].focus).toEqual([4, 4]);
  });

  it('tua tới giây nào cũng ra đúng hình của giây đó', () => {
    const run = timeline.beats[5];
    expect(frameAt(timeline, -3)).toMatchObject({ beat: 0, progress: 0 });
    expect(frameAt(timeline, 9999)).toMatchObject({ beat: 7, progress: 1 });
    expect(frameAt(timeline, run.start + 0.01)).toMatchObject({ beat: 5, step: 4, typed: CODE.length });
    expect(frameAt(timeline, run.start + run.length - 0.01).step).toBe(5);
    // Code gõ dần chứ không hiện hết ngay
    const typing = timeline.beats[1];
    const half = frameAt(timeline, typing.start + typing.length * 0.3).typed;
    expect(half).toBeGreaterThan(0);
    expect(half).toBeLessThan(typing.typed[1]);
  });

  it('nhịp vừa gõ vừa chạy thì gõ xong mới chạy', () => {
    const both = buildTimeline(
      { ...lesson, scenes: [{ kind: 'code', title: '', code: CODE, beats: [{ say: '', type: 5, run: 'end' }] }] },
      { 'v8-9:0': TRACE },
    );
    for (let t = 0; t < both.seconds; t += 0.05) {
      const frame = frameAt(both, t);
      if (frame.step >= 0) expect(frame.typed).toBe(CODE.length);
    }
    expect(frameAt(both, both.seconds).step).toBe(5);
  });

  it('thiếu vết chạy thì báo rõ phải làm gì', () => {
    expect(() => buildTimeline(lesson, {})).toThrow('npm run build-traces');
  });

  it('hiện giờ dạng phút:giây', () => {
    expect([0, 9.9, 75, 600].map(clockText)).toEqual(['0:00', '0:09', '1:15', '10:00']);
  });
});

describe('Lời đọc của video', () => {
  it('đọc ký hiệu thành chữ', () => {
    expect(spokenText("Nếu a % 2 == 0 thì print('chẵn')")).toBe('Nếu a chia lấy dư 2 so sánh bằng 0 thì print chẵn');
    expect(spokenText('Gọi co_tuong() khi x >= 5')).toBe('Gọi co tuong khi x lớn hơn hoặc bằng 5');
  });
});
