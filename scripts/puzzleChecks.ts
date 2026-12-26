/** Kiểm tra phần xếp code: cắt lời giải mẫu thành mảnh, ghép lại rồi chạy thật với bộ test của bài */
import { joinPieces, MAX_PIECES, puzzleOf } from '../src/lib/practice/puzzle.ts';
import { isTestCasePassed, runOptionsFor } from '../src/lib/pyodide/pythonRunner.ts';
import type { CodeBossExercise } from '../src/types/curriculum.ts';
import { runPythonBatch } from './curriculumChecks.ts';

export interface PuzzleReport {
  /** Mỗi chỗ hỏng một dòng */
  problems: string[];
  /** Số bài có phần xếp code */
  puzzles: number;
  runs: number;
}

/** testsPerItem: chỉ chạy chừng này test đầu của mỗi bài cho nhanh. Bộ test dữ liệu lớn thì bỏ qua. */
export async function checkPuzzles(exercises: readonly CodeBossExercise[], testsPerItem = Infinity): Promise<PuzzleReport> {
  const problems: string[] = [];
  const jobs = exercises.flatMap((ex) => {
    const pieces = puzzleOf(ex.solutionCode);
    if (!pieces) return [];
    if (pieces.length > MAX_PIECES) problems.push(`${ex.id}: ${pieces.length} mảnh, nhiều hơn ${MAX_PIECES}`);
    if (pieces.some((text) => !text.trim())) problems.push(`${ex.id}: có mảnh trống`);
    return [{ ex, code: joinPieces(pieces), tests: ex.testCases.filter((t) => !t.isLarge).slice(0, testsPerItem) }];
  });
  const results = await runPythonBatch(
    jobs.flatMap(({ ex, code, tests }) =>
      tests.map((test) => ({
        ...runOptionsFor(test),
        code,
        ioFile: ex.ioFile,
        mustUse: ex.mustUse,
        codeRules: ex.codeRules?.map((rule) => rule.check),
        trusted: true,
      })),
    ),
  );
  let at = 0;
  for (const { ex, tests } of jobs) {
    for (const test of tests) {
      const r = results[at++];
      if (!isTestCasePassed(test, r) || r.missingConstructs.length > 0 || r.brokenRules.length > 0) {
        problems.push(`${ex.id}: ghép lại thì không đạt ${test.label} ${r.errorRaw.trim().split('\n').at(-1)}`);
      }
    }
  }
  return { problems, puzzles: jobs.length, runs: results.length };
}
