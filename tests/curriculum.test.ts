import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import {
  findBankProblems,
  findCrossCheckProblems,
  findPythonProblems,
  findStructureProblems,
  hasPython,
  runPythonBatch,
} from '../scripts/curriculumChecks.ts';
import { findTestGaps, loadCodeItems, loadLinkedItems } from '../scripts/testCoverage.ts';
import { SYSTEM_BANK_BY_UNIT } from '../src/data/bank/index.ts';
import { ITEM_FILES } from '../src/data/contest/items/index.ts';
import { CONCEPT_LABELS } from '../src/data/curriculum/conceptLabels.ts';
import { CURRICULUM_UNITS, getExerciseById } from '../src/data/curriculum/index.ts';
import { BOSS_NODE_IDS, UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { gradeBossCode, type PythonExecResult } from '../src/lib/pyodide/pythonRunner.ts';
import { translateTracebackVi } from '../src/lib/pyodide/translateTracebackVi.ts';
import type { BossTestCase, CodeBossExercise, CurriculumUnit, PredictOutputExercise } from '../src/types/curriculum.ts';

describe('Học liệu', () => {
  it('danh sách Unit và Boss khớp với danh sách máy chủ dùng', () => {
    expect(CURRICULUM_UNITS.map((u) => u.id)).toEqual([...UNIT_IDS]);
    expect(new Set(CURRICULUM_UNITS.map((u) => u.nodes.at(-1)!.id))).toEqual(new Set(BOSS_NODE_IDS));
  });

  it('đúng cấu trúc, không trùng mã, đủ nhãn tiếng Việt', () => {
    expect(findStructureProblems(CURRICULUM_UNITS, CONCEPT_LABELS)).toEqual([]);
  });

  it('kho bài tập đủ 23 Unit × 60 bài, đủ 5 mức và không trùng lặp', () => {
    expect(findBankProblems(SYSTEM_BANK_BY_UNIT, CURRICULUM_UNITS, CONCEPT_LABELS)).toEqual([]);
  });
});

describe.skipIf(!hasPython())('Học liệu chạy bằng Python thật', () => {
  const firstHalfBank = Object.entries(SYSTEM_BANK_BY_UNIT)
    .slice(0, 12)
    .flatMap(([, list]) => list);
  const secondHalfBank = Object.entries(SYSTEM_BANK_BY_UNIT)
    .slice(12)
    .flatMap(([, list]) => list);

  const yieldLoop = () => new Promise<void>((r) => setTimeout(r, 50));

  it('lộ trình 23 Unit: mọi đáp án đúng, mọi phương án nhiễu đều sai', { timeout: 120_000 }, async () => {
    expect(findPythonProblems(CURRICULUM_UNITS).problems).toEqual([]);
    await yieldLoop();
  });

  it('kho bài Unit 1–12: mọi đáp án đúng, mọi phương án nhiễu đều sai', { timeout: 120_000 }, async () => {
    expect(findPythonProblems([], firstHalfBank).problems).toEqual([]);
    await yieldLoop();
  });

  it('kho bài Unit 13–23: mọi đáp án đúng, mọi phương án nhiễu đều sai', { timeout: 120_000 }, async () => {
    expect(findPythonProblems([], secondHalfBank).problems).toEqual([]);
    await yieldLoop();
  });

  it('bài Đội tuyển và bài VNOI: lời giải mẫu đạt mọi test', { timeout: 240_000 }, async () => {
    expect(findPythonProblems([], await loadLinkedItems()).problems).toEqual([]);
    await yieldLoop();
  });

  it('bài code mức 4–5 (Unit 1–12) khớp lời giải độc lập trên dữ liệu ngẫu nhiên', { timeout: 120_000 }, async () => {
    expect(findCrossCheckProblems(firstHalfBank).problems).toEqual([]);
    await yieldLoop();
  });

  it('bài code mức 4–5 (Unit 13–23) khớp lời giải độc lập trên dữ liệu ngẫu nhiên', { timeout: 120_000 }, async () => {
    expect(findCrossCheckProblems(secondHalfBank).problems).toEqual([]);
    await yieldLoop();
  });

  it('bài Đội tuyển và bài VNOI ở mọi mức khớp lời giải độc lập trên dữ liệu ngẫu nhiên', { timeout: 120_000 }, async () => {
    const linked = await loadLinkedItems();
    expect(findCrossCheckProblems(linked, 1)).toEqual({ problems: [], checked: linked.length });
    await yieldLoop();
  });

  it('test lớn của các bộ đề: trình duyệt dựng ra đúng dữ liệu lúc soạn đề', { timeout: 60_000 }, async () => {
    const authored = promisify(execFile)('python', ['tests/contest_inputs.py'], { maxBuffer: 1e8 });
    const digest = (text = '') => createHash('sha256').update(text).digest('hex');
    const items = new Map((await loadLinkedItems()).map((item) => [item.id, item]));
    const ids = Object.entries(ITEM_FILES).flatMap(([set, [letters]]) => [...letters].map((letter) => `dt-${set}-${letter}`));
    const built = ids.map((id) => [id, items.get(id)!.testCases.filter((t) => t.isLarge).map((t) => digest(t.stdin))]);
    expect(Object.fromEntries(built)).toEqual(JSON.parse((await authored).stdout));
  });

  it.each([
    ['Lộ trình và Kho bài', /^(?!dt-)/],
    ['đề ICPC', /^dt-icpc/],
    ['các đề Đội tuyển khác', /^dt-(?!icpc)/],
  ])('bộ test của mọi bài viết code đã bao hết điều kiện của đề: %s', { timeout: 240_000 }, async (_, group) => {
    const items = (await loadCodeItems()).filter((item) => group.test(item.id));
    expect(items.length).toBeGreaterThan(0);
    expect(await findTestGaps(items)).toEqual([]);
  });

  it('bước dò test báo đúng chỗ khi bài bị bớt test hoặc đề không khớp với test', { timeout: 60_000 }, async () => {
    const items = new Map((await loadCodeItems()).map((item) => [item.id, item]));
    const change = (id: string, edit: (item: CodeBossExercise) => Partial<CodeBossExercise>): CodeBossExercise => {
      const item = items.get(id)!;
      return { ...item, ...edit(item) };
    };
    const without = (id: string, dropped: (test: BossTestCase, index: number) => boolean) =>
      change(id, ({ testCases }) => ({ testCases: testCases.filter((t, i) => !dropped(t, i)) }));

    const gaps = await findTestGaps([
      without('u3-n5-boss', (t) => t.callExpr === 'xep_loai(6.5)'),
      without('b14-52', (t) => Boolean(t.isLarge)),
      without('b1-06', (t) => Boolean(t.given)),
      without('dt-tl01-a', (_, i) => i === 0),
      change('b18-46', ({ prompt }) => ({ prompt: prompt.replace('10 ** 6', '10 ** 5') })),
      without('b15-52', (t) => Boolean(t.callExpr?.includes('[1, 0], [0, 1]'))),
      without('b13-13', (t) => Boolean(t.callExpr?.includes('lambda'))),
      without('b19-38', (t) => Boolean(t.callExpr?.includes('(4, 1)'))),
      change('b3-26', () => ({ codeRules: [] })),
      change('u2-n5-boss', () => ({ id: 'u2-n5-boss-moi' })),
    ]);
    for (const message of [
      'u3-n5-boss: bài làm sai (dòng 4: >=→>',
      'u3-n5-boss: đề ghi "6.5 <= diem" nhưng chưa có test chạm đúng mốc',
      'b14-52: đề ghi "có thể tới 100000 truy vấn" nhưng test lớn nhất chỉ tới',
      'b1-06: đề cho sẵn biến nhưng chưa có test chạy lại với giá trị khác',
      'dt-tl01-a: đề hứa 50% số điểm cho các test có N ≤ 10^6, thực tế là 48%',
      'b18-46: có test vượt giới hạn "n <= 10 ** 5" của đề',
      'b15-52: đề ghi "có thể lặp lại cạnh" nhưng chưa test nào có giá trị trùng nhau',
      'b13-13: đề ghi "Không sửa danh sách" nhưng chưa có test xem lại dữ liệu sau khi gọi hàm',
      'b19-38: chưa test nào làm nó sai: "d[4] == d[5]"',
      'b3-26: đề cấm dùng sort() nhưng bài làm dùng sort() vẫn đạt',
      'u2-n5-boss-moi: chưa có hàm sinh dữ liệu hợp lệ',
    ]) {
      expect(gaps).toContainEqual(expect.stringContaining(message));
    }
  });

  it('bộ kiểm định phát hiện được đáp án sai và phương án trùng kết quả', () => {
    const unit = structuredClone(CURRICULUM_UNITS[0]) as CurriculumUnit;
    const predict = unit.nodes[0].exercises.find((e) => e.id === 'u1-n1-e3') as PredictOutputExercise;
    predict.correctIndex = 0;
    const problems = findPythonProblems([unit]).problems;
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('u1-n1-e3');
  });
});

describe.skipIf(!hasPython())('Bộ chạy Python', () => {
  const run = (code: string, extra = {}) => runPythonBatch([{ code, ...extra }])[0];

  it('exit() là kết thúc bình thường', () => {
    expect(run('print("A")\nexit()\nprint("B")')).toMatchObject({ ok: true, stdout: 'A\n' });
  });

  it('lockDownWorker trong pyodide-worker.js không làm mất sys của pyhero_exec', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const workerSrc = fs.readFileSync(path.join(process.cwd(), 'public', 'pyodide-worker.js'), 'utf-8');
    const match = workerSrc.match(/pyodide\.runPython\(`([\s\S]*?)`\);/);
    expect(match).not.toBeNull();
    const lockdownPy = match![1];
    const r = runPythonBatch([
      {
        code: `${fs.readFileSync(path.join(process.cwd(), 'public', 'pyhero-runtime.py'), 'utf-8')}\n${lockdownPy}\nres = pyhero_exec('print("OK")')\nassert res['ok'], res['errorRaw']\nassert res['stdout'] == 'OK\\n', res\nassert isinstance(res['durationMs'], (int, float)), res\nprint('LOCKDOWN_OK')`,
      },
    ])[0];
    expect(r).toMatchObject({ ok: true, stdout: 'LOCKDOWN_OK\n' });
  });

  it('pyhero_trace ghi vết từng bước và virtual_files hỗ trợ đa tệp .py + .INP/.OUT', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const runtimeSrc = fs.readFileSync(path.join(process.cwd(), 'public', 'pyhero-runtime.py'), 'utf-8');
    const script = [
      runtimeSrc,
      'import json, os, tempfile',
      'with tempfile.TemporaryDirectory() as tmp:',
      '    old = os.getcwd()',
      '    os.chdir(tmp)',
      '    try:',
      '        t = pyhero_trace("def cong(a, b):\\n    return a + b\\nx = cong(2, 3)\\nprint(x)", "", 100)',
      '        assert t["ok"], t["errorRaw"]',
      '        assert len(t["steps"]) >= 4, t["steps"]',
      '        assert any(s["event"] == "call" and s["func"] == "cong" for s in t["steps"]), t["steps"]',
      '        assert any(s["event"] == "return" and s.get("returnRepr") == "5" for s in t["steps"]), t["steps"]',
      '        r1 = pyhero_exec("import helper_ph\\nprint(helper_ph.VAL)", virtual_files={"helper_ph.py": "VAL = 10"})',
      '        assert r1["ok"] and r1["stdout"] == "10\\n", r1',
      '        r2 = pyhero_exec("import helper_ph\\nprint(helper_ph.VAL)", virtual_files={"helper_ph.py": "VAL = 42"})',
      '        assert r2["ok"] and r2["stdout"] == "42\\n", r2',
      '        r3 = pyhero_exec("d = open(\\"TESTX.INP\\").read().strip()\\nopen(\\"TESTX.OUT\\", \\"w\\").write(d + \\"!\\")", stdin_text="hi", io_file="TESTX")',
      '        assert r3["ok"] and r3["outputFiles"].get("TESTX.OUT") == "hi!", r3',
      '        print("MINI_IDE_RUNTIME_OK")',
      '    finally:',
      '        os.chdir(old)',
    ].join('\n');
    const r = runPythonBatch([{ code: script }])[0];
    expect(r).toMatchObject({ ok: true, stdout: 'MINI_IDE_RUNTIME_OK\n' });
  });

  it('giữ phần đã in trước khi lỗi và chỉ ra đúng dòng trong code học sinh', () => {
    const r = run('def f(x):\n    return 10 / x\n\nprint("A")\nprint(f(0))');
    expect(r).toMatchObject({ ok: false, stdout: 'A\n', errorLine: 2 });
    expect(r.errorRaw).not.toContain('pyhero');
  });

  it('dừng chương trình in quá nhiều, kể cả khi bài làm có except', () => {
    const r = run('for i in range(9000):\n    try:\n        print("x" * 50)\n    except Exception:\n        pass');
    expect(r.ok).toBe(false);
    expect(r.errorRaw).toContain('OutputLimitError');
  });

  it('kiểm tra cấu trúc bắt buộc bằng cây cú pháp, không bị chú thích đánh lừa', () => {
    expect(run('# while\nx = "while"', { mustUse: ['while'] }).missingConstructs).toEqual(['while']);
    expect(run('while False:\n    pass', { mustUse: ['while'] }).missingConstructs).toEqual([]);
  });

  it.each([
    ['def f():\n    dem += 1\ndem = 0\nf()', 'UnboundLocalError'],
    ['d = {}\nprint(d["a"])', 'KeyError'],
    ['import maths', 'ModuleNotFoundError'],
    ['from math import cong', 'ImportError'],
    ['def f():\n    return f()\nf()', 'RecursionError'],
    ['assert 1 == 2', 'AssertionError'],
    ['if True\n    print(1)', 'SyntaxError'],
    ['if True:\nprint(1)', 'IndentationError'],
    ['print([1][3])', 'IndexError'],
    ['x = input()', 'EOFError'],
  ])('dịch lỗi thật: %s', (code, type) => {
    const r = run(code);
    const vi = translateTracebackVi(r.errorRaw, r.errorLine);
    expect(vi.exceptionType).toBe(type);
    expect(vi.titleVi).not.toContain('Chương trình gặp lỗi khi chạy');
  });
});

