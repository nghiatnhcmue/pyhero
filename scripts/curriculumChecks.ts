import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  BossTestCase,
  CodeBossExercise,
  CurriculumUnit,
  Exercise,
  FillBlankChoiceExercise,
  FixBugExercise,
  MultipleChoiceExercise,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  PredictOutputExercise,
  RequiredConstruct,
  TokenBuildExercise,
  VerifyContext,
} from '../src/types/curriculum.ts';
import { SYSTEM_ITEM_ID } from '../src/data/curriculum/unitIds.ts';
import { isTestCasePassed, runOptionsFor, type PythonRunOptions } from '../src/lib/pyodide/pythonRunner.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export interface PythonTask extends Omit<PythonRunOptions, 'virtualFiles' | 'keepFiles' | 'timeoutMs'> {
  code: string;
  /** Lời giải mẫu: chạy không giới hạn số bước */
  trusted?: boolean;
}

export interface PythonTaskResult {
  ok: boolean;
  stdout: string;
  returnRepr: string | null;
  returnMatches?: boolean | null;
  errorRaw: string;
  errorLine: number | null;
  missingConstructs: RequiredConstruct[];
  brokenRules: number[];
  /** Bị dừng vì chạy quá nhiều bước (vòng lặp vô hạn) */
  halted: boolean;
  ms: number;
}

/** Test có dữ liệu vào hoặc gọi hàm; test chỉ xem giá trị một biến thì không tính */
const hasInput = (t: { stdin?: string; callExpr?: string }) => Boolean(t.stdin || t.callExpr?.includes('('));

/** Trình duyệt trên máy phòng học chậm hơn máy này nhiều lần, nên lời giải mẫu phải còn dư nhiều thời gian */
const MAX_SOLUTION_MS = 500;

export function hasPython(): boolean {
  return spawnSync('python', ['--version']).status === 0;
}

/** Gửi dữ liệu cho Python thành nhiều đợt, vì dữ liệu của mọi đề thi cộng lại không vừa một chuỗi JavaScript (khoảng 500 triệu ký tự) */
const MAX_BATCH_CHARS = 100_000_000;

function inBatches(tasks: PythonTask[]): PythonTask[][] {
  const batches: PythonTask[][] = [];
  let size = Infinity;
  for (const task of tasks) {
    const chars = task.code.length + (task.stdin?.length ?? 0);
    if (size + chars > MAX_BATCH_CHARS) {
      batches.push([]);
      size = 0;
    }
    batches.at(-1)!.push(task);
    size += chars;
  }
  return batches;
}

export function runPythonBatch(tasks: PythonTask[]): PythonTaskResult[] {
  return inBatches(tasks).flatMap(runOneBatch);
}

