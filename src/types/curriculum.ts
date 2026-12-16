export type ExerciseType =
  | 'fill_blank_choice'
  | 'predict_output'
  | 'parsons_order'
  | 'fix_bug'
  | 'token_build'
  | 'code_boss';

export interface HandbookCard {
  id: string;
  title: string;
  badge: string;
  explanation: string;
  codeFilename: string;
  code: string;
  expectedOutput: string;
  tip: string;
}

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  conceptTag: string;
  prompt: string;
  explanationVi: string;
}

export interface FillBlankChoiceExercise extends BaseExercise {
  type: 'fill_blank_choice';
  codeFilename?: string;
  /** Sử dụng {{0}} (hoặc thêm {{1}}) làm vị trí ô trống cần điền */
  codeTemplate: string;
  blanksCount: 1 | 2;
  options: string[];
  correctAnswer: string[];
}

export interface PredictOutputExercise extends BaseExercise {
  type: 'predict_output';
  codeFilename?: string;
  code: string;
  options: string[];
  correctIndex: number;
}

export interface ParsonsLine {
  id: string;
  text: string;
}

export interface ParsonsSolutionLine {
  id: string;
  /** 0 = 0 dấu cách, 1 = 4 dấu cách, 2 = 8 dấu cách */
  indent: 0 | 1 | 2;
}

export interface ParsonsOrderExercise extends BaseExercise {
  type: 'parsons_order';
  linesPool: ParsonsLine[];
  solution: ParsonsSolutionLine[];
  enableIndent: boolean;
  verifyExpectedStdout?: string;
}

export interface FixBugExercise extends BaseExercise {
  type: 'fix_bug';
  codeFilename?: string;
  buggyLines: string[];
  tracebackRaw: string;
  tracebackVi: string;
  /** Số dòng bị lỗi (bắt đầu từ 1) */
  buggyLineNumber: number;
  fixOptions: string[];
  correctFixIndex: number;
}

export interface TokenBuildExercise extends BaseExercise {
  type: 'token_build';
  tokenBank: string[];
  answerTokens: string[];
}

export interface BossTestCase {
  id: string;
  label: string;
  stdin?: string;
  callExpr?: string;
  expectedStdout?: string;
  expectedReturnRepr?: string;
  isHidden?: boolean;
}

export interface CodeBossExercise extends BaseExercise {
  type: 'code_boss';
  title: string;
  requirements: string[];
  starterCode: string;
  solutionCode: string;
  hints: [string, string];
  testCases: BossTestCase[];
}

export type Exercise =
  | FillBlankChoiceExercise
  | PredictOutputExercise
  | ParsonsOrderExercise
  | FixBugExercise
  | TokenBuildExercise
  | CodeBossExercise;

export type NodeKind = 'concept' | 'practice' | 'bug_hunter' | 'review' | 'boss';

export interface LessonNode {
  id: string;
  unitId: string;
  index: number;
  title: string;
  subtitle: string;
  kind: NodeKind;
  xpReward: number;
  exercises: Exercise[];
}

export interface UnitTheme {
  accentHex: string;
  bgClass: string;
  borderClass: string;
  badgeClass: string;
}

export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  tinHoc10Ref: string;
  theme: UnitTheme;
  iconName: string;
  handbook: [HandbookCard, HandbookCard, HandbookCard, HandbookCard];
  nodes: [LessonNode, LessonNode, LessonNode, LessonNode, LessonNode];
}