describe('Chấm Ải Boss', () => {
  const boss = (id: string) => getExerciseById(id)!.exercise as CodeBossExercise;
  const result = (over: Partial<PythonExecResult>): PythonExecResult => ({
    ok: true,
    stdout: '',
    stderr: '',
    returnRepr: null,
    errorRaw: '',
    errorLine: null,
    missingConstructs: [], brokenRules: [],
    timedOut: false,
    ...over,
  });

  it('dừng ngay khi gặp vòng lặp vô hạn, không chạy lại cho từng test', async () => {
    let calls = 0;
    const report = await gradeBossCode('while True: pass', boss('u5-n5-boss'), async () => {
      calls++;
      return result({ ok: false, timedOut: true, errorRaw: 'TimeoutError: quá thời gian' });
    });
    expect(calls).toBe(1);
    expect(report.allPassed).toBe(false);
  });

  it('kết quả đúng nhưng thiếu cấu trúc bắt buộc thì chưa đạt', async () => {
    const ex = boss('u5-n5-boss');
    const answers = new Map(ex.testCases.map((t) => [t.callExpr, t.expectedReturnRepr ?? null]));
    const grade = (missing: PythonExecResult['missingConstructs']) =>
      gradeBossCode('...', ex, async (_code, o) =>
        result({ returnRepr: answers.get(o?.callExpr) ?? null, missingConstructs: missing }),
      );
    expect((await grade(['while'])).allPassed).toBe(false);
    expect((await grade([])).allPassed).toBe(true);
  });
});
