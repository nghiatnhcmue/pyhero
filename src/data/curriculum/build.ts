/**
 * Hàm dựng câu hỏi gọn cho học liệu.
 *
 * Quy ước: trong danh sách lựa chọn, phương án ĐẦU TIÊN luôn là đáp án đúng.
 * Thứ tự hiển thị được trộn lại mỗi lượt học (shuffle.ts).
 */
import type {
  BossTestCase,
  CodeBossExercise,
  CodeRule,
  Exercise,
  ExerciseLevel,
  FillBlankChoiceExercise,
  FixBugExercise,
  HandbookCard,
  LessonNode,
  MultipleChoiceExercise,
  NodeKind,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  PredictOutputExercise,
  RequiredConstruct,
  TokenBuildExercise,
  VerifyContext,
} from '../../types/curriculum.ts';

type Four = [string, string, string, string];

/** Thẻ lý thuyết trong sổ tay, kèm ví dụ chạy thử được */
export function card(
  id: string,
  title: string,
  badge: string,
  explanation: string,
  code: string,
  expectedOutput: string,
  tip: string,
): HandbookCard {
  return { id, title, badge, explanation, codeFilename: `${id.split('-').slice(1).join('_')}.py`, code, expectedOutput, tip };
}

/** Vị trí trên bản đồ của từng mã chặng: 1, 2, 3, 4, 6 (Thực hành), 7 (Luyện thêm), 5 (Boss) */
const NODE_POSITION = [0, 1, 2, 3, 4, 7, 5, 6];
const NODE_XP: Record<NodeKind, number> = {
  concept: 25,
  practice: 30,
  bug_hunter: 30,
  review: 35,
  lab: 45,
  extra: 30,
  boss: 70,
};

/** Một chặng trên bản đồ. `nodeNo` là số trong mã chặng, không phải vị trí hiển thị. */
export function node(
  unitNo: number,
  nodeNo: number,
  kind: NodeKind,
  title: string,
  subtitle: string,
  introCardIds: string[],
  exercises: Exercise[],
): LessonNode {
  return {
    id: `unit-${unitNo}-node-${nodeNo}`,
    unitId: `unit-${unitNo}`,
    index: NODE_POSITION[nodeNo],
    title,
    subtitle,
    kind,
    xpReward: NODE_XP[kind],
    ...(introCardIds.length > 0 ? { introCardIds } : {}),
    exercises,
  };
}

/** Câu hỏi khái niệm */
export function quiz(
  id: string,
  concept: string,
  prompt: string,
  options: Four,
  why: string,
  code?: string,
): MultipleChoiceExercise {
  return { id, type: 'multiple_choice', conceptTag: concept, prompt, options, correctIndex: 0, explanationVi: why, code };
}

/** Dự đoán kết quả in ra */
export function out(
  id: string,
  concept: string,
  prompt: string,
  code: string,
  options: Four,
  why: string,
): PredictOutputExercise {
  return { id, type: 'predict_output', conceptTag: concept, prompt, code, options, correctIndex: 0, explanationVi: why };
}

/** Điền chỗ trống: số ô {{0}}, {{1}} quyết định bao nhiêu lựa chọn đầu là đáp án, theo đúng thứ tự ô */
export function fill(
  id: string,
  concept: string,
  prompt: string,
  codeTemplate: string,
  options: Four,
  why: string,
  verify?: VerifyContext,
): FillBlankChoiceExercise {
  const blanksCount = codeTemplate.includes('{{1}}') ? 2 : 1;
  return {
    id,
    type: 'fill_blank_choice',
    conceptTag: concept,
    prompt,
    codeTemplate,
    blanksCount,
    options,
    correctAnswer: options.slice(0, blanksCount),
    explanationVi: why,
    verify,
  };
}

