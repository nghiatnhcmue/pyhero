import path from 'node:path';
import { TRACE_TABLES } from '../src/data/practice/traceTables.ts';
import { VIDEO_LESSONS } from '../src/data/videos/index.ts';
import type { Trace } from '../src/lib/trace.ts';
import { traceId } from '../src/lib/video/timeline.ts';
import { callPython, ROOT, RUNTIME } from './python.ts';

export interface TraceProgram {
  id: string;
  code: string;
  stdin?: string;
  ioFile?: string;
}

/** Ghi lại từng bước chạy của mỗi đoạn code bằng Python thật */
export async function recordTraces(programs: TraceProgram[]): Promise<Record<string, Trace>> {
  const results = await callPython<Array<Trace & { failed?: string }>>(
    'trace_runner.py',
    { runtime: RUNTIME, programs, whole: true },
    // Thứ tự phần tử của set chứa xâu phụ thuộc hạt giống băm, cố định để lần nào cũng ra như nhau
    { PYTHONHASHSEED: '0' },
  );
  return Object.fromEntries(
    programs.map(({ id }, i) => {
      if (results[i].failed) throw new Error(`${id}: ${results[i].failed}`);
      return [id, results[i]];
    }),
  );
}

/** Mỗi đoạn code một dòng, để xem thay đổi trong git cho dễ */
const toJson = (traces: Record<string, Trace>): string =>
  `{\n${Object.entries(traces)
    .map(([id, trace]) => `${JSON.stringify(id)}:${JSON.stringify(trace)}`)
    .join(',\n')}\n}\n`;

const tablePrograms = (): TraceProgram[] => TRACE_TABLES.map(({ id, code }) => ({ id, code }));

const videoPrograms = (): TraceProgram[] =>
  VIDEO_LESSONS.flatMap((lesson) =>
    lesson.scenes.flatMap((scene, i) =>
      scene.kind === 'code'
        ? [{ id: traceId(lesson.id, i), code: scene.code, stdin: scene.stdin, ioFile: scene.ioFile }]
        : [],
    ),
  );

export async function buildAllTraces(): Promise<Array<{ file: string; content: string; count: number }>> {
  const files = [
    { file: path.join(ROOT, 'src/data/practice/tableTraces.json'), programs: tablePrograms() },
    { file: path.join(ROOT, 'src/data/videos/traces.json'), programs: videoPrograms() },
  ];
  return Promise.all(
    files.map(async ({ file, programs }) => ({ file, content: toJson(await recordTraces(programs)), count: programs.length })),
  );
}
