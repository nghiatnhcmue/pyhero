import { describe, expect, it } from 'vitest';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import { BOSS_NODE_IDS } from '../src/data/curriculum/unitIds.ts';
import { apiCall, approvedTeacher } from './support.ts';

describe('PyHero Classroom API (D1/SQLite)', () => {
  it('runs full teacher -> classroom -> student -> boss submission -> dashboard flow', async () => {
    const db = createSqliteD1(':memory:');

    // 1. Health check
    const health = await apiCall(db, '/api/health');
    expect(health.status).toBe(200);
    expect(health.data.hasD1).toBe(true);

    // 2. Teacher A registers and is approved by Admin
    const teacherA = await approvedTeacher(db, 'teacher_a', 'Cô Lan');
    const tokenA = teacherA.token;
    expect(tokenA).toHaveLength(64);

    // 3. Teacher A creates class 10A1
    const clsRes = await apiCall(db, '/api/teacher/classes', {
      method: 'POST',
      token: tokenA,
      body: { name: 'Tin học 10A1', customCode: 'PY10A1' },
    });
    expect(clsRes.status).toBe(201);
    const classroom = clsRes.data.classroom as { id: string; code: string };
    expect(classroom.code).toBe('PY10A1');

    // 4. Teacher A assigns Unit 4 and auto-unlocks Unit 4
    const asgRes = await apiCall(db, `/api/teacher/classes/${classroom.id}/assignments`, {
      method: 'POST',
      token: tokenA,
      body: {
        title: 'Tuần 6: Vòng lặp for',
        unitIds: ['unit-4'],
        requireBoss: true,
        alsoUnlockUnits: true,
      },
    });
    expect(asgRes.status).toBe(201);
    expect(asgRes.data.unlockedUnits).toEqual(['unit-4']);

    // 5. Student joins via 6-char code
    const joinRes = await apiCall(db, '/api/student/join', {
      method: 'POST',
      body: {
        classCode: 'PY10A1',
        displayName: 'Nguyễn Minh An',
        username: 'an10a1',
        pin: '2026',
        avatar: '🛡️',
      },
    });
    expect(joinRes.status).toBe(201);
    const stToken = joinRes.data.token as string;
    expect((joinRes.data.classroom as { unlockedUnits: string[] }).unlockedUnits).toEqual(['unit-4']);

    // 6. Student syncs progress, mistakes & single Snake mascot avatar
    const syncRes = await apiCall(db, '/api/student/sync', {
      method: 'POST',
      token: stToken,
      body: {
        xp: 120,
        streak: 3,
        hearts: 5,
        avatar: 'bibi',
        completedNodes: {
          'unit-4-node-1': { bestAccuracy: 100, xpEarned: 30, completedAt: '2026-12-16T08:00:00Z', attempts: 1 },
          'unit-4-node-5': { bestAccuracy: 100, xpEarned: 70, completedAt: '2026-12-16T08:15:00Z', attempts: 1 },
        },
        mistakeStats: { 'u4-n1-e2': 2 },
      },
    });
    expect(syncRes.status).toBe(200);
    expect((syncRes.data.leaderboard as Array<{ xp: number; avatar: string }>)[0].xp).toBe(120);
    expect((syncRes.data.leaderboard as Array<{ xp: number; avatar: string }>)[0].avatar).toBe('bibi');

    // 7. Student submits Boss code
    const bossRes = await apiCall(db, '/api/student/boss-submit', {
      method: 'POST',
      token: stToken,
      body: {
        nodeId: 'unit-4-node-5',
        code: 'def tong_chia_het_3(n):\n    return sum(i for i in range(1, n+1) if i % 3 == 0)',
        passedTests: 4,
        totalTests: 4,
        passed: true,
      },
    });
    expect(bossRes.status).toBe(201);

    // 8. Teacher A views dashboard (progress, boss code, commonMistakes)
    const dash = await apiCall(db, `/api/teacher/classes/${classroom.id}/dashboard`, { token: tokenA });
    expect(dash.status).toBe(200);
    const students = dash.data.students as Array<{
      id: string;
      displayName: string;
      xp: number;
      bossPassedCount: number;
      bossSubmissionCount: number;
    }>;
    expect(students).toHaveLength(1);
    expect(students[0].displayName).toBe('Nguyễn Minh An');
    expect(students[0].xp).toBe(120);
    expect(students[0].bossPassedCount).toBe(1);
    expect(students[0].bossSubmissionCount).toBe(1);
    const boss = await apiCall(db, `/api/teacher/students/${students[0].id}/boss`, { token: tokenA });
    expect(boss.data.submissions).toHaveLength(1);
    expect(boss.data.submissions[0]).toMatchObject({ nodeId: 'unit-4-node-5', passed: true, passedTests: 4, totalTests: 4 });
    expect(boss.data.submissions[0].code).toContain('tong_chia_het_3');

    // Bài nhiều test: số liệu giáo viên thấy phải đúng như học sinh thấy
    const manyTests = { nodeId: 'unit-8-node-5', code: 'pass', passedTests: 37, totalTests: 39, passed: false };
    await apiCall(db, '/api/student/boss-submit', { method: 'POST', token: stToken, body: manyTests });
    const again = await apiCall(db, `/api/teacher/students/${students[0].id}/boss`, { token: tokenA });
    expect(again.data.submissions).toContainEqual(expect.objectContaining({ passedTests: 37, totalTests: 39, passed: false }));
    expect((dash.data.commonMistakes as Array<{ exerciseId: string; count: number }>)[0]).toEqual({
      exerciseId: 'u4-n1-e2',
      count: 2,
    });

    // 9. Cross-teacher isolation check: Teacher B cannot view Teacher A's classroom
    const tokenB = (await approvedTeacher(db, 'teacher_b', 'Thầy Nam')).token;
    const forbiddenDash = await apiCall(db, `/api/teacher/classes/${classroom.id}/dashboard`, { token: tokenB });
    expect(forbiddenDash.status).toBe(404);
  });

  it('lets the streak drop and accepts Boss submissions for every Unit', async () => {
    const db = createSqliteD1(':memory:');
    const reg = await approvedTeacher(db, 'gv2', 'GV 2');
    await apiCall(db, '/api/teacher/classes', {
      method: 'POST',
      token: reg.token,
      body: { name: '10A3', customCode: 'STREAK' },
    });
    const join = await apiCall(db, '/api/student/join', {
      method: 'POST',
      body: { classCode: 'STREAK', displayName: 'Chi', username: 'chi10a3', pin: '2026' },
    });
    const token = join.data.token as string;
    const sync = async (body: unknown) => {
      const res = await apiCall(db, '/api/student/sync', { method: 'POST', token, body });
      expect(res.status).toBe(200);
      return res.data.progress as { xp: number; streak: number };
    };

    expect(await sync({ xp: 100, streak: 7 })).toMatchObject({ xp: 100, streak: 7 });
    // Bỏ học nhiều ngày rồi học lại: streak về 1, XP không giảm
    expect(await sync({ xp: 90, streak: 1 })).toMatchObject({ xp: 100, streak: 1 });
    expect(await sync({ xp: 120 })).toMatchObject({ xp: 120, streak: 1 });

    const submit = (nodeId: string) =>
      apiCall(db, '/api/student/boss-submit', {
        method: 'POST',
        token,
        body: { nodeId, code: 'pass', passedTests: 1, totalTests: 4, passed: false },
      });
    for (const nodeId of BOSS_NODE_IDS) expect((await submit(nodeId)).status, nodeId).toBe(201);
    expect((await submit('unit-24-node-5')).status).toBe(400);
    expect((await submit('unit-9-node-6')).status).toBe(400);
  });

  it('enforces rate-limit on repeated wrong student PINs', async () => {
    const db = createSqliteD1(':memory:');
    const token = (await approvedTeacher(db, 'gv1', 'GV 1')).token;
    const cls = await apiCall(db, '/api/teacher/classes', {
      method: 'POST',
      token,
      body: { name: '10A2', customCode: 'TEST10' },
    });
    const clsId = (cls.data.classroom as { id: string }).id;
    await apiCall(db, `/api/teacher/classes/${clsId}/students`, {
      method: 'POST',
      token,
      body: { displayName: 'Bình', username: 'binh', pin: '9999' },
    });

    for (let i = 0; i < 10; i++) {
      const attempt = await apiCall(db, '/api/student/login', {
        method: 'POST',
        body: { classCode: 'TEST10', username: 'binh', pin: '0000' },
      });
      expect(attempt.status).toBe(401);
    }

    const locked = await apiCall(db, '/api/student/login', {
      method: 'POST',
      body: { classCode: 'TEST10', username: 'binh', pin: '9999' },
    });
    expect(locked.status).toBe(429);
  });

  it('từ chối hạn nộp không có thật, chỉ lưu phần ngày', async () => {
    const db = createSqliteD1(':memory:');
    const token = (await approvedTeacher(db, 'gv_han', 'GV Hạn')).token;
    const cls = await apiCall(db, '/api/teacher/classes', { method: 'POST', token, body: { name: '10A4', customCode: 'HANNOP' } });
    const assign = (dueAt?: string) =>
      apiCall(db, `/api/teacher/classes/${(cls.data.classroom as { id: string }).id}/assignments`, {
        method: 'POST',
        token,
        body: { title: 'Bài về nhà', unitIds: ['unit-1'], dueAt },
      });
    for (const bad of ['2026-02-30', '30/09/2026', '2026-13-01', 'mai', '2026-09-300']) {
      expect(await assign(bad), bad).toMatchObject({ status: 400, data: { error: 'Hạn nộp không hợp lệ.' } });
    }
    expect((await assign('2026-09-30T23:59:00Z')).data.assignment).toMatchObject({ dueAt: '2026-09-30' });
    expect((await assign()).data.assignment).toMatchObject({ dueAt: null });
  });

  it('vào lớp khi máy đã có nhiều bài làm, và số tim gửi lên không hợp lệ thì dùng giá trị cũ', async () => {
    const db = createSqliteD1(':memory:');
    const token = (await approvedTeacher(db, 'gv_tim', 'GV Tim')).token;
    await apiCall(db, '/api/teacher/classes', { method: 'POST', token, body: { name: '10A5', customCode: 'NHIEU1' } });
    const mistakes = Object.fromEntries(
      Array.from({ length: 400 }, (_, i) => [
        `u1-n1-e${i}`,
        { exerciseId: `u1-n1-e${i}`, unitId: 'unit-1', nodeId: 'unit-1-node-1', conceptTag: 'u1-assignment', wrongCount: 1, consecutiveCorrect: 0, lastWrongAt: '2026-12-16T08:00:00.000Z' },
      ]),
    );
    const body = {
      classCode: 'NHIEU1',
      displayName: 'Dũng',
      username: 'dung10a5',
      pin: '2026',
      initialProgress: { xp: 50, streak: 1, hearts: 'nhiều', completedNodes: {}, mistakeStats: {}, clientState: { mistakes } },
    };
    expect(JSON.stringify(body).length).toBeGreaterThan(64 * 1024);
    const join = await apiCall(db, '/api/student/join', { method: 'POST', body });
    expect(join.status).toBe(201);
    const sync = (hearts: unknown) =>
      apiCall(db, '/api/student/sync', { method: 'POST', token: join.data.token as string, body: { xp: 50, hearts } });
    expect((await sync(3)).data.progress).toMatchObject({ hearts: 3 });
    expect((await sync('abc')).data.progress).toMatchObject({ hearts: 3 });
    expect((await sync(99)).data.progress).toMatchObject({ hearts: 5 });
  });
});
