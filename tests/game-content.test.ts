import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  findCardProblems,
  findRobotProblems,
  findTraceTableProblems,
  findVideoProblems,
  findWordingProblems,
} from '../scripts/gameChecks.ts';
import { hasPython } from '../scripts/python.ts';
import { buildAllTraces } from '../scripts/traces.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { BOSSES } from '../src/data/games/bosses.ts';
import tableTraces from '../src/data/practice/tableTraces.json';
import videoTraces from '../src/data/videos/traces.json';
import type { Trace } from '../src/lib/trace.ts';

const asTraces = (json: unknown) => json as Record<string, Trace>;

describe('Nội dung trò chơi, cách luyện tập và video', () => {
  it('mỗi Unit có một con trùm riêng', () => {
    expect(BOSSES.map((b) => b.unitId)).toEqual([...UNIT_IDS]);
    expect(new Set(BOSSES.map((b) => b.name)).size).toBe(BOSSES.length);
  });

  it('không có lời lẽ xếp loại người học', () => {
    expect(findWordingProblems()).toEqual([]);
  });

  it('mọi bảng theo dõi biến đều điền được', () => {
    expect(findTraceTableProblems(asTraces(tableTraces))).toEqual([]);
  });
});

describe.skipIf(!hasPython())('Nội dung mới chạy bằng Python thật', { timeout: 60_000 }, () => {
  it('Robot Bibi: lời giải mẫu qua màn ở mọi sân, chưa viết gì thì không qua', async () => {
    expect(await findRobotProblems()).toEqual([]);
  });

  it('thẻ ghi nhớ: mặt sau đúng bằng giá trị Python tính ra', async () => {
    expect(await findCardProblems()).toEqual([]);
  });

  it('video: gõ hết và chạy hết code, câu hỏi có đáp án đúng', async () => {
    expect(await findVideoProblems(asTraces(videoTraces))).toEqual([]);
  });

  it('vết chạy đã lưu khớp với code hiện tại (lệch thì chạy npm run build-traces)', async () => {
    for (const { file, content } of await buildAllTraces()) {
      expect(JSON.parse(fs.readFileSync(file, 'utf8')), file).toEqual(JSON.parse(content));
    }
  });
});
