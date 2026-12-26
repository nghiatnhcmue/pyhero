/** Kiểm tra phần "xem code chạy từng dòng" trên mọi câu hỏi có code, bằng Python thật */
import { gradeExercise } from '../src/lib/engine/grader.ts';
import { programsToWatch, testProgram, type Program } from '../src/lib/engine/programs.ts';
import { expandTrace, screenParts, type Trace } from '../src/lib/trace.ts';
import { stepStory } from '../src/lib/traceStory.ts';
import type { Exercise } from '../src/types/curriculum.ts';
import { callPython, RUNTIME } from './python.ts';

interface Job {
  id: string;
  program: Program;
  /** Kết quả phải in ra, nếu biết chắc */
  expected?: string;
}

function jobsOf(ex: Exercise): Job[] {
  if (ex.type === 'code_boss') {
    const test = ex.testCases.find((t) => !t.isHidden && !t.isLarge) ?? ex.testCases[0];
    return [{ id: ex.id, program: testProgram(ex, ex.solutionCode, test), expected: test.expectedStdout }];
  }
  const programs = programsToWatch(ex, { type: 'token_build', tokens: [] }, true);
  const answer = ex.type === 'predict_output' ? gradeExercise(ex, { type: ex.type, selectedIndex: 0 }).correctDisplay : undefined;
  // "Lỗi NameError" là cách ghi trong phương án, màn hình thật in ra thông báo lỗi
  const expected = answer && /(?:^|\n)Lỗi \w+$/.test(answer) ? undefined : answer;
  return programs.map((program) => ({ id: `${ex.id} (${program.label})`, program, expected }));
}

const lines = (text: string) => text.split('\n').map((l) => l.trimEnd()).join('\n').trimEnd();

function problemsOf({ program, expected }: Job, trace: Trace): string[] {
  const problems: string[] = [];
  if (trace.steps.length === 0 && !trace.error) problems.push('không có bước nào');
  const states = expandTrace(trace);
  const last = states.at(-1);
  if (last && last.stdout !== trace.out && !trace.truncated && !trace.error) problems.push('bước cuối chưa hiện hết màn hình');
  const screen = screenParts({ stdout: trace.out, typed: trace.typed ?? [] });
  const printed = program.ioFile ? (trace.file ?? '') : screen.flatMap((part) => (part.typed ? [] : part.text)).join('');
  if (expected !== undefined && !trace.truncated && lines(printed) !== lines(expected)) {
    problems.push(`in ra ${JSON.stringify(printed)}, đáp án là ${JSON.stringify(expected)}`);
  }
  states.forEach((_, i) => {
    const story = stepStory(program.code, states, i);
    if (!/^[^\s].*\.$/s.test(story) || /undefined|NaN|\[object|\bnull\b/.test(story)) {
      problems.push(`bước ${i + 1} kể: ${JSON.stringify(story)}`);
    }
  });
  return problems;
}

const PARTS = 6;

/** Trả về các chỗ hỏng, mỗi chỗ một dòng */
export async function checkStepViews(exercises: readonly Exercise[]): Promise<string[]> {
  const jobs = exercises.flatMap(jobsOf);
  const parts = Array.from({ length: PARTS }, (_, k) => jobs.filter((_, i) => i % PARTS === k));
  const found = await Promise.all(
    parts.map(async (part) => {
      const traces = await callPython<Trace[]>('trace_runner.py', { runtime: RUNTIME, programs: part.map((j) => j.program) });
      return part.flatMap((job, i) => problemsOf(job, traces[i]).map((p) => `${job.id}: ${p}`));
    }),
  );
  return found.flat();
}
