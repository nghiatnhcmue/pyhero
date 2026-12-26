import { describe, expect, it } from 'vitest';
import { hasPython } from '../scripts/python.ts';
import { checkStepViews } from '../scripts/stepChecks.ts';
import { recordTraces } from '../scripts/traces.ts';
import { loadSystemBankForUnit } from '../src/data/bank/loader.ts';
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { compareOutput, returnNote } from '../src/lib/engine/outputDiff.ts';
import {
  arrangedProgram,
  filledProgram,
  programsToWatch,
  repairedProgram,
  testProgram,
} from '../src/lib/engine/programs.ts';
import { expandTrace, screenParts } from '../src/lib/trace.ts';
import { stepStory, withValues } from '../src/lib/traceStory.ts';
import type {
  Exercise,
  FillBlankChoiceExercise,
  FixBugExercise,
  ParsonsOrderExercise,
} from '../src/types/curriculum.ts';

const base = { id: 'x', conceptTag: 'c', prompt: 'Đề', explanationVi: '' };

describe('So kết quả in ra với đáp án', () => {
  it('giống nhau thì không báo gì, kể cả khi thừa dấu cách cuối dòng và dòng trống cuối', () => {
    expect(compareOutput('1\n2', '1  \n2\n\n')).toBeNull();
    expect(compareOutput('', '\n')).toBeNull();
  });

  it.each([
    ['5', '', 1, 'chưa in ra gì'],
    ['1 2 3', '1  2 3', 1, 'khác dấu cách'],
    ['1 2 3', '1\n2\n3', 1, 'xuống dòng nhiều quá'],
    ['1\n2', '1 2', 1, 'thiếu chỗ xuống dòng'],
    ['YES', 'Yes', 1, 'chữ hoa'],
    ['Tổng là 5', 'Tong la 5', 1, 'dấu tiếng Việt'],
    ['Lan 7', 'Lan: 7', 1, 'dấu câu'],
    ['5', 'Kết quả: 5', 1, 'in thêm phần khác'],
    ['5', '5.0', 1, 'số thực'],
    ['2.0', '2', 1, 'cần số thực'],
    ['3', '-3', 1, 'ngược dấu'],
    ['10', '9', 1, 'lệch 1 đơn vị'],
    ['3.14', '3.1416', 1, 'làm tròn'],
    ['1\n2\n3', '3\n2\n1', 1, 'sai thứ tự'],
    ['1\n2\n3', '1\n2', 3, 'In thiếu: 2 dòng đầu đã đúng, còn 1 dòng'],
    ['1\n2', '1\n2\n3', 3, 'In thừa: 2 dòng đầu đã đúng'],
    ['a\nb', 'a\nx', 2, 'Dòng 2 chưa đúng'],
    ['12', '50', 1, 'tính chưa đúng'],
  ])('đáp án %j, in ra %j', (want, got, line, note) => {
    const diff = compareOutput(want, got);
    expect(diff?.line).toBe(line);
    expect(diff?.note).toContain(note);
  });

  it('số cần in chỉ là một khúc của số khác thì không nói là in thừa', () => {
    expect(compareOutput('5', '15')?.note).not.toContain('in thêm');
    expect(compareOutput('5', '5.7')?.note).not.toContain('in thêm');
    expect(compareOutput('an', 'ngan')?.note).not.toContain('in thêm');
  });

  it('giá trị hàm trả về: chỉ ra quên return hoặc sai kiểu', () => {
    expect(returnNote('5', 'None')).toContain('quên return');
    expect(returnNote('5', "'5'")).toBe('Đề cần số nguyên, hàm đang trả về chuỗi.');
    expect(returnNote('[1, 2]', '(1, 2)')).toBe('Đề cần danh sách, hàm đang trả về tuple.');
    expect(returnNote("{'a': 1}", "{'a', 'b'}")).toBe('Đề cần từ điển, hàm đang trả về tập hợp.');
    expect(returnNote("{'a:b'}", '{}')).toBe('Đề cần tập hợp, hàm đang trả về từ điển.');
    expect(returnNote('True', '1')).toBe('Đề cần True hoặc False, hàm đang trả về số nguyên.');
    expect(returnNote('5', '6')).toContain('lệch 1 đơn vị');
    expect(returnNote('[1]', '[2]')).toBe('Giá trị trả về chưa đúng.');
  });
});

