import { describe, expect, it } from 'vitest';
import { findContestSet, loadContestItems, ORIGINAL_CONTEST_SETS, REAL_CONTEST_SETS } from '../src/data/contest/index.ts';
import { CONTEST_ITEM_ID } from '../src/data/contest/types.ts';
import { gradeExamSubmission, MAX_TIMEOUTS } from '../src/lib/contest/examGrader.ts';
import {
  addSubmission,
  finishAttempt,
  isExpired,
  loadContestStore,
  newAttempt,
  standingsOf,
} from '../src/lib/contest/examStore.ts';
import {
  acceptedFileKeysForSet,
  cleanUploadedCode,
  examTotals,
  fileKey,
  formatClock,
  icpcProblemResult,
  oiScore,
  planUpload,
  type ProblemStanding,
} from '../src/lib/contest/scoring.ts';
import type { PythonExecResult } from '../src/lib/pyodide/pythonRunner.ts';

const sub = (atMin: number, passed: number, total: number) => ({ atMin, passed, total, verdicts: [] });

describe('điểm OI và ICPC', () => {
  it('OI chia đều theo test và làm tròn 2 chữ số', () => {
    expect(oiScore(100, 7, 10)).toBe(70);
    expect(oiScore(100, 1, 3)).toBe(33.33);
    expect(oiScore(100, 0, 3)).toBe(0);
    expect(oiScore(100, 3, 0)).toBe(0);
  });

  it('OI tính lần nộp cuối, kể cả khi lần cuối kém hơn', () => {
    const p: ProblemStanding = { label: 'Bài 1', points: 100, graded: true, submissions: [sub(5, 10, 10), sub(9, 5, 10)] };
    const t = examTotals('oi', [p, { label: 'Bài 2', points: 100, graded: false, submissions: [] }]);
    expect(t.score).toBe(50);
    expect(t.maxScore).toBe(100);
    expect(t.gradedCount).toBe(1);
    expect(t.solvedCount).toBe(0);
  });

  it('ICPC: thời gian lần đạt đầu tiên cộng 20 phút mỗi lần sai trước đó', () => {
    const a: ProblemStanding = { label: 'A', points: 1, graded: true, submissions: [sub(3, 2, 5), sub(10, 5, 5), sub(12, 1, 5)] };
    const b: ProblemStanding = { label: 'B', points: 1, graded: true, submissions: [sub(4, 0, 5)] };
    expect(icpcProblemResult(a)).toEqual({ solved: true, wrong: 1, solvedAtMin: 10 });
    const t = examTotals('icpc', [a, b]);
    expect(t).toMatchObject({ score: 1, maxScore: 2, penaltyMin: 30, solvedCount: 1 });
  });
});

describe('nộp tệp như Themis', () => {
  const problems = acceptedFileKeysForSet([{ label: 'Bài 1' }, { label: 'Bài 2' }], ['TIENLE', 'CAPDOI']).map((keys) => ({ keys }));

  it('khớp theo tên tệp vào ra, nhãn bài hoặc chữ cái, không phân biệt hoa thường', () => {
    const plan = planUpload(
      [
        { name: 'tienle.PY', size: 100 },
        { name: 'B.py', size: 100 },
        { name: 'bai3.py', size: 100 },
        { name: 'CAPDOI.cpp', size: 100 },
      ],
      problems,
    );
    expect(plan.matched).toEqual([
      { fileName: 'tienle.PY', problemIndex: 0 },
      { fileName: 'B.py', problemIndex: 1 },
    ]);
    expect(plan.unmatched).toEqual(['bai3.py']);
    expect(plan.rejected.map((r) => r.fileName)).toEqual(['CAPDOI.cpp']);
  });

  it('tệp trùng bài thì nhận tệp sau; bỏ đuôi (1) do trình duyệt thêm', () => {
    const plan = planUpload(
      [
        { name: 'BAI1.py', size: 10 },
        { name: 'TIENLE (1).py', size: 10 },
        { name: 'CAPDOI.py', size: 70 * 1024 },
      ],
      problems,
    );
    expect(plan.matched).toEqual([{ fileName: 'TIENLE (1).py', problemIndex: 0 }]);
    expect(plan.replaced).toEqual(['BAI1.py']);
    expect(plan.rejected[0].reason).toMatch(/64 KB/);
  });

  it('bỏ BOM và CRLF, bỏ dấu tiếng Việt trong tên', () => {
    expect(cleanUploadedCode('\uFEFFa = 1\r\nprint(a)\r')).toBe('a = 1\nprint(a)\n');
    expect(fileKey('Bài 1')).toBe('BAI1');
    expect(fileKey('Đường đi')).toBe('DUONGDI');
  });

  it('trong mỗi bộ đề, không tên tệp nào trỏ vào hai bài', async () => {
    const items = await loadContestItems();
    for (const set of [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS]) {
      const owner = new Map<string, number>();
      const all = acceptedFileKeysForSet(set.problems, set.problems.map((p) => (p.itemId ? items.get(p.itemId)?.ioFile : undefined)));
      all.forEach((keys, i) => {
        for (const k of keys) {
          const prev = owner.get(k);
          expect(prev === undefined || prev === i, `${set.id}: ${k} trùng giữa bài ${prev} và ${i}`).toBe(true);
          owner.set(k, i);
        }
      });
    }
  });
});