function runOneBatch(tasks: PythonTask[]): PythonTaskResult[] {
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
  const codeRules = ex.codeRules?.map((r) => r.check);
  // Code khởi đầu có khi là bài làm đúng nhưng chậm nên phải thử cả dữ liệu lớn, trừ khi nó chỉ có chú thích
  const starterHasCode = /^\s*[^\s#]/m.test(ex.starterCode);
  const starterTests = ex.testCases.filter((tc) => starterHasCode || !tc.isLarge);
  const tasksFor = (tests: BossTestCase[], code: string, trusted = false) =>
    tests.map((tc) => ({ ...runOptionsFor(tc), code, mustUse: ex.mustUse, codeRules, ioFile: ex.ioFile, trusted }));
  const passes = (r: PythonTaskResult, i: number) => isTestCasePassed(ex.testCases[i], r);
  const n = ex.testCases.length;
  return {
    id: ex.id,
    tasks: [...tasksFor(ex.testCases, ex.solutionCode, true), ...tasksFor(starterTests, ex.starterCode)],
    evaluate: (results) => {
      const solution = results.slice(0, n);
      const starter = results.slice(n);
      return [
        ...solution.flatMap((r, i) =>
          passes(r, i)
            ? []
            : [`lời giải mẫu trượt test ${ex.testCases[i].id}: ${lastLine(r.errorRaw) || r.returnRepr || r.stdout}`],
        ),
        ...solution.flatMap((r, i) =>
          r.ms > MAX_SOLUTION_MS ? [`lời giải mẫu chạy ${Math.round(r.ms)} ms ở test ${ex.testCases[i].id}`] : [],
        ),
        ...(solution[0].missingConstructs.length > 0
          ? [`lời giải mẫu thiếu cấu trúc bắt buộc: ${solution[0].missingConstructs.join(', ')}`]
          : []),
        ...solution[0].brokenRules.map((i) => `lời giải mẫu không đạt điều kiện "${ex.codeRules![i].message}"`),
        ...(starter.every((r, i) => isTestCasePassed(starterTests[i], r)) && starter[0].missingConstructs.length === 0 && starter[0].brokenRules.length === 0
          ? ['code khởi đầu đã đạt mọi test, học sinh không cần làm gì']
          : []),
      ];
    },
  };
}

/** Câu khái niệm không chấm bằng cách chạy code, nhưng đoạn code kèm theo phải đúng cú pháp */
function checkMultipleChoice(ex: MultipleChoiceExercise): Check | null {
  if (!ex.code || /lỗi|sai/i.test(ex.prompt)) return null;
  return {
    id: ex.id,
    tasks: [{ code: ex.code }],
    evaluate: ([r]) => (r.ok || r.halted ? [] : [`code minh họa bị lỗi: ${lastLine(r.errorRaw)}`]),
  };
}

function pythonCheckFor(ex: Exercise): Check | null {
  switch (ex.type) {
    case 'multiple_choice':
      return checkMultipleChoice(ex);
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

/** Cách mô tả người học mà web không dùng */
const UNWANTED_WORDING = /\bHSG\b|học sinh giỏi|chưa biết gì|mất gốc|từ con số 0/i;

/** Kiểm tra một câu, không cần chạy Python. `labels` chỉ dùng cho mã khái niệm kiểu u6-slicing. */
function findExerciseProblems(ex: Exercise, labels: Record<string, string>): string[] {
  const problems: string[] = [];
  const bad = (msg: string) => problems.push(`${ex.id}: ${msg}`);
  if (!SYSTEM_ITEM_ID.test(ex.id)) bad('mã câu không đúng quy ước trong unitIds.ts');
  if (/^u\d+-/.test(ex.conceptTag) && !labels[ex.conceptTag]) {
    bad(`conceptTag "${ex.conceptTag}" chưa có nhãn tiếng Việt`);
  }
  if (UNWANTED_WORDING.test(JSON.stringify(ex))) bad('chứa cụm từ không dùng trên web');

  const options = ex.type === 'fix_bug' ? ex.fixOptions : 'options' in ex ? ex.options : null;
  if (options) {
    for (const d of duplicates(options)) bad(`lựa chọn bị trùng: "${d}"`);
    if (options.length !== 4) bad(`cần 4 lựa chọn, đang có ${options.length}`);
  }
  if ((ex.type === 'predict_output' || ex.type === 'multiple_choice') && !ex.options[ex.correctIndex]) {
    bad('correctIndex ngoài phạm vi');
  }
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
      if (order.some((l) => ![0, 1, 2].includes(l.indent))) bad('chỉ hỗ trợ thụt lề tối đa 8 dấu cách');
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
    // Bài không có dữ liệu vào chỉ có một kết quả đúng nên một test là đủ
    const takesInput = ex.testCases.some(hasInput);
    if (takesInput && ex.testCases.length < 3) bad(`cần ít nhất 3 test, đang có ${ex.testCases.length}`);
    if (ex.testCases.every((t) => t.isHidden)) bad('cần ít nhất một ví dụ hiện trong đề');
    if (ex.hints.length < 2) bad('cần ít nhất 2 gợi ý');
    for (const tc of ex.testCases) {
      if (tc.isHidden && !tc.hintVi) bad(`test ẩn ${tc.id} chưa có hintVi`);
    }
  }
  return problems;
}

/** Nội dung cần học sinh đọc, dùng để phát hiện hai câu trùng nhau */
function questionKey(ex: Exercise): string {
  const body =
    ex.type === 'fix_bug'
      ? ex.buggyLines.join('\n')
      : ex.type === 'parsons_order'
        ? ex.linesPool.map((l) => l.text).sort().join('\n')
        : ex.type === 'token_build'
          ? ex.answerTokens.join(' ')
          : ex.type === 'fill_blank_choice'
            ? ex.codeTemplate
            : ex.type === 'code_boss'
              ? ex.solutionCode
              : (ex.code ?? ex.prompt);
  return `${ex.type}|${body.replace(/\s+/g, ' ')}`;
}

const BANK_SIZE = { code: 39, quick: 21 };

/** Kho riêng của từng chương: đủ số bài, đủ mức, không trùng với câu đã có */
export function findBankProblems(
  banks: Record<string, Exercise[]>,
  units: CurriculumUnit[],
  labels: Record<string, string>,
): string[] {
  const problems: string[] = [];
  const all = [...units.flatMap((u) => u.nodes.flatMap((n) => n.exercises)), ...Object.values(banks).flat()];
  for (const [unitId, list] of Object.entries(banks)) {
    const number = unitId.replace('unit-', '');
    const code = list.filter((e) => e.type === 'code_boss').length;
    if (code !== BANK_SIZE.code || list.length - code !== BANK_SIZE.quick) {
      problems.push(`${unitId}: kho cần ${BANK_SIZE.code} bài code và ${BANK_SIZE.quick} câu nhanh, đang có ${code} và ${list.length - code}`);
    }
    for (const lv of [1, 2, 3, 4, 5]) {
      if (!list.some((e) => e.level === lv)) problems.push(`${unitId}: kho thiếu bài mức ${lv}`);
    }
    for (const ex of list) {
      if (!ex.id.startsWith(`b${number}-`)) problems.push(`${ex.id}: mã câu không thuộc ${unitId}`);
      if (!ex.level) problems.push(`${ex.id}: chưa có mức độ`);
      problems.push(...findExerciseProblems(ex, labels));
    }
  }
  problems.push(...duplicates(Object.values(banks).flat().map((e) => e.id)).map((d) => `ID bị trùng: ${d}`));
  const byKey = new Map<string, string>();
  for (const ex of all) {
    const key = questionKey(ex);
    const first = byKey.get(key);
    if (first) problems.push(`${ex.id}: trùng nội dung với ${first}`);
    else byKey.set(key, ex.id);
  }
  return problems;
}

/**
 * Bài viết code từ mức fromLevel phải khớp với một lời giải thứ hai viết theo cách khác,
 * chạy trên dữ liệu ngẫu nhiên (scripts/cross_check). Bài không có dữ liệu vào thì không cần.
 */
export function findCrossCheckProblems(items: Exercise[], fromLevel = 4): { problems: string[]; checked: number } {
  const tasks = items.flatMap((ex) =>
    ex.type === 'code_boss' &&
    (ex.level ?? 0) >= fromLevel &&
    (Boolean(ex.ioFile) || ex.testCases.some(hasInput))
      ? [
          {
            id: ex.id,
            solution: ex.solutionCode,
            fn: ex.testCases[0].callExpr?.match(/^\w+/)?.[0] ?? null,
            ioFile: ex.ioFile ?? null,
          },
        ]
      : [],
  );
  const res = spawnSync('python', [path.join(ROOT, 'scripts', 'cross_check', 'run.py')], {
    input: JSON.stringify(tasks),
    encoding: 'utf-8',
    env: { ...process.env, PYTHONUTF8: '1' },
  });
  if (res.error || res.status !== 0) throw new Error(`Không chạy được bộ đối chiếu:\n${res.error?.message ?? res.stderr}`);
  return { problems: JSON.parse(res.stdout) as string[], checked: tasks.length };
}

/** Kiểm tra không cần chạy Python */
export function findStructureProblems(units: CurriculumUnit[], labels: Record<string, string>): string[] {
  const problems: string[] = [];
  const ids: string[] = [];
  for (const u of units) {
    ids.push(u.id, ...u.handbook.map((h) => h.id));
    if (u.handbook.length < 4) problems.push(`${u.id}: cần ít nhất 4 thẻ sổ tay`);
    if (UNWANTED_WORDING.test(JSON.stringify({ ...u, nodes: [] }))) problems.push(`${u.id}: chứa cụm từ không dùng trên web`);
    const cards = new Set(u.handbook.map((h) => h.id));
    const expectedIds = [1, 2, 3, 4, 5, 6, 7].map((i) => `${u.id}-node-${i}`);
    if (u.nodes.map((n) => n.id).sort().join() !== expectedIds.sort().join()) {
      problems.push(`${u.id}: cần đúng 7 chặng có mã từ node-1 đến node-7`);
    }
    if (u.nodes.at(-1)?.id !== `${u.id}-node-5`) problems.push(`${u.id}: chặng cuối phải là Boss (node-5)`);
    u.nodes.forEach((n, i) => {
      ids.push(n.id);
      if (n.unitId !== u.id || n.index !== i + 1) problems.push(`${n.id}: unitId hoặc index không khớp vị trí`);
      const role = { 'node-5': 'boss', 'node-6': 'lab', 'node-7': 'extra' }[n.id.replace(`${u.id}-`, '')];
      if (role ? n.kind !== role : ['boss', 'lab', 'extra'].includes(n.kind)) {
        problems.push(`${n.id}: loại chặng "${n.kind}" không khớp mã chặng`);
      }
      if (n.exercises.length === 0) problems.push(`${n.id}: không có câu nào`);
      for (const card of n.introCardIds ?? []) {
        if (!cards.has(card)) problems.push(`${n.id}: thẻ lý thuyết "${card}" không có trong sổ tay`);
      }
      for (const ex of n.exercises) {
        ids.push(ex.id);
        problems.push(...findExerciseProblems(ex, labels));
      }
    });
    const taught = u.nodes.flatMap((n) => n.introCardIds ?? []);
    for (const card of cards) {
      if (!taught.includes(card)) problems.push(`${u.id}: thẻ "${card}" chưa được dạy ở chặng nào`);
    }
  }
  return [...problems, ...duplicates(ids).map((d) => `ID bị trùng: ${d}`)];
}

/** Chạy toàn bộ code mẫu và mọi phương án bằng Python thật */
export function findPythonProblems(units: CurriculumUnit[], more: Exercise[] = []): { problems: string[]; programs: number } {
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
  checks.push(...more.map(pythonCheckFor).filter((c): c is Check => c !== null));
  const results = runPythonBatch(checks.flatMap((c) => c.tasks));
  let offset = 0;
  const problems = checks.flatMap((c) => {
    const slice = results.slice(offset, (offset += c.tasks.length));
    return c.evaluate(slice).map((msg) => `${c.id}: ${msg}`);
  });
  return { problems, programs: results.length };
}
