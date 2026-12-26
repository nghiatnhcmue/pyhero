import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  CITY_PRACTICE_SETS,
  findContestSet,
  gradedCount,
  isRealExamProblem,
  loadAllContestItems,
  loadContestItems,
  ORIGINAL_CONTEST_SETS,
  REAL_CONTEST_SETS,
} from '../src/data/contest/index.ts';
import { CONTEST_ITEM_ID } from '../src/data/contest/types.ts';
import { mergeResultProblems, type ResultProblem } from '../src/lib/contest/assignment.ts';
import { gradeExamSubmission, MAX_TIMEOUTS } from '../src/lib/contest/examGrader.ts';
import {
  addAutoSubmission,
  addSubmission,
  finishAttempt,
  hasPendingCode,
  isExpired,
  loadContestStore,
  newAttempt,
  setCode,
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

const sub = (atMin: number, passed: number, total: number, share?: number) => ({ atMin, passed, total, share, verdicts: [] });

// Đọc toàn bộ đề mất vài giây, máy đang bận thì lâu hơn
vi.setConfig({ testTimeout: 60_000 });

describe('điểm OI và ICPC', () => {
  it('OI chia đều theo test khi các test bằng điểm nhau, làm tròn 2 chữ số', () => {
    const score = (passed: number, total: number) => oiScore(100, { passed, total });
    expect([score(7, 10), score(1, 3), score(0, 3), score(3, 0)]).toEqual([70, 33.33, 0, 0]);
  });

  it('OI tính theo điểm của từng test khi đề chia điểm', () => {
    expect(oiScore(200, { passed: 6, total: 10, share: 0.4 })).toBe(80);
    // Đúng hết thì luôn được trọn điểm, không bị lệch vì cộng số thực
    expect(oiScore(100, { passed: 10, total: 10, share: 0.9999999 })).toBe(100);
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
    const items = await loadAllContestItems();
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
    const items = await loadAllContestItems();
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
    for (const id of items.keys()) if (/^dt-t[lp]\d/.test(id)) expect(used.has(id), id).toBe(true);
  });

  it('dữ liệu lớn chỉ được tạo lúc chấm, nên mở danh mục đề không phải chờ', async () => {
    const large = [...(await loadAllContestItems()).values()].flatMap((item) => item.testCases.filter((t) => t.isLarge));
    expect(large.length).toBeGreaterThan(100);
    for (const test of large) {
      const readyMade = Object.entries(Object.getOwnPropertyDescriptors(test)).filter(([, d]) => String(d.value).length > 1000);
      expect(readyMade.map(([field]) => field), test.id).toEqual([]);
    }
  });

  it('mở một bộ đề thì chỉ tải bài của bộ đề đó', async () => {
    const set = findContestSet('voi05')!;
    const items = await loadContestItems(set.problems.flatMap((p) => p.itemId ?? []));
    expect([...items.keys()].every((id) => id.startsWith('dt-voi05-'))).toBe(true);
    for (const p of set.problems) if (p.itemId) expect(items.get(p.itemId)?.title).toBe(`${set.title} - ${p.name}`);
    expect(items.size).toBeGreaterThan(0);
  });

  it('đề ôn thi cấp Thành phố đúng cấu trúc: 5 bài, 120 phút, 20 điểm, tệp vào ra tên BAI1 đến BAI5, đề nào cũng ghi mức điểm', async () => {
    expect(CITY_PRACTICE_SETS).toHaveLength(10);
    for (const [k, set] of CITY_PRACTICE_SETS.entries()) {
      expect(set.durationMin).toBe(120);
      expect(set.problems.map((p) => p.points)).toEqual([4.5, 4.5, 4, 4, 3]);
      const items = await loadContestItems(set.problems.map((p) => p.itemId!));
      for (const [i, p] of set.problems.entries()) {
        const item = items.get(p.itemId!)!;
        expect(item.ioFile, p.itemId).toBe(k % 2 ? `BAI${i + 1}` : undefined);
        const total = item.testCases.reduce((sum, t) => sum + (t.points ?? 0), 0);
        if (item.requirements.some((r) => r.startsWith('Chấm điểm:'))) expect(total, p.itemId).toBeCloseTo(100);
        else expect(total, p.itemId).toBe(0);
      }
    }
  });

  it('đề thi không có trên VNOI: bài nào cũng chấm được và được nhận ra là bài của đề thi thật', () => {
    const others = REAL_CONTEST_SETS.filter((s) => s.problems.every((p) => !p.vnoiCode));
    expect(others.length).toBeGreaterThanOrEqual(30);
    for (const set of others) {
      expect(gradedCount(set), set.id).toBe(set.problems.length);
      expect(set.problems.every(isRealExamProblem), set.id).toBe(true);
    }
    expect(isRealExamProblem(findContestSet('voi05')!.problems[0])).toBe(true);
    expect(isRealExamProblem(findContestSet('tl01')!.problems[0])).toBe(false);
    expect(isRealExamProblem(findContestSet('tp01')!.problems[0])).toBe(false);
  });

  it('mã bộ đề không trùng', () => {
    const ids = [...ORIGINAL_CONTEST_SETS, ...REAL_CONTEST_SETS].map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('danh mục máy chủ đọc (public/contest-catalog.json) khớp với danh mục trong ứng dụng', () => {
    const catalog = JSON.parse(readFileSync('public/contest-catalog.json', 'utf-8'));
    expect(catalog).toEqual(JSON.parse(JSON.stringify(REAL_CONTEST_SETS)));
  });
});

describe('chấm một lần nộp', () => {
  const item = {
    ioFile: 'BAI',
    testCases: Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, label: `Test ${i}`, stdin: String(i), expectedStdout: String(i * 2) })),
  };
  const base: PythonExecResult = { ok: true, stdout: '', stderr: '', returnRepr: null, errorRaw: '', errorLine: null, missingConstructs: [], brokenRules: [] };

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

  it('đề chia điểm: phần điểm là tổng điểm các test đạt được', async () => {
    const points = [20, 10, 10, 20, 20, 20];
    const weighted = { ...item, testCases: item.testCases.map((t, i) => ({ ...t, points: points[i] })) };
    // Làm đúng ba test đầu, sai ba test sau
    const small = async (_code: string, { stdin }: { stdin?: string }) => ({ ...base, stdout: Number(stdin) < 3 ? String(Number(stdin) * 2) : '?' });
    expect(await gradeExamSubmission('code', weighted, undefined, small as never)).toMatchObject({ passed: 3, total: 6, share: 0.4 });
    expect(await gradeExamSubmission('code', item, undefined, small as never)).toMatchObject({ passed: 3, total: 6, share: 0.5 });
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

  it('đang chấm mà gõ tiếp thì phần vừa gõ được giữ lại và vẫn là code chưa nộp', () => {
    let a = newAttempt(findContestSet('tl01')!, false, () => '# mẫu', 0);
    expect(hasPendingCode(a, 0, '# mẫu')).toBe(false);
    a = setCode(a, 0, 'print(1)');
    expect(hasPendingCode(a, 0, '# mẫu')).toBe(true);
    const typing = setCode(a, 0, 'print(1)  # gõ thêm');
    a = addSubmission(typing, 0, 'print(1)', sub(3, 2, 4));
    expect(a.problems['0'].code).toBe('print(1)  # gõ thêm');
    expect(hasPendingCode(a, 0, '# mẫu')).toBe(true);
    // Đã nộp đúng code đang có thì không cần nộp lại
    a = addSubmission(a, 0, 'print(1)  # gõ thêm', sub(4, 2, 4));
    expect(hasPendingCode(a, 0, '# mẫu')).toBe(false);
  });

  it('phòng thi tự nộp lúc hết giờ: chỉ tính khi cao điểm hơn lần học sinh nộp cuối', () => {
    const set = findContestSet('tl01')!;
    const start = addSubmission(newAttempt(set, false, () => '', 0), 0, 'print(1)', sub(5, 3, 4));
    const broken = addAutoSubmission(start, 0, 'print(', sub(150, 0, 4));
    expect(broken.problems['0'].submissions).toHaveLength(1);
    expect(broken.problems['0'].dropped).toEqual({ passed: 0, total: 4 });
    expect(examTotals('oi', standingsOf(set, broken)).score).toBe(75);

    const better = addAutoSubmission(start, 0, 'print(2)', sub(150, 4, 4));
    expect(better.problems['0'].submissions.at(-1)).toMatchObject({ passed: 4, auto: true });
    expect(examTotals('oi', standingsOf(set, better)).score).toBe(100);

    // So theo điểm chứ không theo số test: qua ít test hơn nhưng là các test nhiều điểm
    const weighted = addSubmission(newAttempt(set, false, () => '', 0), 0, 'print(1)', sub(5, 3, 4, 0.3));
    const heavier = addAutoSubmission(weighted, 0, 'print(2)', sub(150, 2, 4, 0.7));
    expect(examTotals('oi', standingsOf(set, heavier)).score).toBe(70);
  });

  it('đổi máy giữa giờ thi: bài máy mới chưa nộp thì giữ kết quả đã gửi từ máy cũ', () => {
    const none: ResultProblem = { passed: 0, total: 0, attempts: 0, solvedAtMin: null, wrongBefore: 0 };
    const solved: ResultProblem = { passed: 5, total: 5, attempts: 2, solvedAtMin: 30, wrongBefore: 1 };
    const worse: ResultProblem = { passed: 1, total: 5, attempts: 1, solvedAtMin: null, wrongBefore: 1 };
    expect(mergeResultProblems('oi', [solved, none], [none, worse])).toEqual([solved, worse]);
    // OI tính lần nộp cuối, ICPC thì bài đã đúng không mất
    expect(mergeResultProblems('oi', [solved], [worse])).toEqual([worse]);
    expect(mergeResultProblems('icpc', [solved], [worse])).toEqual([solved]);
  });

  it('đồng hồ', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(61_500)).toBe('01:01');
    expect(formatClock(3 * 3600_000 + 5_000)).toBe('3:00:05');
  });
});
