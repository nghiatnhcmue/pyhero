import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  CodeBossExercise,
  CurriculumUnit,
  Exercise,
  FillBlankChoiceExercise,
  FixBugExercise,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  PredictOutputExercise,
  RequiredConstruct,
  TokenBuildExercise,
  VerifyContext,
} from '../src/types/curriculum.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export interface PythonTask {
  code: string;
  stdin?: string;
  callExpr?: string;
  mustUse?: RequiredConstruct[];
  echoPrompt?: boolean;
}

export interface PythonTaskResult {
  ok: boolean;
  stdout: string;
  returnRepr: string | null;
  errorRaw: string;
  errorLine: number | null;
  missingConstructs: RequiredConstruct[];
  /** Bị dừng vì chạy quá nhiều bước (vòng lặp vô hạn) */
  halted: boolean;
}

export function hasPython(): boolean {
  return spawnSync('python', ['--version']).status === 0;
}

export function runPythonBatch(tasks: PythonTask[]): PythonTaskResult[] {
  if (tasks.length === 0) return [];
  const res = spawnSync('python', [path.join(ROOT, 'scripts', 'curriculum_runner.py')], {
    input: JSON.stringify({ runtime: path.join(ROOT, 'public', 'pyhero-runtime.py'), tasks }),
    encoding: 'utf-8',
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, PYTHONUTF8: '1' },
  });
  if (res.error) throw new Error(`Không gọi được Python: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`Python kết thúc lỗi:\n${res.stderr}`);
  return JSON.parse(res.stdout) as PythonTaskResult[];
}

const lastLine = (text: string) => text.trim().split('\n').pop() ?? '';
const errorType = (r: PythonTaskResult) => lastLine(r.errorRaw).match(/^(\w+)(?::|$)/)?.[1] ?? '';
const succeedsWith = (r: PythonTaskResult, stdout: string) => r.ok && r.stdout.trimEnd() === stdout.trimEnd();

function inContext(code: string, ctx: VerifyContext | undefined): PythonTask {
  return { code: [ctx?.before, code, ctx?.after].filter((p) => p !== undefined).join('\n'), stdin: ctx?.stdin };
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]),
  );
}

/** Mọi cách chọn `count` phương án khác nhau theo thứ tự */
function selections(options: string[], count: number): string[][] {
  if (count === 0) return [[]];
  return options.flatMap((o) => selections(options.filter((x) => x !== o), count - 1).map((rest) => [o, ...rest]));
}

/**
 * Mọi cách thụt lề khác nhau về cấu trúc khối.
 * Thụt 8 dấu cách cho một khối 4 dấu cách vẫn chạy được, nhưng đề đã quy định mỗi mức là 4 dấu cách nên bỏ qua.
 */
function indentVariants(lines: ParsonsSolutionLine[]): ParsonsSolutionLine[][] {
  return lines.reduce<ParsonsSolutionLine[][]>(
    (acc, line) =>
      acc.flatMap((head) =>
        ([0, 1, 2] as const)
          .filter((indent) => indent <= (head.at(-1)?.indent ?? -1) + 1)
          .map((indent) => [...head, { id: line.id, indent }]),
      ),
    [[]],
  );
}

const orderKey = (lines: ParsonsSolutionLine[], withIndent: boolean) =>
  lines.map((l) => (withIndent ? `${l.id}:${l.indent}` : l.id)).join(' ');

/** Một việc kiểm tra: danh sách code cần chạy và cách đánh giá kết quả */
interface Check {
  id: string;
  tasks: PythonTask[];
  evaluate: (results: PythonTaskResult[]) => string[];
}

function checkPredict(ex: PredictOutputExercise): Check {
  const expected = ex.options[ex.correctIndex];
  // "A\nLỗi X" nghĩa là in được A rồi mới dừng vì lỗi X
  const failure = expected?.match(/^(?:([\s\S]*)\n)?Lỗi (\w+)$/);
  return {
    id: ex.id,
    tasks: [{ code: ex.code }],
    evaluate: ([r]) => {
      if (failure) {
        const [, printed = '', type] = failure;
        return errorType(r) === type && r.stdout.trimEnd() === printed ? [] : [`đáp án là "${expected}" nhưng Python cho: ${r.errorRaw || r.stdout}`];
      }
      if (!succeedsWith(r, expected)) return [`đáp án "${expected}" khác kết quả thật: ${r.errorRaw || r.stdout}`];
      return ex.options
        .filter((o, i) => i !== ex.correctIndex && o.trimEnd() === r.stdout.trimEnd())
        .map((o) => `phương án nhiễu "${o}" trùng kết quả đúng`);
    },
  };
}

function checkFillBlank(ex: FillBlankChoiceExercise): Check | null {
  if (ex.skipRunCheck) return null;
  const fill = (choice: string[]) => ex.codeTemplate.replace(/\{\{(\d+)\}\}/g, (_, i: string) => choice[Number(i)]);
  const others = selections(ex.options, ex.blanksCount).filter((c) => c.join('\0') !== ex.correctAnswer.join('\0'));
  return {
    id: ex.id,
    tasks: [ex.correctAnswer, ...others].map((c) => inContext(fill(c), ex.verify)),
    evaluate: ([right, ...rest]) => {
      if (!right.ok) return [`điền đúng đáp án nhưng code vẫn lỗi: ${lastLine(right.errorRaw) || 'lặp vô hạn'}`];
      return rest.flatMap((r, i) =>
        succeedsWith(r, right.stdout) ? [`phương án [${others[i].join(', ')}] cho kết quả giống hệt đáp án`] : [],
      );
    },
  };
}

function checkParsons(ex: ParsonsOrderExercise): Check {
  const text = new Map(ex.linesPool.map((l) => [l.id, l.text]));
  const build = (lines: ParsonsSolutionLine[]) =>
    inContext(
      lines.map((l) => '    '.repeat(ex.enableIndent ? l.indent : 0) + text.get(l.id)).join('\n'),
      ex.verify,
    );
  const key = (lines: ParsonsSolutionLine[]) => orderKey(lines, ex.enableIndent);
  const accepted = [ex.solution, ...(ex.acceptedOrders ?? [])];
  const acceptedKeys = new Set(accepted.map(key));
  const candidates = [...permutations(ex.solution), ...(ex.enableIndent ? indentVariants(ex.solution) : [])].filter(
    (c, i, all) => !acceptedKeys.has(key(c)) && all.findIndex((x) => key(x) === key(c)) === i,
  );
  return {
    id: ex.id,
    tasks: [...accepted, ...candidates].map(build),
    evaluate: (results) => {
      const expected = ex.verifyExpectedStdout;
      if (expected === undefined) return ['thiếu verifyExpectedStdout nên không kiểm được đáp án'];
      return [
        ...accepted.flatMap((lines, i) =>
          succeedsWith(results[i], expected)
            ? []
            : [`cách xếp ${key(lines)} không cho kết quả mong đợi: ${lastLine(results[i].errorRaw) || results[i].stdout}`],
        ),
        ...candidates.flatMap((lines, i) =>
          succeedsWith(results[accepted.length + i], expected)
            ? [`cách xếp khác cũng đúng nhưng sẽ bị chấm sai: ${key(lines)}`]
            : [],
        ),
      ];
    },
  };
}

function checkFixBug(ex: FixBugExercise): Check {
  const programs =
    ex.fixedPrograms ??
    ex.fixOptions.map((fix) => ex.buggyLines.map((l, i) => (i === ex.buggyLineNumber - 1 ? fix : l)).join('\n'));
  return {
    id: ex.id,
    tasks: [ex.buggyLines.join('\n'), ...programs].map((code) => ({ code })),
    evaluate: ([buggy, ...fixed]) => {
      const problems: string[] = [];
      const declared = ex.tracebackRaw.trim();
      const actual = lastLine(buggy.errorRaw);
      if (buggy.halted) {
        if (!declared.startsWith('TimeoutError')) problems.push('code treo nhưng tracebackRaw không phải TimeoutError');
      } else if (buggy.ok) {
        if (/^\w+Error\b/.test(declared)) problems.push(`code không báo lỗi nào nhưng tracebackRaw ghi "${declared}"`);
      } else if (!actual.startsWith(declared) && !declared.startsWith(actual)) {
        problems.push(`tracebackRaw "${declared}" khác Python thật "${actual}"`);
      }
      if (ex.fixedStdout === undefined) return [...problems, 'thiếu fixedStdout nên không kiểm được cách sửa'];
      fixed.forEach((r, i) => {
        const works = succeedsWith(r, ex.fixedStdout!);
        if (i === ex.correctFixIndex && !works) {
          problems.push(`sửa theo đáp án nhưng vẫn sai: ${lastLine(r.errorRaw) || JSON.stringify(r.stdout)}`);
        }
        if (i !== ex.correctFixIndex && works) problems.push(`phương án "${ex.fixOptions[i]}" cũng sửa được lỗi`);
      });
      return problems;
    },
  };
}

function checkTokens(ex: TokenBuildExercise): Check {
  const answers = [ex.answerTokens, ...(ex.acceptedAnswers ?? [])];
  return {
    id: ex.id,
    tasks: answers.map((tokens) => {
      const line = tokens.join(' ');
      const before = /^(except|finally)\b/.test(line) ? 'try:\n    pass\n' : /^(elif|else)\b/.test(line) ? 'if False:\n    pass\n' : '';
      return { code: before + line + (line.endsWith(':') ? '\n    pass' : '') };
    }),
    evaluate: (results) =>
      results.flatMap((r, i) =>
        /^(SyntaxError|IndentationError)$/.test(errorType(r))
          ? [`"${answers[i].join(' ')}" không đúng cú pháp: ${lastLine(r.errorRaw)}`]
          : [],
      ),
  };
}

function checkBoss(ex: CodeBossExercise): Check {
  const tasksFor = (code: string) =>
    ex.testCases.map((tc) => ({ code, stdin: tc.stdin, callExpr: tc.callExpr, mustUse: ex.mustUse }));
  const passes = (r: PythonTaskResult, i: number) => {
    const tc = ex.testCases[i];
    return (
      r.ok &&
      (tc.expectedStdout === undefined || succeedsWith(r, tc.expectedStdout)) &&
      (tc.expectedReturnRepr === undefined || r.returnRepr === tc.expectedReturnRepr)
    );
  };
  const n = ex.testCases.length;
  return {
    id: ex.id,
    tasks: [...tasksFor(ex.solutionCode), ...tasksFor(ex.starterCode)],
    evaluate: (results) => {
      const solution = results.slice(0, n);
      const starter = results.slice(n);
      return [
        ...solution.flatMap((r, i) =>
          passes(r, i)
            ? []
            : [`lời giải mẫu trượt test ${ex.testCases[i].id}: ${lastLine(r.errorRaw) || r.returnRepr || r.stdout}`],
        ),
        ...(solution[0].missingConstructs.length > 0
          ? [`lời giải mẫu thiếu cấu trúc bắt buộc: ${solution[0].missingConstructs.join(', ')}`]
          : []),
        ...(starter.every(passes) && starter[0].missingConstructs.length === 0
          ? ['code khởi đầu đã đạt mọi test, học sinh không cần làm gì']
          : []),
      ];
    },
  };
}

function pythonCheckFor(ex: Exercise): Check | null {
  switch (ex.type) {
    case 'predict_output':
      return checkPredict(ex);
    case 'fill_blank_choice':
      return checkFillBlank(ex);
    case 'parsons_order':
      return checkParsons(ex);
    case 'fix_bug':
      return checkFixBug(ex);
    case 'token_build':
      return checkTokens(ex);
    case 'code_boss':
      return checkBoss(ex);
  }
}

function duplicates(list: string[]): string[] {
  return [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
}

/** Kiểm tra không cần chạy Python */
export function findStructureProblems(units: CurriculumUnit[], labels: Record<string, string>): string[] {
  const problems: string[] = [];
  const ids: string[] = [];
  for (const u of units) {
    ids.push(u.id, ...u.handbook.map((h) => h.id));
    if (u.handbook.length < 4) problems.push(`${u.id}: cần ít nhất 4 thẻ sổ tay`);
    if (u.nodes.length !== 5) problems.push(`${u.id}: cần đúng 5 chặng`);
    u.nodes.forEach((n, i) => {
      ids.push(n.id);
      if (n.id !== `${u.id}-node-${i + 1}` || n.unitId !== u.id || n.index !== i + 1) {
        problems.push(`${n.id}: id, unitId hoặc index không khớp vị trí`);
      }
      if ((n.kind === 'boss') !== (i === 4)) problems.push(`${n.id}: Boss phải là chặng thứ 5`);
      if (n.exercises.length === 0) problems.push(`${n.id}: không có câu nào`);
      for (const ex of n.exercises) {
        ids.push(ex.id);
        const bad = (msg: string) => problems.push(`${ex.id}: ${msg}`);
        if (!labels[ex.conceptTag]) bad(`conceptTag "${ex.conceptTag}" chưa có nhãn tiếng Việt`);

        const options = ex.type === 'fix_bug' ? ex.fixOptions : 'options' in ex ? ex.options : null;
        if (options) {
          for (const d of duplicates(options)) bad(`lựa chọn bị trùng: "${d}"`);
          if (options.length !== 4) bad(`cần 4 lựa chọn, đang có ${options.length}`);
        }
        if (ex.type === 'predict_output' && !ex.options[ex.correctIndex]) bad('correctIndex ngoài phạm vi');
        if (ex.type === 'fix_bug') {
          if (!ex.fixOptions[ex.correctFixIndex]) bad('correctFixIndex ngoài phạm vi');
          if (!ex.buggyLines[ex.buggyLineNumber - 1]) bad('buggyLineNumber ngoài phạm vi');
          if (ex.fixedPrograms && ex.fixedPrograms.length !== ex.fixOptions.length) bad('fixedPrograms thiếu phương án');
        }
        if (ex.type === 'fill_blank_choice') {
          if (ex.correctAnswer.length !== ex.blanksCount) bad('số đáp án khác blanksCount');
          if (!ex.correctAnswer.every((a) => ex.options.includes(a))) bad('đáp án không nằm trong các lựa chọn');
          for (let b = 0; b < ex.blanksCount; b++) {
            if (!ex.codeTemplate.includes(`{{${b}}}`)) bad(`thiếu ô trống {{${b}}}`);
          }
        }
        if (ex.type === 'parsons_order') {
          const pool = ex.linesPool.map((l) => l.id).sort().join();
          for (const order of [ex.solution, ...(ex.acceptedOrders ?? [])]) {
            if (order.map((l) => l.id).sort().join() !== pool) bad('đáp án không dùng đúng các dòng trong kho');
          }
        }
        if (ex.type === 'token_build') {
          for (const answer of [ex.answerTokens, ...(ex.acceptedAnswers ?? [])]) {
            const bank = [...ex.tokenBank];
            for (const t of answer) {
              const at = bank.indexOf(t);
              if (at < 0) bad(`thẻ "${t}" không có trong kho`);
              else bank.splice(at, 1);
            }
          }
        }
        if (ex.type === 'code_boss') {
          for (const tc of ex.testCases) {
            if (tc.isHidden && !tc.hintVi) bad(`test ẩn ${tc.id} chưa có hintVi`);
          }
        }
      }
    });
  }
  return [...problems, ...duplicates(ids).map((d) => `ID bị trùng: ${d}`)];
}

/** Chạy toàn bộ code mẫu và mọi phương án bằng Python thật */
export function findPythonProblems(units: CurriculumUnit[]): { problems: string[]; programs: number } {
  const checks: Check[] = units.flatMap((u) => [
    ...u.handbook.map(
      (h): Check => ({
        id: h.id,
        tasks: [{ code: h.code }],
        evaluate: ([r]) =>
          succeedsWith(r, h.expectedOutput) ? [] : [`kết quả mẫu khác Python thật: ${r.errorRaw || r.stdout}`],
      }),
    ),
    ...u.nodes.flatMap((n) => n.exercises.map(pythonCheckFor).filter((c): c is Check => c !== null)),
  ]);
  const results = runPythonBatch(checks.flatMap((c) => c.tasks));
  let offset = 0;
  const problems = checks.flatMap((c) => {
    const slice = results.slice(offset, (offset += c.tasks.length));
    return c.evaluate(slice).map((msg) => `${c.id}: ${msg}`);
  });
  return { problems, programs: results.length };
}
