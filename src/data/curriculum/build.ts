/**
 * Hàm dựng câu hỏi gọn cho học liệu.
 *
 * Quy ước: trong danh sách lựa chọn, phương án ĐẦU TIÊN luôn là đáp án đúng.
 * Thứ tự hiển thị được trộn lại mỗi lượt học (shuffle.ts).
 */
import type {
  BossTestCase,
  CodeBossExercise,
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
type TestSpec = [string, string, string?];

interface ProgramSpec {
  /** Chương trình đọc input() và in ra màn hình */
  io?: TestSpec[];
  /** Hàm: cột đầu là lời gọi, cột hai là repr của giá trị trả về */
  fn?: TestSpec[];
  /** Test dữ liệu lớn, luôn chạy sau cùng */
  large?: TestSpec[];
  reqs?: string[];
  /** Bỏ trống thì code khởi đầu chỉ có dòng def (bài viết hàm) hoặc một dòng chú thích */
  start?: string;
  sol: string;
  hints: string[];
  mustUse?: RequiredConstruct[];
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
  const toCase = ([input, expected, hintVi]: TestSpec, i: number, isLarge = false): BossTestCase => ({
    id: `${id}-t${i + 1}`,
    label: isFunction ? `${input} → ${expected}` : `Ví dụ ${i + 1}`,
    ...(isFunction ? { callExpr: input, expectedReturnRepr: expected } : { stdin: input, expectedStdout: expected }),
    ...(hintVi ? { isHidden: true, hintVi } : {}),
    ...(isLarge ? { isLarge: true } : {}),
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
      ...normal.map((t, i) => toCase(t, i)),
      ...(spec.large ?? []).map((t, i) => toCase(t, normal.length + i, true)),
    ],
    mustUse: spec.mustUse,
    ...(spec.file ? { ioFile: spec.file } : {}),
    explanationVi: why,
  };
}

/** Gắn mức độ cho một nhóm câu */
export function level<T extends Exercise>(value: ExerciseLevel, exercises: T[]): T[] {
  return exercises.map((ex) => ({ ...ex, level: value }));
}
