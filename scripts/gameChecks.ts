/** Kiểm dữ liệu của trò chơi, thẻ ghi nhớ, bảng theo dõi biến và video bằng Python thật. */
import { FLASHCARDS } from '../src/data/cards/index.ts';
import { UNIT_IDS } from '../src/data/curriculum/unitIds.ts';
import { BOSSES } from '../src/data/games/bosses.ts';
import { ROBOT_CHAPTERS, ROBOT_LEVELS, type RobotLevel } from '../src/data/games/robotLevels.ts';
import { TRACE_TABLES } from '../src/data/practice/traceTables.ts';
import { VIDEO_LESSONS } from '../src/data/videos/index.ts';
import { YOUTUBE_VIDEOS } from '../src/data/videos/youtube.ts';
import { GAMES } from '../src/lib/games/catalog.ts';
import {
  bibiModule,
  countCodeLines,
  judgeRobotRun,
  missesFunction,
  parseRobotMap,
  replayRobot,
  robotProgram,
  type RobotVerdict,
} from '../src/lib/games/robot.ts';
import { PRACTICES } from '../src/lib/practice/catalog.ts';
import { cellMistake, cellsToFill, traceRows } from '../src/lib/practice/traceTable.ts';
import { valueText } from '../src/lib/trace.ts';
import { buildTimeline } from '../src/lib/video/timeline.ts';
import { runPythonBatch, UNWANTED_WORDING } from './curriculumChecks.ts';
import type { recordTraces } from './traces.ts';

type Traces = Awaited<ReturnType<typeof recordTraces>>;

/** Chạy từng chương trình trên mọi sân của màn chơi, trả về phán quyết của từng sân */
export async function runRobotPrograms(jobs: Array<{ level: RobotLevel; code: string }>): Promise<RobotVerdict[][]> {
  const tasks = jobs.flatMap(({ level, code }) =>
    level.maps.map((rows) => ({
      code: robotProgram(code),
      // Bibi có pin nên vòng lặp nào cũng dừng, không cần giới hạn số bước
      trusted: true,
      virtualFiles: { 'bibi.py': bibiModule(parseRobotMap(rows, level.dir)) },
    })),
  );
  const results = await runPythonBatch(tasks);
  let next = 0;
  return jobs.map(({ level }) =>
    level.maps.map((rows, i) => {
      const res = results[next++];
      const map = parseRobotMap(rows, level.dir);
      const verdict = judgeRobotRun(level, i, map, replayRobot(map, res.stdout));
      const crashed = !res.ok && !/BibiDung/.test(res.errorRaw);
      return crashed ? { won: false, message: res.halted ? 'chạy không dừng' : res.errorRaw } : verdict;
    }),
  );
}

export async function findRobotProblems(levels: RobotLevel[] = ROBOT_LEVELS): Promise<string[]> {
  const problems: string[] = [];
  const seen = new Set<string>();
  let chapter = 0;
  for (const level of levels) {
    const say = (msg: string) => problems.push(`${level.id}: ${msg}`);
    if (seen.has(level.id)) say('trùng mã');
    seen.add(level.id);
    if (!ROBOT_CHAPTERS[level.chapter]) say('không có chương này');
    if (level.chapter < chapter) say('màn không xếp theo chương');
    chapter = level.chapter;
    if (countCodeLines(level.solution) > level.best) say(`lời giải dài ${countCodeLines(level.solution)} dòng, quá mức 3 sao`);
    if (missesFunction(level, level.solution)) say('màn cần def nhưng lời giải không có');
    if (level.prints && level.prints.length !== level.maps.length) say('thiếu đáp số cho một sân');
    level.maps.forEach((rows, i) => {
      const flat = rows.join('');
      if (new Set(rows.map((r) => r.length)).size > 1) say(`sân ${i + 1} có hàng dài ngắn khác nhau`);
      if (flat.split('B').length !== 2) say(`sân ${i + 1} phải có đúng một chỗ xuất phát`);
      if (flat.split('F').length > 2) say(`sân ${i + 1} có quá một lá cờ`);
      if (!/[F*]/.test(flat)) say(`sân ${i + 1} không có mục tiêu`);
    });
  }

  const solved = await runRobotPrograms(levels.map((level) => ({ level, code: level.solution })));
  const idle = await runRobotPrograms(levels.map((level) => ({ level, code: level.starter ?? '' })));
  levels.forEach((level, i) => {
    solved[i].forEach((v, m) => {
      if (!v.won) problems.push(`${level.id}: lời giải trượt ở sân ${m + 1}: ${v.message}`);
    });
    if (idle[i].every((v) => v.won)) problems.push(`${level.id}: chưa viết gì đã thắng`);
  });
  return problems;
}