describe('Đoạn code được chạy từng dòng', () => {
  const fill: FillBlankChoiceExercise = {
    ...base,
    type: 'fill_blank_choice',
    codeTemplate: 'if x {{0}} 3:\n    print({{1}})',
    blanksCount: 2,
    options: ['>', '<', 'x', '3'],
    correctAnswer: ['>', 'x'],
    verify: { before: 'x = 5', after: 'print("xong")', stdin: '1\n' },
  };
  const parsons: ParsonsOrderExercise = {
    ...base,
    type: 'parsons_order',
    enableIndent: true,
    linesPool: [
      { id: 'b', text: 'print(i)' },
      { id: 'a', text: 'for i in range(2):' },
    ],
    solution: [
      { id: 'a', indent: 0 },
      { id: 'b', indent: 1 },
    ],
  } as ParsonsOrderExercise;
  const bug: FixBugExercise = {
    ...base,
    type: 'fix_bug',
    buggyLines: ['a = 3', 'print(A)'],
    buggyLineNumber: 2,
    errorMessage: 'NameError',
    fixOptions: ['print(a)', 'print("a")'],
    correctFixIndex: 0,
  } as unknown as FixBugExercise;

  it('ghép phương án vào chỗ trống, kèm phần code và dữ liệu cho trước', () => {
    expect(filledProgram(fill, ['<', '3'])).toEqual({
      code: 'x = 5\nif x < 3:\n    print(3)\nprint("xong")',
      stdin: '1\n',
    });
    expect(arrangedProgram(parsons, parsons.solution).code).toBe('for i in range(2):\n    print(i)');
    expect(repairedProgram(bug, 1).code).toBe('a = 3\nprint("a")');
    expect(repairedProgram({ ...bug, fixedPrograms: ['x', 'y'] } as FixBugExercise, 1).code).toBe('y');
  });

  it('trả lời sai thì xem được cả cách của mình lẫn đáp án, trả lời đúng thì chỉ có đáp án', () => {
    const labels = (ex: Exercise, answer: Parameters<typeof programsToWatch>[1], right: boolean) =>
      programsToWatch(ex, answer, right).map((p) => p.label);
    expect(labels(fill, { type: 'fill_blank_choice', selected: ['<', 'x'] }, false)).toEqual(['Cách của bạn', 'Đáp án']);
    expect(labels(fill, { type: 'fill_blank_choice', selected: ['>', 'x'] }, true)).toEqual(['Đáp án']);
    expect(labels(bug, { type: 'fix_bug', selectedFixIndex: 1 }, false)).toEqual(['Trước khi sửa', 'Cách của bạn', 'Đáp án']);
    expect(labels(bug, { type: 'fix_bug', selectedFixIndex: null }, false)).toEqual(['Trước khi sửa', 'Đáp án']);
    const token = { ...base, type: 'token_build', tokenBank: ['a'], answerTokens: ['a'] } as unknown as Exercise;
    expect(labels(token, { type: 'token_build', tokens: [] }, false)).toEqual([]);
  });

  it('bài viết hàm: thêm lời gọi hàm của test vào cuối', () => {
    expect(testProgram({}, 'def f(x):\n    return x\n', { callExpr: 'f(2)', expectedReturnRepr: '2' }).code).toBe(
      'def f(x):\n    return x\n\nprint(f(2))',
    );
    // Hàm tự in kết quả thì không bọc thêm print
    expect(testProgram({}, 'def f(x):\n    print(x)', { callExpr: 'f(2)', expectedStdout: '2' }).code).toMatch(/\n\nf\(2\)$/);
    expect(testProgram({ ioFile: 'BAI1' }, 'x', { stdin: '5', given: { x: '1' } })).toEqual({
      code: 'x',
      stdin: '5',
      ioFile: 'BAI1',
      given: { x: '1' },
    });
  });
});

