/** Kiểm tra Phòng thí nghiệm thuật toán bằng Python thật: kết quả đúng, đếm đúng dòng, đủ ngắn để xem từng bước */
import { LAB_ALGORITHMS, LAB_GROUPS } from '../src/data/lab/algorithms.ts';
import { LAB_RACES } from '../src/data/lab/races.ts';
import type { LabData } from '../src/data/lab/types.ts';
import { countLine, counterLines, edgesOf, lookOf, readData, textsOf } from '../src/lib/lab/input.ts';
import { expandTrace, type Trace } from '../src/lib/trace.ts';
import { stepStory } from '../src/lib/traceStory.ts';
import { runPythonBatch, UNWANTED_WORDING } from './curriculumChecks.ts';
import { callPython, RUNTIME } from './python.ts';

const sum = (list: number[]) => list.reduce((s, x) => s + x, 0);
const list = (values: Array<number | string>) => `[${values.join(', ')}]`;
const upTo = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);

/** Kết quả đúng, tính bằng một cách khác hẳn với đoạn code đang xem */
const ANSWERS: Record<string, (d: any) => string> = {
  max: ({ a }) => String(Math.max(...a)),
  palindrome: ({ s }) => ([...s].reverse().join('') === s ? 'True' : 'False'),
  linear: ({ a, x }) => String(a.indexOf(x)),
  // Có nhiều số bằng nhau thì vị trí nào cũng đúng, xem isRight
  binary: ({ a, x }) => String(a.indexOf(x)),
  'two-pointers': () => '',
  'prefix-sum': ({ a, l, r }) => String(sum(a.slice(l, r + 1))),
  bubble: ({ a }) => list([...a].sort((x, y) => x - y)),
  selection: ({ a }) => list([...a].sort((x, y) => x - y)),
  insertion: ({ a }) => list([...a].sort((x, y) => x - y)),
  merge: ({ a }) => list([...a].sort((x, y) => x - y)),
  'to-binary': ({ n }) => n.toString(2),
  euclid: ({ a, b }) => String(Math.max(...upTo(Math.min(a, b)).slice(1).filter((d) => a % d === 0 && b % d === 0))),
  sieve: ({ n }) => upTo(n).filter((k) => k > 1 && !upTo(k - 1).slice(2).some((d) => k % d === 0)).join(' '),
  fib: ({ n }) => String(Math.round(((1 + Math.sqrt(5)) / 2) ** n / Math.sqrt(5))),
  hanoi: ({ n }) => list(upTo(n).slice(1).reverse()),
  brackets: ({ s }) => {
    let left = s;
    for (let old = ''; old !== left; ) [old, left] = [left, left.replace(/\(\)|\[\]|\{\}/g, '')];
    return left === '' ? 'True' : 'False';
  },
  bfs: ({ canh }) => {
    // Nới dần khoảng cách qua từng cạnh cho tới khi không đổi nữa
    const far = new Map([['A', 0]]);
    for (let changed = true; changed; ) {
      changed = false;
      for (const [x, y] of edgesOf(canh).flatMap(([p, q]) => [[p, q], [q, p]])) {
        if (far.has(x) && far.get(x)! + 1 < (far.get(y) ?? Infinity)) {
          far.set(y, far.get(x)! + 1);
          changed = true;
        }
      }
    }
    return [...far].sort().map((e) => e.join(':')).join(' ');
  },
  coins: ({ xu, x }) => {
    const best = (left: number): number => (left === 0 ? 0 : Math.min(99, ...xu.filter((c: number) => c <= left).map((c: number) => 1 + best(left - c))));
    return String(best(x));
  },
};

function isRight(id: string, data: any, out: string): boolean {
  const { a, x } = data;
  if (id === 'binary') return out === '-1' ? !a.includes(x) : a[Number(out)] === x;
  if (id === 'two-pointers') {
    if (out === 'None') return !a.some((p: number, i: number) => a.some((q: number, j: number) => i < j && p + q === x));
    const [p, q] = out.match(/\d+/g)!.map(Number);
    return p + q === x && a.indexOf(p) >= 0 && a.lastIndexOf(q) > a.indexOf(p);
  }
  if (id === 'bfs') return [...out.matchAll(/'(\w)': (\d+)/g)].map((m) => `${m[1]}:${m[2]}`).sort().join(' ') === ANSWERS.bfs(data);
  return out === ANSWERS[id](data);
}

/** Bộ sinh số cố định, để lần nào cũng thử đúng những bộ dữ liệu đó */
function seeded(seed: number) {
  let s = seed;
  return (min: number, max: number) => {
    s = (s * 48271) % 2147483647;
    return min + (s % (max - min + 1));
  };
}

const RANDOM_TRIES = 25;
/** Bộ xem từng bước chỉ ghi lại chừng này bước */
const MAX_STEPS = 400;

