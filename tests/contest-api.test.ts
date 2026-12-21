import { beforeEach, describe, expect, it } from 'vitest';
import { handleApi } from '../server/api.ts';
import { setRealCatalogForTests } from '../server/contestRoutes.ts';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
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
  const res = await handleApi(req(method, url, token, body), { DB: db });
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
        { itemId: 'dt-tl01-a', points: 30 },
        { itemId: 'dt-hp23-b', points: 70 },
        { itemId: 'b7-61', points: 100 },
      ],
    });
    expect(ok.status).toBe(201);
    const id = ok.data.set.id as string;
    expect(id).toMatch(/^ct_[a-f0-9]{16}$/);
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
});
