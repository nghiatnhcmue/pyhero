import { describe, expect, it } from 'vitest';
import { runPythonBatch } from '../scripts/curriculumChecks.ts';
import { hasPython } from '../scripts/python.ts';
import { COMMON_ERRORS } from '../src/data/reference/errors.ts';
import { translateTracebackVi } from '../src/lib/pyodide/translateTracebackVi.ts';
import { MISTAKES } from './error-cases.ts';

const adviceFor = (raw: string) => translateTracebackVi(raw).suggestionVi;

describe.skipIf(!hasPython())('Lời khuyên khi code bị lỗi', () => {
  it.each(Object.entries(MISTAKES))('chỉ đúng chỗ hay nhầm: %s', async (_, mistakes) => {
    const results = await runPythonBatch(mistakes.map(([code, , stdin]) => ({ code, stdin: stdin ?? '' })));
    const wrong = results.flatMap((r, i) => {
      const [code, advice] = mistakes[i];
      const said = r.ok ? 'chạy không lỗi' : adviceFor(r.errorRaw);
      return said.includes(advice) ? [] : [{ code, advice, said, raw: r.errorRaw.split('\n').at(-1) }];
    });
    expect(wrong).toEqual([]);
  });

  it('lỗi nào trong Sổ tay cũng có lời khuyên riêng, không phải câu chung chung', async () => {
    const results = await runPythonBatch(COMMON_ERRORS.map((e) => ({ code: e.bad, stdin: e.stdin ?? '' })));
    const vague = results.flatMap((r, i) => {
      const said = r.errorRaw ? adviceFor(r.errorRaw) : '';
      return /^(Xem kỹ dòng này|Xem kiểu của biến bằng|In biến ra bằng|Đọc dòng cuối)/.test(said) ? [`${COMMON_ERRORS[i].id}: ${r.errorRaw}`] : [];
    });
    expect(vague).toEqual([]);
  });
});

describe('Lời khuyên với thông báo của Python 3.12 trong trình duyệt', () => {
  it.each([
    ["TypeError: unhashable type: 'list'", 'tuple(a)'],
    ['ValueError: max() iterable argument is empty', 'default=0'],
    ['ValueError: math domain error', '>= 0'],
    ["TypeError: argument of type 'int' is not iterable", '1 <= x <= 10'],
    ["NameError: name 'math' is not defined. Did you forget to import 'math'?", 'import math'],
    ["ModuleNotFoundError: No module named 'maths'", 'import math'],
    [
      "ModuleNotFoundError: The module 'numpy' is included in the Pyodide distribution, but it is not installed.\nYou can install it by calling:\n  await micropip.install(\"numpy\")",
      'math, random, collections',
    ],
    ["SyntaxError: f-string: valid expression required before '}'", 'f-string'],
    ["TypeError: 'in <string>' requires string as left operand, not int", 'str(x) in s'],
    ["TypeError: write() argument must be str, not int", 'f.write(str(x))'],
    ["TypeError: replace() argument 1 must be str, not int", 'str(...)'],
    ['OverflowError: math range error', '//'],
  ])('%s', (raw, advice) => {
    expect(adviceFor(raw)).toContain(advice);
  });

  it('chữ nằm trong nháy không bị coi là lệnh viết sai', () => {
    const raw = 'File "main.py", line 1\n    x = "a && b!" 5\n        ^\nSyntaxError: invalid syntax';
    expect(adviceFor(raw)).not.toMatch(/and thay cho|not thay cho/);
  });

  it('nhận dòng code đưa riêng khi thông báo không trích sẵn', () => {
    expect(translateTracebackVi('SyntaxError: invalid syntax', 2, '    i++').suggestionVi).toContain('i += 1');
    expect(translateTracebackVi('SyntaxError: invalid syntax', 2).lineNumber).toBe(2);
  });

  it('lời giải thích nói đúng kiểu dữ liệu đang dùng', () => {
    const explained = (raw: string, code = '') => translateTracebackVi(raw, 1, code).explanationVi;
    expect(explained("TypeError: 'tuple' object does not support item assignment")).toContain('Bộ giá trị (tuple)');
    expect(explained('IndexError: tuple index out of range')).toContain('bộ giá trị (tuple)');
    expect(explained("KeyError: 'b'", 'print(d["b"])')).toContain('Từ điển');
    expect(explained('KeyError: 2', 's.remove(2)')).toContain('Tập hợp');
  });
});