/** Dữ liệu to nhất người học có thể nhập, để chắc là vẫn xem hết được */
const LARGEST: Record<string, LabData[]> = {
  max: [{ a: [1, 2, 3, 4, 5, 6, 7, 8, 9] }],
  palindrome: [{ s: 'abcdeffedcba' }],
  linear: [{ a: [1, 2, 3, 4, 5, 6, 7, 8, 9], x: 0 }],
  binary: [{ a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], x: 99 }],
  'two-pointers': [{ a: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], x: 198 }],
  bubble: [{ a: [9, 8, 7, 6, 5, 4, 3, 2, 1] }],
  selection: [{ a: [9, 8, 7, 6, 5, 4, 3, 2, 1] }],
  insertion: [{ a: [9, 8, 7, 6, 5, 4, 3, 2, 1] }],
  merge: [{ a: [31, 8, 22, 45, 3, 17, 39, 12] }],
  'to-binary': [{ n: 9999 }],
  euclid: [{ a: 514229, b: 832040 }],
  sieve: [{ n: 40 }],
  fib: [{ n: 7 }, { n: 0 }],
  hanoi: [{ n: 4 }],
  brackets: [{ s: '(((((())))))' }, { s: ')' }],
  bfs: [{ canh: 'AB AC AD AE AF AG AH BC BD BE BF BG BH' }, { canh: 'AB CD' }],
  coins: [{ xu: [1, 2, 3, 4], x: 15 }, { xu: [7], x: 5 }],
};

export async function findLabProblems(): Promise<string[]> {
  const problems: string[] = [];
  const ids = LAB_ALGORITHMS.map((a) => a.id);
  if (new Set(ids).size !== ids.length) problems.push('Phòng thí nghiệm: trùng mã thuật toán');
  if (UNWANTED_WORDING.test(JSON.stringify([LAB_GROUPS, LAB_RACES]))) problems.push('Phòng thí nghiệm: dùng từ không nên có');

  const jobs = LAB_ALGORITHMS.flatMap((algorithm, k) => {
    const pick = seeded(k + 7);
    const all = [
      algorithm.start,
      ...(algorithm.presets ?? []).map((p) => p.data),
      ...(LARGEST[algorithm.id] ?? []),
      ...Array.from({ length: RANDOM_TRIES }, () => algorithm.random(pick)),
    ];
    return all.map((data) => ({ algorithm, data, code: algorithm.code(data), name: `${algorithm.id} ${JSON.stringify(data)}` }));
  });
  const traces = await callPython<Trace[]>('trace_runner.py', { runtime: RUNTIME, programs: jobs.map(({ code }) => ({ code })) });

  jobs.forEach(({ algorithm, data, code, name }, i) => {
    const trace = traces[i];
    const read = readData(algorithm, textsOf(algorithm, data));
    if ('error' in read) return void problems.push(`${name}: ô nhập không nhận: ${read.error}`);
    if (JSON.stringify(read.data) !== JSON.stringify(data)) problems.push(`${name}: gõ lại thì ra ${JSON.stringify(read.data)}`);
    if (trace.error || trace.truncated || trace.steps.length > MAX_STEPS) {
      return void problems.push(`${name}: ${trace.error?.text ?? `quá ${MAX_STEPS} bước`}`);
    }
    if (!isRight(algorithm.id, data, trace.out.trim())) problems.push(`${name}: in ra ${JSON.stringify(trace.out)}`);
    for (const { label, line } of counterLines(algorithm, code)) if (line === 0) problems.push(`${name}: không thấy dòng để đếm "${label}"`);
    const look = lookOf(algorithm, data);
    const names = new Set(expandTrace(trace).flatMap((s) => s.frames.flatMap((f) => [...f.vars.keys()])));
    for (const v of [...(look.bars ?? []), ...(look.stacks ?? []), ...(look.hide ?? []), ...Object.keys(look.pointers ?? {})]) {
      if (!names.has(v)) problems.push(`${name}: không có biến ${v} để vẽ`);
    }
    const states = expandTrace(trace);
    states.forEach((_, at) => {
      const story = stepStory(code, states, at);
      if (!/^[^\s].*\.$/s.test(story) || /undefined|NaN|\[object|\bnull\b/.test(story)) problems.push(`${name}: bước ${at + 1} kể ${JSON.stringify(story)}`);
    });
  });

  // Mới mở ra mà thử thách đã xong thì không còn gì để thử
  for (const algorithm of LAB_ALGORITHMS) {
    const i = jobs.findIndex((j) => j.algorithm === algorithm);
    const states = expandTrace(traces[i]);
    const counts = counterLines(algorithm, jobs[i].code).map((c) => countLine(states, c.line));
    if (algorithm.challenge.done(algorithm.start, counts, traces[i].out)) problems.push(`${algorithm.id}: thử thách đạt ngay với dữ liệu ban đầu`);
  }

  const results = await runPythonBatch(LAB_RACES.map((r) => ({ code: r.code, stdin: `${r.sizes.join(' ')}\n`, trusted: true })));
  LAB_RACES.forEach((race, i) => {
    const rows = results[i].stdout.trim().split('\n').map((l) => l.split(' ').map(Number));
    const bad = !results[i].ok || rows.length !== race.sizes.length || rows.some((r, k) => r[0] !== race.sizes[k] || r.length !== race.runners.length + 1);
    if (bad) problems.push(`so tài ${race.id}: ${results[i].errorRaw || results[i].stdout.slice(0, 200)}`);
    if (race.runners.length > 3) problems.push(`so tài ${race.id}: quá 3 đường trên một biểu đồ`);
    for (const r of race.runners) if (r.algorithm && !ids.includes(r.algorithm)) problems.push(`so tài ${race.id}: không có thuật toán ${r.algorithm}`);
    for (const zoom of race.zooms) if (race.sizes.filter((n) => n <= zoom).length < 4) problems.push(`so tài ${race.id}: mức ${zoom} có quá ít điểm`);
    if (race.zooms[race.zooms.length - 1] < Math.max(...race.sizes)) problems.push(`so tài ${race.id}: không mức nào thấy hết`);
  });
  return problems;
}
