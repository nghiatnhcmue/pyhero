/**
 * Nội dung bài do giáo viên soạn. Cả trình duyệt lẫn máy chủ dùng chung phần kiểm tra này,
 * nên bài sai cấu trúc bị chặn ở máy chủ dù yêu cầu không gửi từ giao diện soạn bài.
 */
import type {
  BossTestCase,
  CodeBossExercise,
  ExerciseLevel,
  MultipleChoiceExercise,
  RequiredConstruct,
} from '../../types/curriculum.ts';

export type TeacherExercise = CodeBossExercise | MultipleChoiceExercise;

export type BankItemStatus = 'private' | 'pending' | 'approved' | 'rejected' | 'archived';

/** Bài trong Kho như người học nhìn thấy */
export interface PublicBankItem {
  id: string;
  unitId: string;
  level: ExerciseLevel;
  authorName: string;
  exercise: TeacherExercise;
}

/** Bài trong danh sách của người soạn hoặc của Admin */
export interface TeacherBankItem extends PublicBankItem {
  status: BankItemStatus;
  /** Đang có một bản đã duyệt hiện trong Kho chung */
  isPublished: boolean;
  reviewNote: string;
  updatedAt: string;
}

export const ITEM_LIMITS = {
  title: 120,
  topic: 60,
  text: 3000,
  code: 8000,
  option: 300,
  testData: 20_000,
  hint: 400,
  hints: 6,
  tests: 20,
} as const;

const CONSTRUCTS: RequiredConstruct[] = ['for', 'while', 'if', 'try', 'return', 'import'];
const DEFAULT_TOPIC = 'Bài thầy cô soạn';

export class ItemContentError extends Error {}

export function isExerciseLevel(value: unknown): value is ExerciseLevel {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5;
}

/** Bỏ các ô phương án để trống mà vẫn giữ đúng đáp án đã đánh dấu */
export function compactOptions(options: string[], correctIndex: number): { options: string[]; correctIndex: number } {
  const filled = options.map((o) => o.trim());
  if (!filled[correctIndex]) throw new ItemContentError('Phương án được đánh dấu đúng đang để trống.');
  return {
    options: filled.filter(Boolean),
    correctIndex: filled.slice(0, correctIndex).filter(Boolean).length,
  };
}

type Raw = Record<string, unknown>;

const isRecord = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

function text(raw: Raw, key: string, label: string, max: number, required = true): string {
  const value = typeof raw[key] === 'string' ? (raw[key] as string).replace(/\r\n/g, '\n') : '';
  if (required && value.trim().length === 0) throw new ItemContentError(`Chưa nhập ${label}.`);
  if (value.length > max) throw new ItemContentError(`Phần ${label} dài quá ${max} ký tự.`);
  return value.trimEnd();
}

function sanitizeTests(raw: unknown): BossTestCase[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new ItemContentError('Bài viết code cần ít nhất 1 test.');
  if (raw.length > ITEM_LIMITS.tests) throw new ItemContentError(`Mỗi bài có tối đa ${ITEM_LIMITS.tests} test.`);
  const tests = raw.map((item, i): BossTestCase => {
    if (!isRecord(item)) throw new ItemContentError(`Test ${i + 1} không hợp lệ.`);
    const name = `của test ${i + 1}`;
    const isCall = typeof item.callExpr === 'string' && item.callExpr.trim() !== '';
    const isHidden = item.isHidden === true;
    const hintVi = text(item, 'hintVi', `gợi ý ${name}`, ITEM_LIMITS.hint, false);
    return {
      id: `t${i + 1}`,
      label: isCall ? String(item.callExpr).trim().slice(0, 200) : `Ví dụ ${i + 1}`,
      ...(isCall
        ? {
            callExpr: text(item, 'callExpr', `lời gọi hàm ${name}`, 2000),
            expectedReturnRepr: text(item, 'expectedReturnRepr', `kết quả ${name}`, ITEM_LIMITS.testData),
          }
        : {
            stdin: text(item, 'stdin', `dữ liệu vào ${name}`, ITEM_LIMITS.testData, false),
            expectedStdout: text(item, 'expectedStdout', `kết quả ${name}`, ITEM_LIMITS.testData),
          }),
      ...(isHidden ? { isHidden } : {}),
      ...(isHidden && hintVi ? { hintVi } : {}),
      ...(item.isLarge === true ? { isLarge: true } : {}),
    };
  });
  if (new Set(tests.map((t) => Boolean(t.callExpr))).size > 1) {
    throw new ItemContentError('Các test của một bài phải cùng kiểu: đều nhập dữ liệu, hoặc đều gọi hàm.');
  }
  if (tests.every((t) => t.isHidden)) {
    throw new ItemContentError('Cần ít nhất 1 test hiện cho học sinh xem làm ví dụ.');
  }
  return tests;
}

