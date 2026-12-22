export type ExerciseType =
  | 'fill_blank_choice'
  | 'predict_output'
  | 'parsons_order'
  | 'fix_bug'
  | 'token_build'
  | 'multiple_choice'
  | 'code_boss';

/** Mức độ trong phạm vi một chương, dùng để lọc và giao bài */
export type ExerciseLevel = 1 | 2 | 3 | 4 | 5;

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

/**
 * Cách script kiểm định dựng lại chương trình hoàn chỉnh quanh một đoạn code mẫu.
 * Không hiển thị cho học sinh.
 */
export interface VerifyContext {
  /** Code chạy trước đoạn mẫu (ví dụ khai báo biến có sẵn) */
  before?: string;
  /** Code chạy sau đoạn mẫu (ví dụ in kết quả để so sánh) */
  after?: string;
  /** Dữ liệu cấp cho input(), mỗi dòng một giá trị */
  stdin?: string;
}

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  /** Mã khái niệm có nhãn trong conceptLabels.ts, hoặc ghi thẳng tên khái niệm bằng tiếng Việt */
  conceptTag: string;
  prompt: string;
  explanationVi: string;
  /** Bỏ trống thì suy ra từ loại chặng chứa câu này */
  level?: ExerciseLevel;
}

export interface FillBlankChoiceExercise extends BaseExercise {
  type: 'fill_blank_choice';
  codeFilename?: string;
  /** Sử dụng {{0}} (hoặc thêm {{1}}) làm vị trí ô trống cần điền */
  codeTemplate: string;
  blanksCount: 1 | 2;
  options: string[];
  correctAnswer: string[];
  verify?: VerifyContext;
  /** Không thể phân biệt phương án bằng cách chạy code (ví dụ câu hỏi khái niệm) */
  skipRunCheck?: boolean;
}

export interface PredictOutputExercise extends BaseExercise {
  type: 'predict_output';
  codeFilename?: string;
  code: string;
  options: string[];
  correctIndex: number;
}

/** Câu hỏi khái niệm, có thể kèm một đoạn code để đọc */
export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple_choice';
  codeFilename?: string;
  code?: string;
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
  /** Các cách sắp xếp khác cũng đúng (ví dụ đổi chỗ hai lệnh gán độc lập) */
  acceptedOrders?: ParsonsSolutionLine[][];
  enableIndent: boolean;
  verifyExpectedStdout?: string;
  verify?: VerifyContext;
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
  /** Output đúng sau khi sửa: phương án đúng phải cho ra kết quả này, phương án sai thì không */
  fixedStdout?: string;
  /**
   * Dùng khi phương án là lời mô tả thay vì một dòng code thay thế:
   * chương trình đầy đủ ứng với từng phương án, cùng thứ tự với fixOptions.
   */
  fixedPrograms?: string[];
}

export interface TokenBuildExercise extends BaseExercise {
  type: 'token_build';
  tokenBank: string[];
  answerTokens: string[];
  /** Các cách ghép khác có cùng ý nghĩa (ví dụ đổi vế của and) */
  acceptedAnswers?: string[][];
}

export interface BossTestCase {
  id: string;
  label: string;
  stdin?: string;
  callExpr?: string;
  expectedStdout?: string;
  expectedReturnRepr?: string;
  isHidden?: boolean;
  /** Với test ẩn: gợi ý hướng kiểm tra lại, không tiết lộ dữ liệu test */
  hintVi?: string;
  /** Dữ liệu lớn: quá thời gian ở đây nghĩa là thuật toán chậm, không phải lặp vô hạn */
  isLarge?: boolean;
  /** Điểm của test khi thi Đội tuyển. Không ghi thì các test bằng điểm nhau. */
  points?: number;
  /** Chạy lại với giá trị khác cho các biến đề cho sẵn: tên biến và giá trị viết theo cú pháp Python */
  given?: Record<string, string>;
}

/** Điều kiện về cách viết code trong đề, kiểm trên cây cú pháp vì kết quả in ra không cho biết */
export interface CodeRule {
  /** Biểu thức Python gọi các hàm của lớp CodeFacts trong pyhero-runtime.py, ví dụ calls('print') == 1 */
  check: string;
  /** Lời nhắc khi bài làm chưa đáp ứng */
  message: string;
}

/** Cấu trúc bắt buộc xuất hiện trong bài làm, kiểm bằng cây cú pháp (ast) của Python */
export type RequiredConstruct = 'for' | 'while' | 'if' | 'try' | 'return' | 'import';

/** Bài viết code chấm tự động: dùng cho Ải Boss, chặng Thực hành và Kho bài tập */
export interface CodeBossExercise extends BaseExercise {
  type: 'code_boss';
  title: string;
  requirements: string[];
  starterCode: string;
  solutionCode: string;
  hints: string[];
  testCases: BossTestCase[];
  mustUse?: RequiredConstruct[];
  codeRules?: CodeRule[];
  /** Vào ra bằng tệp: BAI1 nghĩa là đọc BAI1.INP và ghi BAI1.OUT. stdin của test là nội dung tệp vào. */
  ioFile?: string;
}

export type Exercise =
  | FillBlankChoiceExercise
  | PredictOutputExercise
  | ParsonsOrderExercise
  | FixBugExercise
  | TokenBuildExercise
  | MultipleChoiceExercise
  | CodeBossExercise;

/** lab: viết code có hướng dẫn. extra: luyện thêm. Hai loại này không bắt buộc để mở Boss. */
export type NodeKind = 'concept' | 'practice' | 'bug_hunter' | 'review' | 'lab' | 'extra' | 'boss';

export interface LessonNode {
  id: string;
  unitId: string;
  index: number;
  title: string;
  subtitle: string;
  kind: NodeKind;
  xpReward: number;
  /** Thẻ sổ tay học trước khi vào câu hỏi */
  introCardIds?: string[];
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
  /** Ít nhất 4 thẻ */
  handbook: HandbookCard[];
  /** Theo thứ tự trên bản đồ, chặng cuối luôn là Boss */
  nodes: LessonNode[];
}