/** Bắt lỗi. `error` gồm [thông báo của Python, giải thích tiếng Việt]. */
export function bug(
  id: string,
  concept: string,
  prompt: string,
  code: string,
  line: number,
  error: [string, string],
  fixes: Four,
  fixedStdout: string,
  why: string,
): FixBugExercise {
  return {
    id,
    type: 'fix_bug',
    conceptTag: concept,
    prompt,
    buggyLines: code.split('\n'),
    buggyLineNumber: line,
    tracebackRaw: error[0],
    tracebackVi: error[1],
    fixOptions: fixes,
    correctFixIndex: 0,
    fixedStdout,
    explanationVi: why,
  };
}

/**
 * Xếp và thụt lề code. `code` là lời giải đã thụt lề đúng.
 * `alsoOk` liệt kê các thứ tự khác cũng đúng, đánh số dòng từ 1.
 */
export function order(
  id: string,
  concept: string,
  prompt: string,
  code: string,
  stdout: string,
  why: string,
  extra: { verify?: VerifyContext; alsoOk?: number[][] } = {},
): ParsonsOrderExercise {
  const lines = code.split('\n').map((raw, i) => ({
    id: `l${i + 1}`,
    text: raw.trimStart(),
    indent: ((raw.length - raw.trimStart().length) / 4) as ParsonsSolutionLine['indent'],
  }));
  const pick = (n: number): ParsonsSolutionLine => ({ id: lines[n - 1].id, indent: lines[n - 1].indent });
  return {
    id,
    type: 'parsons_order',
    conceptTag: concept,
    prompt,
    linesPool: lines.map(({ id: lineId, text }) => ({ id: lineId, text })),
    solution: lines.map((_, i) => pick(i + 1)),
    acceptedOrders: extra.alsoOk?.map((nums) => nums.map(pick)),
    enableIndent: true,
    verifyExpectedStdout: stdout,
    verify: extra.verify,
    explanationVi: why,
  };
}

/** Ghép thẻ thành câu lệnh */
export function tokens(
  id: string,
  concept: string,
  prompt: string,
  answer: string[],
  distractors: string[],
  why: string,
  alsoOk?: string[][],
): TokenBuildExercise {
  return {
    id,
    type: 'token_build',
    conceptTag: concept,
    prompt,
    tokenBank: [...answer, ...distractors],
    answerTokens: answer,
    acceptedAnswers: alsoOk,
    explanationVi: why,
  };
}

/** [dữ liệu vào hoặc lời gọi hàm, kết quả, gợi ý nếu là test ẩn] */
export type TestSpec = [string, string, string?];

/** Test dữ liệu lớn. Dữ liệu viết thành hàm chỉ được dựng khi chấm, vì dựng sẵn hết sẽ làm đứng trang lúc mở. */
export type LargeTestSpec = [string | (() => string), string | (() => string), string];

interface ProgramSpec {
  /** Chương trình đọc input() và in ra màn hình */
  io?: TestSpec[];
  /** Hàm: cột đầu là lời gọi, cột hai là repr của giá trị trả về */
  fn?: TestSpec[];
  /**
   * Bài cho sẵn số liệu trong biến: [giá trị khác cho các biến đó, kết quả].
   * Máy chấm đổi giá trị rồi chạy lại nên bài gõ sẵn kết quả không qua được.
   */
  given?: [Record<string, number | string>, string][];
  /** Giá trị của biến khi chương trình chạy xong: [biến, repr]. Dùng khi đề bắt đổi giá trị biến chứ không chỉ in ra. */
  final?: [string, string][];
  /** Test dữ liệu lớn, luôn chạy sau cùng */
  large?: LargeTestSpec[];
  reqs?: string[];
  /** Bỏ trống thì code khởi đầu chỉ có dòng def (bài viết hàm) hoặc một dòng chú thích */
  start?: string;
  sol: string;
  hints: string[];
  mustUse?: RequiredConstruct[];
  /** Điều kiện về cách viết code: [biểu thức kiểm tra, lời nhắc khi chưa đạt] */
  rules?: [string, string][];
  /** Vào ra bằng tệp, ví dụ 'BAI1' cho BAI1.INP và BAI1.OUT */
  file?: string;
}