/** Trả về bài đã làm sạch: chỉ giữ đúng các trường cho phép. Ném ItemContentError nếu chưa hợp lệ. */
export function sanitizeItemContent(raw: unknown, id: string): TeacherExercise {
  if (!isRecord(raw)) throw new ItemContentError('Nội dung bài không hợp lệ.');
  const base = {
    id,
    conceptTag: text(raw, 'conceptTag', 'chủ đề', ITEM_LIMITS.topic, false) || DEFAULT_TOPIC,
    prompt: text(raw, 'prompt', 'đề bài', ITEM_LIMITS.text),
    explanationVi: text(raw, 'explanationVi', 'giải thích', ITEM_LIMITS.text),
  };

  if (raw.type === 'multiple_choice') {
    const options = Array.isArray(raw.options) ? raw.options.map((o) => String(o ?? '').trim()) : [];
    if (options.length < 2 || options.length > 4) throw new ItemContentError('Câu trắc nghiệm cần 2 đến 4 phương án.');
    if (options.some((o) => o === '')) throw new ItemContentError('Có phương án đang để trống.');
    if (options.some((o) => o.length > ITEM_LIMITS.option)) {
      throw new ItemContentError(`Mỗi phương án dài tối đa ${ITEM_LIMITS.option} ký tự.`);
    }
    if (new Set(options).size !== options.length) throw new ItemContentError('Có hai phương án giống nhau.');
    const correctIndex = Number(raw.correctIndex);
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      throw new ItemContentError('Chưa chọn đáp án đúng.');
    }
    const code = text(raw, 'code', 'đoạn code', ITEM_LIMITS.code, false);
    return { ...base, type: 'multiple_choice', options, correctIndex, ...(code ? { code } : {}) };
  }

  if (raw.type === 'code_boss') {
    const hints = (Array.isArray(raw.hints) ? raw.hints : []).map((h) => String(h ?? '').trim()).filter(Boolean);
    if (hints.length > ITEM_LIMITS.hints) throw new ItemContentError(`Mỗi bài có tối đa ${ITEM_LIMITS.hints} gợi ý.`);
    if (hints.some((h) => h.length > ITEM_LIMITS.hint)) {
      throw new ItemContentError(`Mỗi gợi ý dài tối đa ${ITEM_LIMITS.hint} ký tự.`);
    }
    const mustUse = CONSTRUCTS.filter((c) => Array.isArray(raw.mustUse) && raw.mustUse.includes(c));
    return {
      ...base,
      type: 'code_boss',
      title: text(raw, 'title', 'tên bài', ITEM_LIMITS.title),
      requirements: [],
      starterCode: text(raw, 'starterCode', 'code mẫu', ITEM_LIMITS.code, false),
      solutionCode: text(raw, 'solutionCode', 'lời giải', ITEM_LIMITS.code),
      hints,
      testCases: sanitizeTests(raw.testCases),
      ...(mustUse.length > 0 ? { mustUse } : {}),
    };
  }

  throw new ItemContentError('Loại bài không được hỗ trợ.');
}

/** Tên hiện trong danh sách: bài code có tên riêng, câu hỏi lấy phần đầu của đề */
export function itemTitle(exercise: { type: string; prompt: string; title?: string }): string {
  if (exercise.title) return exercise.title;
  const firstLine = exercise.prompt.split('\n')[0];
  return firstLine.length > 90 ? `${firstLine.slice(0, 88).trimEnd()}…` : firstLine;
}
