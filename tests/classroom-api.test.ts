import { describe, expect, it } from 'vitest';
import { handleApi } from '../server/api.ts';
import { createSqliteD1 } from '../server/sqliteAdapter.ts';
import type { D1DatabaseLike } from '../server/d1Types.ts';
import { BOSS_NODE_IDS } from '../src/data/curriculum/unitIds.ts';

async function apiCall(
  db: D1DatabaseLike,
  path: string,
  options: { method?: string; body?: unknown; token?: string } = {},
) {
  const headers = new Headers();
  if (options.body !== undefined) headers.set('Content-Type', 'application/json');
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`);
  const req = new Request(`http://localhost${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
  const res = await handleApi(req, { DB: db });
  const data = (await res.json()) as Record<string, unknown>;
  return { status: res.status, data };
}

/** GV tự đăng ký phải được Admin duyệt mới đăng nhập được: mô phỏng đúng quy trình thật */
async function approvedTeacher(db: D1DatabaseLike, username: string, displayName: string) {
  const reg = await apiCall(db, '/api/auth/teacher/register', {
    method: 'POST',
    body: { username, displayName, password: 'password123' },
  });
  expect(reg.status).toBe(202);
  expect(reg.data.token).toBeUndefined();
  const before = await apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username, password: 'password123' } });
  expect(before.status).toBe(403);
  const admin = await apiCall(db, '/api/auth/admin/login', { method: 'POST', body: { username: 'admin', password: 'admin12345' } });
  const id = (reg.data.teacher as { id: string }).id;
  const approve = await apiCall(db, `/api/admin/teachers/${id}`, {
    method: 'PATCH',
    token: admin.data.token as string,
    body: { status: 'active' },
  });
  expect(approve.status).toBe(200);
  const login = await apiCall(db, '/api/auth/teacher/login', { method: 'POST', body: { username, password: 'password123' } });
  expect(login.status).toBe(200);
  return { id, token: login.data.token as string };
}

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
      displayName: string;
      xp: number;
      bossPassedCount: number;
      bossSubmissions: Array<{ code: string; passed: boolean }>;
    }>;
    expect(students).toHaveLength(1);
    expect(students[0].displayName).toBe('Nguyễn Minh An');
    expect(students[0].xp).toBe(120);
    expect(students[0].bossPassedCount).toBe(1);
    expect(students[0].bossSubmissions[0].passed).toBe(true);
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
});