const CARD_IMPORTS = 'import bisect, collections, heapq, itertools, math, random';

export async function findCardProblems(): Promise<string[]> {
  const problems: string[] = [];
  const fronts = new Set<string>();
  for (const unitId of UNIT_IDS) {
    const count = FLASHCARDS.filter((c) => c.unitId === unitId).length;
    if (count < 12) problems.push(`${unitId}: mới có ${count} thẻ, cần ít nhất 12`);
  }
  for (const card of FLASHCARDS) {
    if (!card.front.trim() || !card.back.trim()) problems.push(`${card.id}: có mặt trống`);
    if (card.back.length > 110) problems.push(`${card.id}: mặt sau dài ${card.back.length} ký tự`);
    if (fronts.has(card.front)) problems.push(`${card.id}: mặt trước trùng với thẻ khác`);
    fronts.add(card.front);
  }
  const values = FLASHCARDS.filter((c) => c.kind === 'value');
  const results = await runPythonBatch(
    values.map((card) => {
      const lines = card.front.split('\n');
      const last = lines.pop()!;
      return { code: [CARD_IMPORTS, ...lines, `print(repr(${last}))`].join('\n'), trusted: true };
    }),
  );
  results.forEach((res, i) => {
    const got = res.ok ? res.stdout.trim() : res.errorRaw;
    if (got !== values[i].back) problems.push(`${values[i].id}: mặt sau ghi ${values[i].back}, Python cho ${got}`);
  });
  return problems;
}

export function findTraceTableProblems(traces: Traces): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const unitId of UNIT_IDS) {
    if (!TRACE_TABLES.some((t) => t.unitId === unitId)) problems.push(`${unitId}: chưa có bảng nào`);
  }
  for (const table of TRACE_TABLES) {
    const say = (msg: string) => problems.push(`${table.id}: ${msg}`);
    if (seen.has(table.id)) say('trùng mã');
    seen.add(table.id);
    if (!table.id.startsWith(`t${table.unitId.slice(5)}-`)) say('mã không khớp Unit');
    if (traces[table.id].error) say(`code báo lỗi: ${traces[table.id].error!.text}`);
    const rows = traceRows(table, traces[table.id]);
    if (rows.length > 14) say(`bảng dài ${rows.length} hàng`);
    if (cellsToFill(rows) < 3) say('quá ít ô phải điền');
    // Nhánh if không được chọn thì không có hàng, đó là chủ ý của bảng
    const lines = table.code.split('\n');
    for (const line of table.at) if (!lines[line - 1]?.trim()) say(`code không có dòng ${line}`);
    for (const name of table.watch) {
      if (rows.every((r) => r.cells.find((c) => c.name === name)!.value === null)) say(`cột ${name} luôn trống`);
    }
    for (const { value } of rows.flatMap((r) => r.cells)) {
      if (value !== null && cellMistake(value, valueText(value)) !== null) say(`gõ đúng ${valueText(value)} mà bị chấm sai`);
    }
  }
  return problems;
}

/** Câu dài hơn thì phụ đề chiếm quá nhiều chỗ trên điện thoại */
const MAX_CAPTION = 190;