describe('dữ liệu Đội tuyển', () => {
  it('mọi bài có itemId đều có test để chấm, mã đúng dạng dt-…', async () => {
    const items = await loadContestItems();
    const used = new Set<string>();
    for (const set of [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS]) {
      expect(findContestSet(set.id)).toBe(set);
      for (const p of set.problems) {
        if (!p.itemId) continue;
        // Bài trùng với bài VNOI đã chấm trong kho thì dùng luôn mã của kho (b7-61…)
        expect(CONTEST_ITEM_ID.test(p.itemId) || /^b\d+-\d+$/.test(p.itemId), p.itemId).toBe(true);
        const it = items.get(p.itemId);
        expect(it, p.itemId).toBeDefined();
        expect(it!.testCases.length).toBeGreaterThan(0);
        used.add(p.itemId);
      }
    }
    // Mọi bài tự soạn đều nằm trong một bộ đề
    for (const id of items.keys()) if (id.startsWith('dt-tl')) expect(used.has(id), id).toBe(true);
  });

  it('mã bộ đề không trùng', () => {
    const ids = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('chấm một lần nộp', () => {
  const item = {
    ioFile: 'BAI',
    testCases: Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, label: `Test ${i}`, stdin: String(i), expectedStdout: String(i * 2) })),
  };
  const base: PythonExecResult = { ok: true, stdout: '', stderr: '', returnRepr: null, errorRaw: '', errorLine: null, missingConstructs: [] };

  it('mỗi test chạy riêng: test treo không xóa điểm test sau, quá giờ nhiều lần thì bỏ phần còn lại', async () => {
    const calls: string[] = [];
    const run = async (_code: string, opts: { stdin?: string; ioFile?: string }) => {
      calls.push(opts.stdin ?? '');
      expect(opts.ioFile).toBe('BAI');
      const n = Number(opts.stdin);
      if (n === 1) return { ...base, ok: false, timedOut: true, errorRaw: 'TimeoutError: quá giờ' };
      if (n === 2) return { ...base, stdout: '5' };
      if (n === 3) return { ...base, ok: false, errorRaw: 'ZeroDivisionError: division by zero' };
      return { ...base, stdout: String(n * 2) };
    };
    const r = await gradeExamSubmission('code', item, undefined, run as never);
    expect(r.results.map((x) => x.verdict)).toEqual(['AC', 'TLE', 'WA', 'RE', 'AC', 'AC']);
    expect(r.passed).toBe(3);

    const hang = async () => ({ ...base, ok: false, timedOut: true, errorRaw: 'TimeoutError' });
    const h = await gradeExamSubmission('code', item, undefined, hang as never);
    expect(h.results.filter((x) => x.verdict === 'TLE')).toHaveLength(MAX_TIMEOUTS);
    expect(h.results.filter((x) => x.verdict === 'SKIP')).toHaveLength(6 - MAX_TIMEOUTS);
  });

  it('bộ chạy không tải được thì báo lỗi hệ thống, không tính là lần nộp', async () => {
    const broken = async () => ({ ...base, ok: false, errorRaw: 'EngineLoadError: Tải bộ chạy Python quá lâu.' });
    const r = await gradeExamSubmission('code', item, undefined, broken as never);
    expect(r.systemError).toMatch(/quá lâu/);
    expect(r.results).toHaveLength(0);
  });
});

describe('lượt thi lưu trên máy', () => {
  it('tạo lượt, nộp bài, hết giờ, đưa vào lịch sử', () => {
    const set = findContestSet('tl01')!;
    const t0 = Date.UTC(2026, 11, 22, 7, 0, 0);
    let a = newAttempt(set, true, (i) => `# bài ${i}`, t0);
    expect(Object.keys(a.problems)).toHaveLength(set.problems.length);
    a = addSubmission(a, 0, 'print(1)', { ...sub(3, 2, 4), results: [] });
    a = addSubmission(a, 0, 'print(2)', { ...sub(8, 4, 4), results: [] });
    expect(a.problems['0'].submissions[0].results).toBeUndefined();
    expect(a.problems['0'].submissions[1].results).toEqual([]);
    expect(examTotals('oi', standingsOf(set, a)).score).toBe(100);
    expect(isExpired(a, t0 + set.durationMin * 60_000 - 1)).toBe(false);
    expect(isExpired(a, t0 + set.durationMin * 60_000)).toBe(true);
    const store = finishAttempt({ version: 1, active: a, history: [] }, a, t0 + 999 * 60_000);
    expect(store.active).toBeNull();
    expect(store.history[0].endedAt).toBe(t0 + set.durationMin * 60_000);
    // Đề ICPC bỏ chữ I: J.py là bài J chứ không phải bài thứ 10
    const icpc = acceptedFileKeysForSet([{ label: 'H' }, { label: 'J' }, { label: 'K' }], []);
    expect(icpc).toEqual([['H'], ['J'], ['K']]);
    // Không có localStorage (môi trường node): trả về kho rỗng, không lỗi
    expect(loadContestStore('x').history).toEqual([]);
  });

  it('đồng hồ', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(61_500)).toBe('01:01');
    expect(formatClock(3 * 3600_000 + 5_000)).toBe('3:00:05');
  });
});
