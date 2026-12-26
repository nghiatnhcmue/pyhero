/** Phần xếp code: cắt lời giải mẫu thành mảnh, xếp lại thì chạy đúng */
import { describe, expect, it } from 'vitest';
import { checkPuzzles } from '../scripts/puzzleChecks.ts';
import { hasPython } from '../scripts/python.ts';
import { projectExercises } from '../scripts/testCoverage.ts';
import { loadSystemBankForUnit } from '../src/data/bank/loader.ts';
import { loadAllContestItems } from '../src/data/contest/index.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { cutCode, joinPieces, matchingStart, MAX_PIECES, puzzleOf, shuffledPieces } from '../src/lib/practice/puzzle.ts';
import type { CodeBossExercise, Exercise } from '../src/types/curriculum.ts';

const isCode = (ex: Exercise): ex is CodeBossExercise => ex.type === 'code_boss';

describe('Cắt lời giải thành mảnh', () => {
  it('mỗi câu lệnh một mảnh, giữ thụt lề, bỏ dòng trống', () => {
    expect(cutCode('n = int(input())\n\nfor i in range(n):\n    print(i)\n')).toEqual([
      'n = int(input())',
      'for i in range(n):',
      '    print(i)',
    ]);
  });

  it('lời chú thích đi cùng dòng ngay dưới, câu lệnh nhiều dòng không bị cắt rời', () => {
    expect(cutCode('# Bảng giá\n# theo món\ngia = {\n    "bút": 3,\n\n    "vở": 8,\n}\ntong = 1 + \\\n    2\nprint(gia)')).toEqual([
      '# Bảng giá\n# theo món\ngia = {\n    "bút": 3,\n\n    "vở": 8,\n}',
      'tong = 1 + \\\n    2',
      'print(gia)',
    ]);
  });

  it('chuỗi nhiều dòng giữ nguyên cả dòng trống, dấu ngoặc trong chuỗi và chú thích không tính', () => {
    const code = `s = """Dòng 1 (\n\n  # dòng 3 """\nt = ":("  # mặt buồn (\nu = 'it\\'s ['\nprint(s, t, u)`;
    expect(cutCode(code)).toEqual(['s = """Dòng 1 (\n\n  # dòng 3 """', 't = ":("  # mặt buồn (', "u = 'it\\'s ['", 'print(s, t, u)']);
  });

  it('dài quá thì gộp lại cho vừa số mảnh, ghép vào vẫn đủ từng dòng', () => {
    const code = Array.from({ length: 40 }, (_, i) => `${i % 5 === 0 ? '' : '    '}${i % 5 === 0 ? `if a${i}:` : `b${i} = ${i}`}`).join('\n');
    const pieces = cutCode(code);
    expect(pieces).toHaveLength(MAX_PIECES);
    expect(joinPieces(pieces)).toBe(code);
    expect(Math.max(...pieces.map((p) => p.split('\n').length))).toBeLessThanOrEqual(6);
  });

  it('lời giải quá ngắn thì không xếp', () => {
    expect(puzzleOf('print("Xin chào")')).toBeNull();
    expect(puzzleOf('a = 1\nprint(a)')).toBeNull();
    expect(puzzleOf('')).toBeNull();
  });
});

describe('Xếp các mảnh', () => {
  it('không bao giờ đưa ra đúng thứ tự sẵn, kể cả khi có mảnh giống nhau', () => {
    const pieces = ['a = 1', 'print(a)', 'a = 1', 'print(a)'];
    for (let i = 0; i < 200; i++) {
      const order = shuffledPieces(pieces);
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
      expect(order.map((k) => pieces[k])).not.toEqual(pieces);
    }
  });

  it('đếm số mảnh đầu đã khớp lời giải', () => {
    const pieces = ['a', 'b', 'c'];
    expect(matchingStart(['a', 'c', 'b'], pieces)).toBe(1);
    expect(matchingStart(['b', 'a', 'c'], pieces)).toBe(0);
    expect(matchingStart(pieces, pieces)).toBe(3);
  });
});

describe.skipIf(!hasPython())('Lời giải mẫu của mọi bài', () => {
  // Chạy hết test của mọi bài thì lâu, còn lời giải đủ mọi test đã được kiểm ở phần khác: ở đây chỉ cần chắc ghép lại vẫn chạy đúng
  it('cắt ra rồi ghép lại vẫn đạt bộ test, phần lớn các bài đều xếp được', { timeout: 60_000 }, async () => {
    const lessons = CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises)).filter(isCode);
    const banks = await Promise.all(CURRICULUM_UNITS.map((u) => loadSystemBankForUnit(u.id)));
    const contest = [...(await loadAllContestItems()).values()];
    const bank = banks.flat().map((i) => i.exercise).filter(isCode);
    const all = new Map([...lessons, ...bank, ...contest, ...projectExercises()].map((ex) => [ex.id, ex]));
    const { problems, puzzles } = await checkPuzzles([...all.values()], 2);
    expect(problems).toEqual([]);
    expect(puzzles / all.size).toBeGreaterThan(0.95);
  });
});