export async function findVideoProblems(traces: Traces): Promise<string[]> {
  const problems: string[] = [];
  const count = new Map<string, number>();
  for (const unitId of UNIT_IDS) {
    if (!VIDEO_LESSONS.some((v) => v.unitId === unitId)) problems.push(`${unitId}: chưa có video nào`);
  }
  for (const lesson of VIDEO_LESSONS) {
    const say = (msg: string) => problems.push(`${lesson.id}: ${msg}`);
    const unit = lesson.unitId?.slice(5) ?? '0';
    count.set(unit, (count.get(unit) ?? 0) + 1);
    if (lesson.id !== `v${unit}-${count.get(unit)}`) say(`mã phải là v${unit}-${count.get(unit)}`);
    if (lesson.scenes[0].kind !== 'intro' || lesson.scenes.at(-1)!.kind !== 'recap') say('phải mở đầu bằng intro và kết bằng recap');

    const { beats, states } = buildTimeline(lesson, traces);
    for (const beat of beats) if (beat.say.length > MAX_CAPTION) say(`câu dài ${beat.say.length} ký tự: ${beat.say.slice(0, 40)}...`);
    lesson.scenes.forEach((scene, i) => {
      if (scene.kind === 'code') {
        const last = beats.filter((b) => b.scene === i).at(-1)!;
        if (last.typed[1] !== scene.code.length) say(`cảnh ${i} chưa gõ hết code`);
        if (last.step[1] !== states[i]!.length - 1) say(`cảnh ${i} chưa chạy hết code`);
      }
      if (scene.kind === 'quiz') {
        if (scene.options.length !== 4 || new Set(scene.options).size !== 4) say(`cảnh ${i} cần 4 phương án khác nhau`);
        if (!(scene.correct in scene.options)) say(`cảnh ${i} trỏ tới phương án không có`);
        // Các phương án được trộn khi hiện ra
        if (/(phương án|đáp án|cách) (đầu|cuối|thứ|[A-D]\b)/i.test(scene.why)) say(`cảnh ${i} nhắc tới vị trí của phương án`);
      }
    });
  }

  const quizzes = VIDEO_LESSONS.flatMap(({ id, scenes }) =>
    scenes.flatMap((s) => (s.kind === 'quiz' && s.code ? [{ id, code: s.code, answer: s.options[s.correct] }] : [])),
  );
  const results = await runPythonBatch(quizzes.map(({ code }) => ({ code, trusted: true })));
  results.forEach((res, i) => {
    const { id, answer } = quizzes[i];
    const got = res.ok ? res.stdout.trimEnd() : 'Báo lỗi';
    if (got !== answer) problems.push(`${id}: đáp án câu hỏi là ${JSON.stringify(answer)}, Python cho ${JSON.stringify(got)}`);
  });

  const ids = new Set(YOUTUBE_VIDEOS.map((v) => v.id));
  if (ids.size !== YOUTUBE_VIDEOS.length) problems.push('YouTube: có video bị lặp');
  for (const video of YOUTUBE_VIDEOS) {
    if (!/^[\w-]{11}$/.test(video.id)) problems.push(`YouTube ${video.id}: sai mã video`);
    if (!UNIT_IDS.some((id) => id === video.unitId)) problems.push(`YouTube ${video.id}: không có Unit này`);
  }
  return problems;
}

/** Các phần này không đi qua bộ kiểm của bài học và Kho bài */
export function findWordingProblems(): string[] {
  const texts = { FLASHCARDS, BOSSES, ROBOT_LEVELS, TRACE_TABLES, VIDEO_LESSONS, YOUTUBE_VIDEOS, GAMES, PRACTICES };
  return Object.entries(texts).flatMap(([name, data]) => {
    const found = JSON.stringify(data).match(UNWANTED_WORDING);
    return found ? [`${name}: có chữ "${found[0]}"`] : [];
  });
}
