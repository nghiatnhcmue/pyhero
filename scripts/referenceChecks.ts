/** Kiểm tra từ điển lệnh, các lỗi hay gặp và từ tiếng Anh trong Sổ tay bằng Python thật */
import { CURRICULUM_UNITS } from '../src/data/curriculum/index.ts';
import { COMMAND_GROUPS, COMMANDS, COMMON_ERRORS, WORD_GROUPS, WORDS, type WordEntry } from '../src/data/reference/index.ts';
import { runPythonBatch, UNWANTED_WORDING, type PythonTask, type PythonTaskResult } from './curriculumChecks.ts';

const clean = (text: string) => text.replace(/\n+$/, '');
const lastLine = (text: string) => text.trim().split('\n').pop() ?? '';

/** Từ phải có thật ở chỗ gặp, và mỗi nhóm phải đủ phần của nhóm đó */
function wordProblem(w: WordEntry): string | null {
  const shown = [w.word, w.short].some(
    (t) => t && (new RegExp(`(^|[^a-z])${t}`, 'i').test(w.seen) || w.seen.includes(t[0].toUpperCase() + t.slice(1))),
  );
  if (!shown) return 'chỗ gặp không có từ này';
  if (!/^[a-zɑæəɔɛɜɪʊʌŋðθʃʒɡː ˈˌ]+$/.test(w.ipa)) return `phiên âm có ký tự lạ: ${w.ipa}`;
  if ((w.group === 'error' || w.group === 'judge') && !w.say) return 'chưa dịch nghĩa cả dòng';
  return null;
}

export async function findReferenceProblems(): Promise<string[]> {
  const problems: string[] = [];
  const seen = new Set<string>();
  const checkEntry = (kind: string, entry: { id: string; unit?: number }, code: string) => {
    const id = `${kind} ${entry.id}`;
    if (seen.has(id)) problems.push(`${id}: trùng mã`);
    seen.add(id);
    if (entry.unit !== undefined && !CURRICULUM_UNITS.some((u) => u.number === entry.unit)) problems.push(`${id}: không có Unit ${entry.unit}`);
    if (UNWANTED_WORDING.test(JSON.stringify(entry))) problems.push(`${id}: dùng từ không nên có`);
    // Dài hơn thế này thì phải kéo ngang mới đọc hết
    for (const line of code.split('\n')) if (line.length > 62) problems.push(`${id}: dòng quá dài: ${line}`);
  };
  COMMANDS.forEach((c) => checkEntry('lệnh', c, c.code));
  COMMON_ERRORS.forEach((e) => checkEntry('lỗi', e, `${e.bad}\n${e.fixed}`));
  WORDS.forEach((w) => {
    checkEntry('từ', w, w.group === 'error' ? (w.code ?? '') : w.seen);
    const problem = wordProblem(w);
    if (problem) problems.push(`từ ${w.id}: ${problem}`);
  });
  for (const g of WORD_GROUPS) if (!WORDS.some((w) => w.group === g.id)) problems.push(`nhóm từ ${g.id} chưa có từ nào`);
  for (const g of COMMAND_GROUPS) if (!COMMANDS.some((c) => c.group === g.id)) problems.push(`nhóm ${g.id} chưa có lệnh nào`);

  const jobs: Array<{ id: string; task: PythonTask; check: (r: PythonTaskResult) => string | null }> = [
    ...COMMANDS.map((c) => ({
      id: `lệnh ${c.id}`,
      task: { code: c.code, stdin: c.stdin },
      check: (r: PythonTaskResult) =>
        r.ok && clean(r.stdout) === c.output ? null : `in ra ${JSON.stringify(r.stdout || r.errorRaw)}, đang ghi ${JSON.stringify(c.output)}`,
    })),
    ...COMMON_ERRORS.flatMap((e) => [
      {
        id: `lỗi ${e.id} (code sai)`,
        task: { code: e.bad, stdin: e.stdin },
        check: (r: PythonTaskResult) => {
          if (e.type === 'hang') return r.halted ? null : 'chạy xong chứ không lặp mãi';
          if (e.type === 'wrong') {
            if (e.badOutput === e.output) return 'code sai in ra giống code đúng';
            return r.ok && clean(r.stdout) === e.badOutput ? null : `in ra ${JSON.stringify(r.stdout || r.errorRaw)}`;
          }
          const last = lastLine(r.errorRaw);
          return !r.ok && last.startsWith(`${e.type}: `) && last.includes(e.message ?? '') ? null : `báo ${JSON.stringify(last || r.stdout)}`;
        },
      },
      {
        id: `lỗi ${e.id} (đã sửa)`,
        task: { code: e.fixed, stdin: e.stdin },
        check: (r: PythonTaskResult) =>
          r.ok && clean(r.stdout) === e.output ? null : `in ra ${JSON.stringify(r.stdout || r.errorRaw)}`,
      },
    ]),
    ...WORDS.flatMap((w) => {
      const id = `từ ${w.id}`;
      if (w.code !== undefined) {
        const [type, ...message] = w.seen.split(': ');
        return [
          {
            id,
            task: { code: w.code },
            check: (r: PythonTaskResult) => {
              const last = lastLine(r.errorRaw);
              return !r.ok && last.startsWith(`${type}: `) && last.includes(message.join(': ')) ? null : `báo ${JSON.stringify(last || r.stdout)}`;
            },
          },
        ];
      }
      if (w.group !== 'command' && w.group !== 'data') return [];
      return [
        {
          id,
          task: { code: `compile(${JSON.stringify(w.seen)}, "vi_du.py", "exec")` },
          check: (r: PythonTaskResult) => (r.ok ? null : `code sai cách viết: ${lastLine(r.errorRaw)}`),
        },
      ];
    }),
  ];
  const results = await runPythonBatch(jobs.map((j) => j.task));
  jobs.forEach((job, i) => {
    const problem = job.check(results[i]);
    if (problem) problems.push(`${job.id}: ${problem}`);
  });
  return problems;
}