function defaultStarter({ fn, sol }: ProgramSpec): string {
  const name = fn?.[0][0].match(/^\w+/)?.[0];
  const header = name && sol.split('\n').find((line) => line.startsWith(`def ${name}(`));
  return header ? `${header}\n    # Viết code ở đây\n    pass\n` : '# Viết chương trình ở đây\n';
}

/** Bài viết code. Test có gợi ý là test ẩn, không có gợi ý là ví dụ hiện trong đề. */
export function prog(
  id: string,
  concept: string,
  title: string,
  prompt: string,
  why: string,
  spec: ProgramSpec,
): CodeBossExercise {
  const isFunction = Boolean(spec.fn);
  const toCase = ([input, expected, hintVi]: TestSpec, i: number): BossTestCase => ({
    id: `${id}-t${i + 1}`,
    label: isFunction ? `${input} → ${expected}` : `Ví dụ ${i + 1}`,
    ...(isFunction ? { callExpr: input, expectedReturnRepr: expected } : { stdin: input, expectedStdout: expected }),
    ...(hintVi ? { isHidden: true, hintVi } : {}),
  });
  const toLarge = ([input, expected, hintVi]: LargeTestSpec, i: number): BossTestCase => {
    const test: BossTestCase = { id: `${id}-t${i + 1}`, label: 'Dữ liệu lớn', isHidden: true, hintVi, isLarge: true };
    const fields = isFunction ? ['callExpr', 'expectedReturnRepr'] : ['stdin', 'expectedStdout'];
    [input, expected].forEach((data, k) => {
      const get = typeof data === 'function' ? data : () => data;
      Object.defineProperty(test, fields[k], { get, enumerable: true });
    });
    return test;
  };
  const toGiven = ([values, expected]: [Record<string, number | string>, string], i: number): BossTestCase => {
    const given = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, JSON.stringify(value)]));
    const change = Object.entries(given).map(([name, value]) => `${name} = ${value}`).join(', ');
    return {
      id: `${id}-g${i + 1}`,
      label: `Khi ${change}`,
      expectedStdout: expected,
      given,
      isHidden: true,
      hintVi: `Khi đổi thành ${change} thì kết quả phải đổi theo. Hãy giữ tên biến và tính từ biến, đừng gõ sẵn kết quả.`,
    };
  };
  const toFinal = ([variable, expected]: [string, string], i: number): BossTestCase => ({
    id: `${id}-v${i + 1}`,
    label: `Khi chạy xong, ${variable} là ${expected}`,
    callExpr: variable,
    expectedReturnRepr: expected,
    isHidden: true,
    hintVi: `Chương trình phải đổi giá trị của ${variable}, không chỉ đổi cách in.`,
  });
  const normal = spec.fn ?? spec.io ?? [];
  return {
    id,
    type: 'code_boss',
    conceptTag: concept,
    title,
    prompt,
    requirements: spec.reqs ?? [],
    starterCode: spec.start ?? defaultStarter(spec),
    solutionCode: spec.sol,
    hints: spec.hints,
    testCases: [
      ...normal.map(toCase),
      ...(spec.given ?? []).map(toGiven),
      ...(spec.final ?? []).map(toFinal),
      ...(spec.large ?? []).map((t, i) => toLarge(t, normal.length + i)),
    ],
    mustUse: spec.mustUse,
    ...(spec.rules ? { codeRules: spec.rules.map(([check, message]): CodeRule => ({ check, message })) } : {}),
    ...(spec.file ? { ioFile: spec.file } : {}),
    explanationVi: why,
  };
}

/** Gắn mức độ cho một nhóm câu */
export function level<T extends Exercise>(value: ExerciseLevel, exercises: T[]): T[] {
  return exercises.map((ex) => ({ ...ex, level: value }));
}
