import type {
  BossTestCase,
  CodeBossExercise,
  Exercise,
  FillBlankChoiceExercise,
  FixBugExercise,
  ParsonsOrderExercise,
  ParsonsSolutionLine,
  VerifyContext,
} from '../../types/curriculum.ts';
import type { LessonAnswer } from './grader.ts';

/** Một chương trình đầy đủ, chạy được */
export interface Program {
  code: string;
  stdin?: string;
  ioFile?: string;
  given?: Record<string, string>;
  /** Các tệp .py khác đang mở cùng, để lệnh import tìm thấy */
  virtualFiles?: Record<string, string>;
  /** Giữ lại tệp của lần chạy trước, chỉ dùng ở trang Viết code */
  keepFiles?: boolean;
}

export interface LabeledProgram extends Program {
  label: string;
}

function inContext(code: string, ctx: VerifyContext | undefined): Program {
  return { code: [ctx?.before, code, ctx?.after].filter((p) => p !== undefined).join('\n'), stdin: ctx?.stdin };
}

export function filledProgram(ex: FillBlankChoiceExercise, choice: readonly string[]): Program {
  return inContext(ex.codeTemplate.replace(/\{\{(\d+)\}\}/g, (_, i: string) => choice[Number(i)] ?? ''), ex.verify);
}

export function arrangedProgram(ex: ParsonsOrderExercise, lines: readonly ParsonsSolutionLine[]): Program {
  const text = new Map(ex.linesPool.map((l) => [l.id, l.text]));
  return inContext(
    lines.map((l) => '    '.repeat(ex.enableIndent ? l.indent : 0) + (text.get(l.id) ?? '')).join('\n'),
    ex.verify,
  );
}

/** Đoạn code lỗi sau khi sửa theo phương án thứ index */
export function repairedProgram(ex: FixBugExercise, index: number): Program {
  return {
    code:
      ex.fixedPrograms?.[index] ??
      ex.buggyLines.map((line, i) => (i === ex.buggyLineNumber - 1 ? ex.fixOptions[index] : line)).join('\n'),
  };
}

/** Bài làm chạy với dữ liệu của một test. Test gọi hàm thì thêm lời gọi vào cuối. */
export function testProgram(ex: Pick<CodeBossExercise, 'ioFile'>, code: string, test: Partial<BossTestCase>): Program {
  const call = test.callExpr && (test.expectedStdout === undefined ? `print(${test.callExpr})` : test.callExpr);
  return {
    code: call ? `${code.trimEnd()}\n\n${call}` : code,
    stdin: test.stdin,
    ioFile: ex.ioFile,
    given: test.given,
  };
}

/** Các chương trình nên xem lại sau khi trả lời một câu: cách làm của mình nếu sai, rồi tới cách đúng */
export function programsToWatch(ex: Exercise, answer: LessonAnswer, correct: boolean): LabeledProgram[] {
  const compare = (mine: Program | null, right: Program): LabeledProgram[] => [
    ...(correct || !mine ? [] : [{ label: 'Cách của bạn', ...mine }]),
    { label: 'Đáp án', ...right },
  ];
  switch (ex.type) {
    case 'predict_output':
      return [{ label: 'Đoạn code', code: ex.code }];
    case 'multiple_choice':
      return ex.code ? [{ label: 'Đoạn code', code: ex.code }] : [];
    case 'fill_blank_choice':
      return compare(
        answer.type === 'fill_blank_choice' ? filledProgram(ex, answer.selected) : null,
        filledProgram(ex, ex.correctAnswer),
      );
    case 'parsons_order':
      return compare(
        answer.type === 'parsons_order' ? arrangedProgram(ex, answer.lines) : null,
        arrangedProgram(ex, ex.solution),
      );
    case 'fix_bug': {
      const mine = answer.type === 'fix_bug' && answer.selectedFixIndex !== null ? answer.selectedFixIndex : null;
      return [
        { label: 'Trước khi sửa', code: ex.buggyLines.join('\n') },
        ...compare(mine === null ? null : repairedProgram(ex, mine), repairedProgram(ex, ex.correctFixIndex)),
      ];
    }
    case 'token_build':
    case 'code_boss':
      return [];
  }
}