describe.skipIf(!hasPython())('Lời kể từng bước', () => {
  const tell = async (code: string, stdin?: string, ioFile?: string) => {
    const { x } = await recordTraces([{ id: 'x', code, stdin, ioFile }]);
    const states = expandTrace(x);
    return states.map((s, i) => `${s.line}. ${stepStory(code, states, i)}`);
  };

  it('kể phép tính, điều kiện, vòng lặp bằng giá trị đang có', async () => {
    expect(await tell('a = [4, 9]\ntong = 0\nfor i in range(len(a)):\n    if a[i] > 5:\n        tong += a[i]\nprint(tong)')).toEqual([
      '1. Tạo biến a = [4, 9].',
      '2. Tạo biến tong = 0.',
      '3. Lần lặp mới với i = 0.',
      '4. Kiểm tra a[i] > 5, tức là 4 > 5: sai, nên bỏ qua phần bên trong.',
      '3. Lần lặp mới với i = 1.',
      '4. Kiểm tra a[i] > 5, tức là 9 > 5: đúng, nên làm phần bên trong.',
      '5. Tính 0 + 9 rồi gán tong = 9.',
      '3. Không còn giá trị nào để lặp, ra khỏi vòng lặp.',
      '6. In ra 9.',
    ]);
  });

  it('kể lời gọi hàm, giá trị trả về và lỗi', async () => {
    const told = await tell('def gap_doi(x):\n    return x * 2\nk = gap_doi(4)\nprint(k / 0)');
    expect(told).toContain('1. Ghi nhớ hàm gap_doi. Phần bên trong chỉ chạy khi hàm được gọi.');
    expect(told).toContain('3. Gọi hàm gap_doi với x = 4.');
    expect(told).toContain('2. Hàm gap_doi trả về 8.');
    expect(told.at(-1)).toBe('4. Dòng này gây lỗi ZeroDivisionError. Chương trình dừng tại đây.');
  });

  it('kể việc đọc dữ liệu vào', async () => {
    expect(await tell('n = int(input())\nprint(n)', '12')).toEqual(['1. Đọc dữ liệu vào; tạo biến n = 12.', '2. In ra 12.']);
    expect(await tell('n = int(input("Nhập n: "))\nprint(int(input()) + n)\ninput()', '3\n4\n')).toEqual([
      '1. Hiện câu nhắc "Nhập n:"; đọc dữ liệu vào; tạo biến n = 3.',
      '2. Đọc dữ liệu vào; in ra 7.',
      expect.stringContaining('EOFError'),
    ]);
  });

  it('kể việc mở, đọc, ghi và đóng tệp', async () => {
    const code =
      'with open("BAI1.INP") as f:\n    a, b = map(int, f.read().split())\nwith open("BAI1.OUT", "w") as f:\n    print(a + b, file=f)\n    f.write("xong\\n")\nprint("ok")';
    expect(await tell(code, '7 3', 'BAI1')).toEqual([
      '1. Mở tệp BAI1.INP để đọc, gọi là f.',
      '2. Đọc dữ liệu vào; tạo biến a = 7; tạo biến b = 3.',
      '1. Đóng tệp BAI1.INP.',
      '3. Mở tệp BAI1.OUT để ghi, gọi là f.',
      '4. Ghi a + b, tức là 7 + 3, vào tệp BAI1.OUT.',
      '5. Ghi "xong\\n" vào tệp BAI1.OUT.',
      '3. Đóng tệp BAI1.OUT.',
      '6. In ra ok.',
    ]);
    expect(await tell('f = open("BAI1.INP")\nf.readline()\nx = f.readline()\nf.close()\nopen("a.txt", "a").write(x)', '1\n2\n', 'BAI1')).toEqual([
      '1. Mở tệp BAI1.INP để đọc, gọi là f.',
      '2. Đọc một dòng của tệp BAI1.INP rồi bỏ qua.',
      "3. Đọc dữ liệu vào; tạo biến x = '2\\n'.",
      '4. Đóng tệp BAI1.INP.',
      "5. Mở tệp a.txt để ghi thêm; ghi x, tức là '2\\n', vào tệp.",
    ]);
  });

  it('nhập xuất đã chuyển sang tệp thì không kể là gõ vào hay in ra màn hình', async () => {
    const code = 'import sys\nsys.stdin = open("BAI1.INP")\nsys.stdout = open("BAI1.OUT", "w")\nn = int(input())\nprint(n * 2)';
    const { x } = await recordTraces([{ id: 'x', code, stdin: '21', ioFile: 'BAI1' }]);
    expect(x).toMatchObject({ out: '', file: '42\n' });
    expect(x.typed).toBeUndefined();
    expect((await tell(code, '21', 'BAI1')).slice(3)).toEqual([
      '4. Đọc dữ liệu vào; tạo biến n = 21.',
      '5. Ghi vào tệp BAI1.OUT, không hiện trên màn hình.',
    ]);
  });

  it('return nằm trong khối with vẫn kể được giá trị trả về', async () => {
    const told = await tell('def doc():\n    with open("BAI1.INP") as f:\n        return int(f.read())\nprint(doc())', '5', 'BAI1');
    expect(told.slice(-3)).toEqual([
      '3. Tính xong giá trị trả về.',
      '2. Đóng tệp BAI1.INP; hàm doc trả về 5.',
      '4. In ra 5.',
    ]);
  });

  it('tách được phần gõ vào và phần in ra, kể cả khi có emoji', async () => {
    const { t } = await recordTraces([{ id: 't', code: 'print("🎉🎉", input("Tên? "))\nprint("🎉 xong")', stdin: 'An 🙂\n' }]);
    const [first, last] = expandTrace(t);
    expect(screenParts(first)).toEqual([
      { text: 'Tên? ', typed: false },
      { text: 'An 🙂\n', typed: true },
      { text: '🎉🎉 An 🙂\n', typed: false },
    ]);
    expect(screenParts(last, first.stdout.length)).toEqual([{ text: '🎉 xong\n', typed: false }]);
  });

  it('mọi câu có code đều xem chạy từng dòng được, in ra đúng đáp án và bước nào cũng có lời kể', async () => {
    const banks = await Promise.all(CURRICULUM_UNITS.map((u) => loadSystemBankForUnit(u.id)));
    const exercises = [
      ...CURRICULUM_UNITS.flatMap((u) => u.nodes.flatMap((n) => n.exercises)),
      ...banks.flat().map((item) => item.exercise),
    ];
    expect(await checkStepViews(exercises)).toEqual([]);
  }, 120_000);

  it('chỉ thay tên bằng giá trị ngắn, giữ nguyên chỗ không chắc', () => {
    const frames = [{ name: '', vars: new Map<string, never>(Object.entries({ i: '2', s: "'abc'", a: { list: ['5', '6', '7'] } }) as never) }];
    expect(withValues('a[i] % 2 == 0', frames)).toBe('7 % 2 == 0');
    expect(withValues('a[i - 1] < len(a)', frames)).toBe('6 < 3');
    expect(withValues('s[0] == "a"', frames)).toBe("'a' == \"a\"");
    expect(withValues('a[9] > i', frames)).toBe('a[9] > 2');
    expect(withValues('khong_co + i', frames)).toBe('khong_co + 2');
    // i ở đây là tên riêng của biểu thức, không phải biến i đang bằng 2
    expect(withValues('all(a[i] > 0 for i in range(3))', frames)).toBe('all(a[i] > 0 for i in range(3))');
    expect(withValues('max(a, key=lambda i: -i) > i', frames)).toBe('max(a, key=lambda i: -i) > i');
  });
});
