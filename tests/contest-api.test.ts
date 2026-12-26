import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi } from '../server/api.ts';
import { setRealCatalogForTests } from '../server/contestRoutes.ts';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { TEST_ENV } from './support.ts';
import { findContestSet, REAL_CONTEST_SETS } from '../src/data/contest/index.ts';
import type { ResultProblem } from '../src/lib/contest/assignment.ts';

type Data = Record<string, any>;
let db: D1DatabaseLike;

function req(method: string, url: string, token?: string, body?: unknown): Request {
  const headers = new Headers();
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return new Request(`http://localhost${url}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

async function call(method: string, url: string, token?: string, body?: unknown) {
  const res = await handleApi(req(method, url, token, body), { DB: db, ...TEST_ENV });
  return { status: res.status, data: (await res.json()) as Data };
}

/** Đường API của Đội tuyển, đi qua handleApi thật để kiểm tra cả phần nối tuyến */
async function contest(method: string, url: string, token?: string, body?: unknown) {
  return call(method, url, token, body);
}

async function teacherWithClass(username: string, code: string, students = ['hs_mot']) {
  const reg = await call('POST', '/api/auth/teacher/register', undefined, { username, displayName: `GV ${username}`, password: 'password123' });
  const admin = await call('POST', '/api/auth/admin/login', undefined, { username: 'admin', password: 'admin12345' });
  await call('PATCH', `/api/admin/teachers/${reg.data.teacher.id}`, admin.data.token, { status: 'active' });
  const token = (await call('POST', '/api/auth/teacher/login', undefined, { username, password: 'password123' })).data.token as string;
  const cls = await call('POST', '/api/teacher/classes', token, { name: `Lớp ${code}`, customCode: code });
  const kids = [];
  for (const u of students) {
    const st = await call('POST', '/api/student/join', undefined, { classCode: code, displayName: `HS ${u}`, username: u, pin: '1234', avatar: 'bibi' });
    kids.push({ id: st.data.student.id as string, token: st.data.token as string });
  }
  return { token, classId: cls.data.classroom.id as string, kids };
}

const blank = (n: number): ResultProblem[] => Array.from({ length: n }, () => ({ passed: 0, total: 0, attempts: 0, solvedAtMin: null, wrongBefore: 0 }));
const hourFromNow = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();

describe('Đội tuyển: đề giáo viên ghép và đề giao cho lớp', () => {
  let a: Awaited<ReturnType<typeof teacherWithClass>>;
  let b: Awaited<ReturnType<typeof teacherWithClass>>;

  beforeEach(async () => {
    setRealCatalogForTests(REAL_CONTEST_SETS);
    db = createSqliteD1(':memory:');
    a = await teacherWithClass('gv_a', 'DTA001', ['hs_mot', 'hs_hai', 'hs_ba']);
    b = await teacherWithClass('gv_b', 'DTB001');
  });

  it('ghép đề: kiểm tra mã bài, trùng bài, thời gian; chỉ người soạn sửa được', async () => {
    const bad = await contest('POST', '/api/teacher/contests', a.token, { title: 'Đề 1', durationMin: 90, problems: [{ itemId: 'dt-xx-a' }] });
    expect(bad.status).toBe(400);
    const dup = await contest('POST', '/api/teacher/contests', a.token, {
      title: 'Đề 1',
      durationMin: 90,
      problems: [{ itemId: 'dt-tl01-a' }, { itemId: 'dt-tl01-a' }],
    });
    expect(dup.status).toBe(400);
    expect((await contest('POST', '/api/teacher/contests', a.token, { title: 'Đề 1', durationMin: 5, problems: [{ itemId: 'dt-tl01-a' }] })).status).toBe(400);

    const ok = await contest('POST', '/api/teacher/contests', a.token, {
      title: 'Đề ôn tuần 1',
      durationMin: 120,
      scoring: 'oi',
      problems: [
        { itemId: 'dt-tl01-a', points: 4.5 },
        { itemId: 'dt-hp23-b', points: 70 },
        { itemId: 'b7-61', points: 100 },
      ],
    });
    expect(ok.status).toBe(201);
    const id = ok.data.set.id as string;
    expect(id).toMatch(/^ct_[a-f0-9]{16}$/);
    expect(ok.data.set.problems.map((p: Data) => p.points)).toEqual([4.5, 70, 100]);
    expect((await contest('GET', '/api/teacher/contests', a.token)).data.sets).toHaveLength(1);
    expect((await contest('GET', '/api/teacher/contests', b.token)).data.sets).toHaveLength(0);
    expect((await contest('PUT', `/api/teacher/contests/${id}`, b.token, { title: 'Đề lạ', durationMin: 60, problems: [{ itemId: 'dt-tl01-a' }] })).status).toBe(404);
    expect((await contest('DELETE', `/api/teacher/contests/${id}`, b.token)).status).toBe(404);
    // Học sinh không gọi được API của giáo viên
    expect((await contest('GET', '/api/teacher/contests', a.kids[0].token)).status).toBe(403);
  });

  it('giao đề: chỉ lớp của mình, giờ đóng phải ở tương lai; bản chụp đề không đổi khi sửa đề', async () => {
    const own = (
      await contest('POST', '/api/teacher/contests', a.token, {
        title: 'Đề riêng',
        durationMin: 60,
        problems: [{ itemId: 'dt-tl02-a', points: 100 }],
      })
    ).data.set;
    expect((await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [b.classId] })).status).toBe(404);
    expect(
      (await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [a.classId], closesAt: hourFromNow(-1) })).status,
    ).toBe(400);
    // Bộ đề thật chưa có bài chấm được thì không giao được
    const ungraded = (await import('../src/data/contest/realCatalog.ts')).REAL_CONTEST_SETS.find((s) => s.problems.every((p) => !p.itemId))!;
    expect((await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: ungraded.id, classroomIds: [a.classId] })).status).toBe(400);
    // Đề của giáo viên khác thì không giao được
    expect((await contest('POST', '/api/teacher/contest-assignments', b.token, { setRef: own.id, classroomIds: [b.classId] })).status).toBe(404);

    const asg = await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: own.id, classroomIds: [a.classId], hideResults: true });
    expect(asg.status).toBe(201);
    expect(asg.data.assignments[0].set).toMatchObject({ kind: 'giao-vien', origin: 'teacher', durationMin: 60 });
    expect(asg.data.assignments[0].set.problems[0]).toMatchObject({ label: 'Bài 1', name: 'Nhân chữ số', itemId: 'dt-tl02-a', points: 100 });

    await contest('PUT', `/api/teacher/contests/${own.id}`, a.token, { title: 'Đổi tên', durationMin: 30, problems: [{ itemId: 'dt-tl03-a' }] });
    const list = (await contest('GET', '/api/student/contests', a.kids[0].token)).data.assignments as Data[];
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ title: 'Đề riêng', hideResults: true, myResult: null });
    expect(list[0].set.durationMin).toBe(60);
    expect(list[0].set.problems[0].itemId).toBe('dt-tl02-a');
    // Học sinh lớp khác không thấy
    expect((await contest('GET', '/api/student/contests', b.kids[0].token)).data.assignments).toHaveLength(0);
    expect((await contest('POST', `/api/student/contests/${list[0].id}/start`, b.kids[0].token)).status).toBe(404);
  });

  it('làm bài: giờ mở, bắt đầu một lần, máy chủ tự tính điểm, kết thúc rồi thì khóa, bảng điểm xếp hạng', async () => {
    const tl01 = findContestSet('tl01')!;
    const later = await contest('POST', '/api/teacher/contest-assignments', a.token, {
      setRef: 'tl01',
      classroomIds: [a.classId],
      opensAt: hourFromNow(1),
      closesAt: hourFromNow(3),
    });
    expect((await contest('POST', `/api/student/contests/${later.data.assignments[0].id}/start`, a.kids[0].token)).status).toBe(409);

    const id = (await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [a.classId], closesAt: hourFromNow(5) }))
      .data.assignments[0].id as string;
    const [k1, k2] = a.kids;
    expect((await contest('PUT', `/api/student/contests/${id}/result`, k1.token, { problems: blank(4) })).status).toBe(409);
    const s1 = await contest('POST', `/api/student/contests/${id}/start`, k1.token);
    expect(s1.status).toBe(201);
    const again = await contest('POST', `/api/student/contests/${id}/start`, k1.token);
    expect(again.data.result.startedAt).toBe(s1.data.result.startedAt);

    expect((await contest('PUT', `/api/student/contests/${id}/result`, k1.token, { problems: blank(3) })).status).toBe(400);
    const probs = blank(4);
    probs[0] = { passed: 10, total: 10, attempts: 1, solvedAtMin: 3, wrongBefore: 0 };
    probs[1] = { passed: 99, total: 10, attempts: 2, solvedAtMin: null, wrongBefore: 2 };
    const r1 = await contest('PUT', `/api/student/contests/${id}/result`, k1.token, { problems: probs, score: 400 });
    expect(r1.status).toBe(200);
    // Điểm gửi kèm bị bỏ qua; số test đạt bị chặn ở tổng số test
    expect(r1.data.result).toMatchObject({ score: 200, maxScore: 400, solved: 2, endedAt: null });
    expect(tl01.problems.every((p) => p.points === 100)).toBe(true);

    await contest('POST', `/api/student/contests/${id}/start`, k2.token);
    const p2 = blank(4);
    p2[3] = { passed: 5, total: 11, attempts: 1, solvedAtMin: null, wrongBefore: 1 };
    const end2 = await contest('PUT', `/api/student/contests/${id}/result`, k2.token, { problems: p2, ended: true });
    expect(end2.data.result.endedAt).not.toBeNull();
    expect((await contest('PUT', `/api/student/contests/${id}/result`, k2.token, { problems: blank(4) })).status).toBe(409);

    const board = await contest('GET', `/api/teacher/contest-assignments/${id}/results`, a.token);
    expect(board.status).toBe(200);
    const rows = board.data.rows as Data[];
    expect(rows.map((r) => [r.displayName, r.rank, r.result?.score ?? null])).toEqual([
      ['HS hs_mot', 1, 200],
      ['HS hs_hai', 2, 45.45],
      ['HS hs_ba', null, null],
    ]);
    expect((await contest('GET', `/api/teacher/contest-assignments/${id}/results`, b.token)).status).toBe(404);

    const mine = (await contest('GET', '/api/teacher/contest-assignments', a.token)).data.assignments as Data[];
    expect(mine.find((x) => x.id === id)).toMatchObject({ studentCount: 3, startedCount: 2, finishedCount: 1 });

    // Hết giờ (lùi giờ bắt đầu quá thời gian làm bài và phần cho phép trễ): không nộp được nữa
    await db
      .prepare('UPDATE contest_results SET started_at = ? WHERE assignment_id = ? AND student_id = ?')
      .bind(new Date(Date.now() - (tl01.durationMin + 10) * 60_000).toISOString(), id, k1.id)
      .run();
    expect((await contest('PUT', `/api/student/contests/${id}/result`, k1.token, { problems: probs })).status).toBe(409);

    expect((await contest('DELETE', `/api/teacher/contest-assignments/${id}`, a.token)).status).toBe(200);
    const left = await db.prepare('SELECT COUNT(*) AS n FROM contest_results WHERE assignment_id = ?').bind(id).first<{ n: number }>();
    expect(Number(left?.n)).toBe(0);
  });

  it('đề chia điểm theo test: máy chủ tính theo phần điểm gửi lên, chặn số ngoài 0..1', async () => {
    const id = (await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [a.classId] })).data.assignments[0]
      .id as string;
    await contest('POST', `/api/student/contests/${id}/start`, a.kids[0].token);
    const partial = (share: unknown) => ({ passed: 5, total: 10, share, attempts: 1, solvedAtMin: null, wrongBefore: 1 });
    const sent = await contest('PUT', `/api/student/contests/${id}/result`, a.kids[0].token, {
      problems: [partial(0.3), partial(7), partial('0.9'), partial(undefined)],
    });
    expect(sent.data.result.problems.map((p: Data) => p.share)).toEqual([0.3, 1, undefined, undefined]);
    // Không có phần điểm hợp lệ thì mỗi test một phần bằng nhau
    expect(sent.data.result.score).toBe(30 + 100 + 50 + 50);
    const board = await contest('GET', `/api/teacher/contest-assignments/${id}/results`, a.token);
    expect(board.data.rows[0].result.problems[0]).toMatchObject({ passed: 5, share: 0.3 });
  });

  it('ICPC: chỉ bài đúng hết mới tính, phạt 20 phút mỗi lần sai', async () => {
    const set = (
      await contest('POST', '/api/teacher/contests', a.token, {
        title: 'Luyện ICPC',
        durationMin: 180,
        scoring: 'icpc',
        problems: [{ itemId: 'dt-tl01-a', points: 50 }, { itemId: 'dt-tl01-b' }],
      })
    ).data.set;
    expect(set.problems.map((p: Data) => p.points)).toEqual([1, 1]);
    const id = (await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: set.id, classroomIds: [a.classId] })).data.assignments[0]
      .id as string;
    const snap = (await contest('GET', '/api/student/contests', a.kids[0].token)).data.assignments[0].set;
    expect(snap.problems.map((p: Data) => p.label)).toEqual(['A', 'B']);
    await contest('POST', `/api/student/contests/${id}/start`, a.kids[0].token);
    const r = await contest('PUT', `/api/student/contests/${id}/result`, a.kids[0].token, {
      problems: [
        { passed: 10, total: 10, attempts: 3, solvedAtMin: 40, wrongBefore: 2 },
        { passed: 9, total: 10, attempts: 1, solvedAtMin: null, wrongBefore: 1 },
      ],
    });
    expect(r.data.result).toMatchObject({ score: 1, maxScore: 2, solved: 1, penaltyMin: 80 });
  });

  it('đổi máy, hết giờ, tắt trình duyệt: không mất điểm, không khóa sớm, xong rồi thì không vào làm lại được', async () => {
    const minutes = findContestSet('tl01')!.durationMin;
    const id = (await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [a.classId] })).data.assignments[0]
      .id as string;
    const [kid, gone] = a.kids;
    const start = (who = kid) => contest('POST', `/api/student/contests/${id}/start`, who.token);
    const send = async (problems: ResultProblem[], ended = false) =>
      (await contest('PUT', `/api/student/contests/${id}/result`, kid.token, { problems, ended })).data.result;
    const startedAgo = (who: typeof kid, min: number) =>
      db
        .prepare('UPDATE contest_results SET started_at = ? WHERE assignment_id = ? AND student_id = ?')
        .bind(new Date(Date.now() - min * 60_000).toISOString(), id, who.id)
        .run();
    const solvedOnly = (i: number) => blank(4).map((p, k) => (k === i ? { passed: 10, total: 10, attempts: 1, solvedAtMin: 3, wrongBefore: 0 } : p));

    // Kèm giờ máy chủ để đồng hồ phòng thi không phụ thuộc đồng hồ máy học sinh
    expect(Math.abs(Date.parse((await start()).data.now) - Date.now())).toBeLessThan(5000);
    await send(solvedOnly(0));
    expect(await send(blank(4))).toMatchObject({ score: 100, endedAt: null });

    // Vừa hết giờ: phòng thi còn chấm nốt và gửi từng bài, chỉ khóa ở lần gửi kết thúc
    await startedAgo(kid, minutes + 1);
    expect(await send(solvedOnly(1))).toMatchObject({ score: 200, endedAt: null });
    const done = await send(solvedOnly(2), true);
    expect(done.score).toBe(300);
    expect(Date.parse(done.endedAt)).toBeLessThan(Date.now() - 30_000);
    expect(await start()).toMatchObject({ status: 409, data: { error: 'Bài thi này đã kết thúc, không vào làm lại được.' } });

    // Tắt trình duyệt giữa chừng thì không có lần gửi kết thúc: quá giờ là coi như xong
    await start(gone);
    await startedAgo(gone, minutes + 10);
    expect((await start(gone)).status).toBe(409);
    const rows = (await contest('GET', `/api/teacher/contest-assignments/${id}/results`, a.token)).data.rows as Data[];
    expect(rows.filter((r) => r.result?.endedAt)).toHaveLength(2);
    expect((await contest('GET', '/api/teacher/contest-assignments', a.token)).data.assignments[0]).toMatchObject({ startedCount: 2, finishedCount: 2 });
  });

  it('chưa đến giờ mở thì học sinh chỉ biết số bài, không biết đề gồm những bài nào', async () => {
    await contest('POST', '/api/teacher/contest-assignments', a.token, { setRef: 'tl01', classroomIds: [a.classId], title: 'Kiểm tra', opensAt: hourFromNow(1) });
    const [info] = (await contest('GET', '/api/student/contests', a.kids[0].token)).data.assignments as Data[];
    expect(info).toMatchObject({ title: 'Kiểm tra', problemCount: 4, setRef: '' });
    expect(info.set.problems).toEqual([]);
    expect(JSON.stringify(info)).not.toContain('tl01');
    const [full] = (await contest('GET', '/api/teacher/contest-assignments', a.token)).data.assignments as Data[];
    expect(full.set.problems).toHaveLength(4);
  });
});
