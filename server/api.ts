import type { D1DatabaseLike, Env } from './d1Types.ts';
import {
  HttpError,
  checkOrigin,
  checkRateLimit,
  clearFailures,
  clientIp,
  createSession,
  ensureSchema,
  fail,
  generateClassCode,
  getSession,
  hashSecret,
  json,
  pruneExpiredSessions,
  randomHex,
  readJson,
  recordFailure,
  requireDb,
  requireRole,
  safeEqual,
  str,
  verifySecret,
} from './lib.ts';

const VALID_UNIT_IDS = new Set(['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5', 'unit-6', 'unit-7', 'unit-8']);
const SAFE_AVATARS = new Set([
  // 50 PyHero Mascots
  'bibi', 'mochi', 'bop', 'capu', 'tiga', 'bambo', 'aki', 'milo', 'loc', 'koko',
  'longvu', 'kitsu', 'lumi', 'hoalong', 'kuro', 'wukong', 'thietnguu', 'gryph', 'pudding', 'chop',
  'axo', 'pingu', 'camapbo', 'tako', 'sua', 'bong', 'ruangoc', 'naru', 'baccuc', 'com',
  'owl', 'phuongvu', 'kimke', 'phongvu', 'may', 'vitvang', 'matong', 'rio', 'phivan', 'tuyetson',
  'byte', 'nova', 'daudau', 'hatde', 'tia', 'pixel', 'rocky', 'leo', 'mummim', 'zorbi',
  // Legacy Zodiac IDs & emojis (backward compatibility)
  'ty', 'suu', 'dan', 'mao', 'thin', 'ti', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi',
  '🐍', '🛡️', '⚔️', '🦊', '🐱', '🐼', '🦉', '🚀', '🌟', '⚡', '🐉', '🎓',
]);

interface TeacherRow {
  id: string;
  username: string;
  display_name: string;
  pass_hash: string;
  salt: string;
  created_at: string;
}

interface ClassroomRow {
  id: string;
  code: string;
  name: string;
  teacher_id: string;
  allow_self_join: number;
  unlocked_units_json: string;
  created_at: string;
}

interface StudentRow {
  id: string;
  classroom_id: string;
  username: string;
  display_name: string;
  avatar: string;
  pin_hash: string;
  salt: string;
  created_at: string;
}

interface ProgressRow {
  student_id: string;
  xp: number;
  streak: number;
  hearts: number;
  completed_nodes_json: string;
  mistake_stats_json: string;
  updated_at: string;
}

interface AssignmentRow {
  id: string;
  classroom_id: string;
  title: string;
  unit_ids_json: string;
  require_boss: number;
  target_xp: number;
  due_at: string | null;
  created_at: string;
}

interface BossSubRow {
  id: string;
  student_id: string;
  classroom_id: string;
  node_id: string;
  code: string;
  passed_tests: number;
  total_tests: number;
  passed: number;
  created_at: string;
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sanitizeUnitIds(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const unique = new Set<string>();
  for (const item of list) {
    const id = str(item, 30);
    if (VALID_UNIT_IDS.has(id)) unique.add(id);
  }
  return [...unique];
}

function sanitizeAvatar(val: unknown): string {
  const s = str(val, 24);
  return SAFE_AVATARS.has(s) ? s : 'bibi';
}

function serializeClassroom(c: ClassroomRow) {
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    allowSelfJoin: Number(c.allow_self_join) === 1,
    unlockedUnits: parseJsonSafe<string[]>(c.unlocked_units_json, []),
    createdAt: c.created_at,
  };
}

function serializeAssignment(a: AssignmentRow) {
  return {
    id: a.id,
    classroomId: a.classroom_id,
    title: a.title,
    unitIds: parseJsonSafe<string[]>(a.unit_ids_json, []),
    requireBoss: Number(a.require_boss) === 1,
    targetXp: Number(a.target_xp || 0),
    dueAt: a.due_at || null,
    createdAt: a.created_at,
  };
}

function serializeStudentPublic(s: StudentRow) {
  return {
    id: s.id,
    classroomId: s.classroom_id,
    username: s.username,
    displayName: s.display_name,
    avatar: s.avatar || '🐍',
  };
}

async function requireTeacherClassroom(db: D1DatabaseLike, teacherId: string, classroomId: string): Promise<ClassroomRow> {
  const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(classroomId).first<ClassroomRow>();
  if (!cls || cls.teacher_id !== teacherId) {
    throw new HttpError(404, 'Không tìm thấy lớp học hoặc bạn không có quyền quản lý lớp này.');
  }
  return cls;
}

async function allocateUniqueClassCode(db: D1DatabaseLike, preferred?: string): Promise<string> {
  if (preferred) {
    const code = preferred.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (code.length < 4 || code.length > 8) {
      throw new HttpError(400, 'Mã lớp tùy chỉnh cần 4–8 ký tự chữ hoặc số.');
    }
    const existing = await db.prepare('SELECT id FROM classrooms WHERE code = ?').bind(code).first();
    if (existing) throw new HttpError(409, `Mã lớp ${code} đã tồn tại, hãy chọn mã khác.`);
    return code;
  }
  for (let i = 0; i < 8; i++) {
    const code = generateClassCode(6);
    const existing = await db.prepare('SELECT id FROM classrooms WHERE code = ?').bind(code).first();
    if (!existing) return code;
  }
  throw new HttpError(500, 'Không thể tạo mã lớp duy nhất, vui lòng thử lại.');
}

async function buildStudentClassroomPayload(db: D1DatabaseLike, student: StudentRow, classroom: ClassroomRow) {
  const [assignmentsRes, rosterRes] = await Promise.all([
    db.prepare('SELECT * FROM assignments WHERE classroom_id = ? ORDER BY created_at DESC').bind(classroom.id).all<AssignmentRow>(),
    db
      .prepare(
        `SELECT s.id, s.display_name, s.avatar, COALESCE(p.xp, 0) AS xp, COALESCE(p.streak, 0) AS streak,
                COALESCE(p.completed_nodes_json, '{}') AS completed_nodes_json
         FROM students s
         LEFT JOIN student_progress p ON p.student_id = s.id
         WHERE s.classroom_id = ?
         ORDER BY xp DESC, s.display_name ASC`,
      )
      .bind(classroom.id)
      .all<{
        id: string;
        display_name: string;
        avatar: string;
        xp: number;
        streak: number;
        completed_nodes_json: string;
      }>(),
  ]);

  const leaderboard = rosterRes.results.map((r) => {
    const completed = parseJsonSafe<Record<string, unknown>>(r.completed_nodes_json, {});
    return {
      id: r.id,
      displayName: r.display_name,
      avatar: r.avatar || '🐍',
      xp: Number(r.xp || 0),
      streak: Number(r.streak || 0),
      completedCount: Object.keys(completed).length,
      isMe: r.id === student.id,
    };
  });

  return {
    classroom: serializeClassroom(classroom),
    assignments: assignmentsRes.results.map(serializeAssignment),
    leaderboard,
  };
}

export async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method;

  if (path === '/api/health') {
    return method === 'GET' ? json({ success: true, hasD1: !!env.DB }) : fail(405, 'Method Not Allowed');
  }

  try {
    checkOrigin(request);
    const db = requireDb(env);
    await ensureSchema(db);

    // ---------------- AUTH CHUNG ----------------
    if (path === '/api/auth/me' && method === 'GET') {
      const s = await getSession(db, request);
      if (!s) return json({ success: true, role: null });
      if (s.role === 'teacher') {
        const t = await db
          .prepare('SELECT id, username, display_name FROM teachers WHERE id = ?')
          .bind(s.subjectId)
          .first<{ id: string; username: string; display_name: string }>();
        if (!t) return json({ success: true, role: null });
        return json({
          success: true,
          role: 'teacher',
          teacher: { id: t.id, username: t.username, displayName: t.display_name },
        });
      }
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) return json({ success: true, role: null });
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      const prog = await db.prepare('SELECT * FROM student_progress WHERE student_id = ?').bind(st.id).first<ProgressRow>();
      return json({
        success: true,
        role: 'student',
        student: serializeStudentPublic(st),
        classroom: cls ? serializeClassroom(cls) : null,
        progress: prog
          ? {
              xp: Number(prog.xp || 0),
              streak: Number(prog.streak || 0),
              hearts: Number(prog.hearts ?? 5),
              completedNodes: parseJsonSafe<Record<string, unknown>>(prog.completed_nodes_json, {}),
              mistakeStats: parseJsonSafe<Record<string, unknown>>(prog.mistake_stats_json, {}),
            }
          : null,
      });
    }

    if (path === '/api/auth/logout' && method === 'POST') {
      const s = await getSession(db, request);
      if (s) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(s.tokenHash).run();
      return json({ success: true });
    }

    // ---------------- TEACHER AUTH ----------------
    if (path === '/api/auth/teacher/register' && method === 'POST') {
      const body = await readJson<{ username?: string; displayName?: string; password?: string; inviteCode?: string }>(request);
      if (env.TEACHER_INVITE_CODE && !safeEqual(str(body.inviteCode, 100), env.TEACHER_INVITE_CODE)) {
        throw new HttpError(403, 'Mã mời Giáo viên chưa đúng.');
      }
      const username = str(body.username, 40).toLowerCase();
      if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập giáo viên cần 3–40 ký tự (chữ thường, số, ., _, -).');
      }
      const password = String(body.password || '');
      if (password.length < 8) {
        throw new HttpError(400, 'Mật khẩu giáo viên cần ít nhất 8 ký tự.');
      }
      const existing = await db.prepare('SELECT id FROM teachers WHERE username = ?').bind(username).first();
      if (existing) throw new HttpError(409, 'Tên đăng nhập này đã được sử dụng.');

      const displayName = str(body.displayName, 80) || username;
      const { hash, salt } = await hashSecret(password);
      const id = `t_${randomHex(8)}`;
      await db
        .prepare('INSERT INTO teachers (id, username, display_name, pass_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(id, username, displayName, hash, salt, new Date().toISOString())
        .run();
      const token = await createSession(db, 'teacher', id);
      return json({ success: true, token, teacher: { id, username, displayName } }, 201);
    }

    if (path === '/api/auth/teacher/login' && method === 'POST') {
      const body = await readJson<{ username?: string; password?: string }>(request);
      const username = str(body.username, 40).toLowerCase();
      const rateKey = `t:${username}:${clientIp(request)}`;
      await checkRateLimit(db, rateKey);

      const row = await db.prepare('SELECT * FROM teachers WHERE username = ?').bind(username).first<TeacherRow>();
      const ok = row ? await verifySecret(String(body.password || ''), row.pass_hash, row.salt) : false;
      if (!ok || !row) {
        await recordFailure(db, rateKey);
        throw new HttpError(401, 'Tên đăng nhập hoặc mật khẩu giáo viên chưa đúng.');
      }
      await clearFailures(db, rateKey);
      const token = await createSession(db, 'teacher', row.id);
      return json({
        success: true,
        token,
        teacher: { id: row.id, username: row.username, displayName: row.display_name },
      });
    }

    // ---------------- TEACHER CLASSROOMS ----------------
    if (path === '/api/teacher/classes' && method === 'GET') {
      const s = await requireRole(db, request, 'teacher');
      const rows = await db
        .prepare(
          `SELECT c.*,
             (SELECT COUNT(*) FROM students st WHERE st.classroom_id = c.id) AS student_count,
             (SELECT COUNT(*) FROM assignments a WHERE a.classroom_id = c.id) AS assignment_count
           FROM classrooms c
           WHERE c.teacher_id = ?
           ORDER BY c.created_at DESC`,
        )
        .bind(s.subjectId)
        .all<ClassroomRow & { student_count: number; assignment_count: number }>();
      return json({
        success: true,
        classes: rows.results.map((c) => ({
          ...serializeClassroom(c),
          studentCount: Number(c.student_count || 0),
          assignmentCount: Number(c.assignment_count || 0),
        })),
      });
    }

    if (path === '/api/teacher/classes' && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const body = await readJson<{
        name?: string;
        customCode?: string;
        allowSelfJoin?: boolean;
        unlockedUnits?: string[];
      }>(request);
      const name = str(body.name, 80);
      if (name.length < 2) throw new HttpError(400, 'Tên lớp học cần ít nhất 2 ký tự.');
      const code = await allocateUniqueClassCode(db, body.customCode ? str(body.customCode, 10) : undefined);
      const unlockedUnits = sanitizeUnitIds(body.unlockedUnits);
      const allowSelfJoin = body.allowSelfJoin === false ? 0 : 1;
      const id = `cls_${randomHex(8)}`;
      const now = new Date().toISOString();

      await db
        .prepare(
          'INSERT INTO classrooms (id, code, name, teacher_id, allow_self_join, unlocked_units_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, code, name, s.subjectId, allowSelfJoin, JSON.stringify(unlockedUnits), now)
        .run();

      const created = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(id).first<ClassroomRow>();
      return json({ success: true, classroom: serializeClassroom(created!) }, 201);
    }

    const classMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)$/);
    if (classMatch && method === 'PATCH') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classMatch[1]);
      const body = await readJson<{ name?: string; allowSelfJoin?: boolean; unlockedUnits?: string[] }>(request);
      const nextName = body.name !== undefined ? str(body.name, 80) : cls.name;
      if (nextName.length < 2) throw new HttpError(400, 'Tên lớp học cần ít nhất 2 ký tự.');
      const nextSelfJoin = body.allowSelfJoin !== undefined ? (body.allowSelfJoin ? 1 : 0) : cls.allow_self_join;
      const nextUnlocked =
        body.unlockedUnits !== undefined
          ? JSON.stringify(sanitizeUnitIds(body.unlockedUnits))
          : cls.unlocked_units_json;

      await db
        .prepare('UPDATE classrooms SET name = ?, allow_self_join = ?, unlocked_units_json = ? WHERE id = ?')
        .bind(nextName, nextSelfJoin, nextUnlocked, cls.id)
        .run();

      const updated = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(cls.id).first<ClassroomRow>();
      return json({ success: true, classroom: serializeClassroom(updated!) });
    }

    const classStudentsMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/students$/);
    if (classStudentsMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classStudentsMatch[1]);
      const body = await readJson<{ displayName?: string; username?: string; pin?: string; avatar?: string }>(request);
      const displayName = str(body.displayName, 80);
      const username = str(body.username, 40).toLowerCase();
      const pin = str(body.pin, 12);
      if (displayName.length < 2) throw new HttpError(400, 'Họ tên học sinh cần ít nhất 2 ký tự.');
      if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập học sinh gồm 2–40 ký tự không dấu, số, ., _, -.');
      }
      if (!/^[a-zA-Z0-9]{4,8}$/.test(pin)) {
        throw new HttpError(400, 'Mã PIN cần 4–8 ký tự chữ hoặc số.');
      }
      const dup = await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
        .bind(cls.id, username)
        .first();
      if (dup) throw new HttpError(409, 'Tên đăng nhập này đã tồn tại trong lớp.');

      const { hash, salt } = await hashSecret(pin);
      const studentId = `st_${randomHex(8)}`;
      const now = new Date().toISOString();
      const avatar = sanitizeAvatar(body.avatar);
      await db.batch([
        db
          .prepare(
            'INSERT INTO students (id, classroom_id, username, display_name, avatar, pin_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, cls.id, username, displayName, avatar, hash, salt, now),
        db
          .prepare(
            "INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, updated_at) VALUES (?, 0, 0, 5, '{}', '{}', ?)",
          )
          .bind(studentId, now),
      ]);
      return json(
        {
          success: true,
          student: { id: studentId, classroomId: cls.id, username, displayName, avatar },
        },
        201,
      );
    }

    const resetPinMatch = path.match(/^\/api\/teacher\/students\/([^/]+)\/reset-pin$/);
    if (resetPinMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(resetPinMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      const body = await readJson<{ pin?: string }>(request);
      const pin = str(body.pin, 12);
      if (!/^[a-zA-Z0-9]{4,8}$/.test(pin)) throw new HttpError(400, 'Mã PIN mới cần 4–8 ký tự chữ hoặc số.');
      const { hash, salt } = await hashSecret(pin);
      await db.batch([
        db.prepare('UPDATE students SET pin_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, st.id),
        db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(st.id),
      ]);
      return json({ success: true });
    }

    const deleteStudentMatch = path.match(/^\/api\/teacher\/students\/([^/]+)$/);
    if (deleteStudentMatch && method === 'DELETE') {
      const s = await requireRole(db, request, 'teacher');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(deleteStudentMatch[1]).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      await requireTeacherClassroom(db, s.subjectId, st.classroom_id);
      await db.batch([
        db.prepare('DELETE FROM boss_submissions WHERE student_id = ?').bind(st.id),
        db.prepare('DELETE FROM student_progress WHERE student_id = ?').bind(st.id),
        db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(st.id),
        db.prepare('DELETE FROM students WHERE id = ?').bind(st.id),
      ]);
      return json({ success: true });
    }

    const classAssignMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/assignments$/);
    if (classAssignMatch && method === 'POST') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, classAssignMatch[1]);
      const body = await readJson<{
        title?: string;
        unitIds?: string[];
        requireBoss?: boolean;
        targetXp?: number;
        dueAt?: string;
        alsoUnlockUnits?: boolean;
      }>(request);
      const title = str(body.title, 120);
      if (title.length < 2) throw new HttpError(400, 'Tiêu đề bài giao cần ít nhất 2 ký tự.');
      const unitIds = sanitizeUnitIds(body.unitIds);
      if (unitIds.length === 0) throw new HttpError(400, 'Hãy chọn ít nhất 1 chuyên đề (Unit) để giao.');

      const id = `asg_${randomHex(8)}`;
      const now = new Date().toISOString();
      const requireBoss = body.requireBoss ? 1 : 0;
      const targetXp = Math.max(0, Math.min(10000, Number(body.targetXp || 0) || 0));
      const dueAt = body.dueAt ? str(body.dueAt, 40) : null;

      const stmts = [
        db
          .prepare(
            'INSERT INTO assignments (id, classroom_id, title, unit_ids_json, require_boss, target_xp, due_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(id, cls.id, title, JSON.stringify(unitIds), requireBoss, targetXp, dueAt, now),
      ];

      let nextUnlocked = parseJsonSafe<string[]>(cls.unlocked_units_json, []);
      if (body.alsoUnlockUnits) {
        nextUnlocked = [...new Set([...nextUnlocked, ...unitIds])];
        stmts.push(
          db.prepare('UPDATE classrooms SET unlocked_units_json = ? WHERE id = ?').bind(JSON.stringify(nextUnlocked), cls.id),
        );
      }

      await db.batch(stmts);
      const created = await db.prepare('SELECT * FROM assignments WHERE id = ?').bind(id).first<AssignmentRow>();
      return json(
        {
          success: true,
          assignment: serializeAssignment(created!),
          unlockedUnits: nextUnlocked,
        },
        201,
      );
    }

    const delAssignMatch = path.match(/^\/api\/teacher\/assignments\/([^/]+)$/);
    if (delAssignMatch && method === 'DELETE') {
      const s = await requireRole(db, request, 'teacher');
      const asg = await db.prepare('SELECT * FROM assignments WHERE id = ?').bind(delAssignMatch[1]).first<AssignmentRow>();
      if (!asg) throw new HttpError(404, 'Không tìm thấy bài giao.');
      await requireTeacherClassroom(db, s.subjectId, asg.classroom_id);
      await db.prepare('DELETE FROM assignments WHERE id = ?').bind(asg.id).run();
      return json({ success: true });
    }

    const dashboardMatch = path.match(/^\/api\/teacher\/classes\/([^/]+)\/dashboard$/);
    if (dashboardMatch && method === 'GET') {
      const s = await requireRole(db, request, 'teacher');
      const cls = await requireTeacherClassroom(db, s.subjectId, dashboardMatch[1]);

      const [studentsRes, assignmentsRes, bossRes] = await Promise.all([
        db
          .prepare(
            `SELECT s.id, s.username, s.display_name, s.avatar, s.created_at,
                    COALESCE(p.xp, 0) AS xp, COALESCE(p.streak, 0) AS streak, COALESCE(p.hearts, 5) AS hearts,
                    COALESCE(p.completed_nodes_json, '{}') AS completed_nodes_json,
                    COALESCE(p.mistake_stats_json, '{}') AS mistake_stats_json,
                    p.updated_at AS progress_updated_at
             FROM students s
             LEFT JOIN student_progress p ON p.student_id = s.id
             WHERE s.classroom_id = ?
             ORDER BY xp DESC, s.display_name ASC`,
          )
          .bind(cls.id)
          .all<{
            id: string;
            username: string;
            display_name: string;
            avatar: string;
            created_at: string;
            xp: number;
            streak: number;
            hearts: number;
            completed_nodes_json: string;
            mistake_stats_json: string;
            progress_updated_at: string | null;
          }>(),
        db.prepare('SELECT * FROM assignments WHERE classroom_id = ? ORDER BY created_at DESC').bind(cls.id).all<AssignmentRow>(),
        db
          .prepare('SELECT * FROM boss_submissions WHERE classroom_id = ? ORDER BY created_at DESC LIMIT 200')
          .bind(cls.id)
          .all<BossSubRow>(),
      ]);

      const subsByStudent = new Map<string, ReturnType<typeof serializeBossSub>[]>();
      function serializeBossSub(b: BossSubRow) {
        return {
          id: b.id,
          nodeId: b.node_id,
          code: b.code,
          passedTests: Number(b.passed_tests),
          totalTests: Number(b.total_tests),
          passed: Number(b.passed) === 1,
          createdAt: b.created_at,
        };
      }
      for (const b of bossRes.results) {
        const list = subsByStudent.get(b.student_id) || [];
        if (!list.some((x) => x.nodeId === b.node_id)) {
          list.push(serializeBossSub(b));
          subsByStudent.set(b.student_id, list);
        }
      }

      const mistakeCounter = new Map<string, number>();
      const students = studentsRes.results.map((st) => {
        const completedNodes = parseJsonSafe<Record<string, unknown>>(st.completed_nodes_json, {});
        const mistakeStats = parseJsonSafe<Record<string, number>>(st.mistake_stats_json, {});
        for (const [exId, count] of Object.entries(mistakeStats)) {
          const n = Number(count || 0);
          if (n > 0) mistakeCounter.set(exId, (mistakeCounter.get(exId) || 0) + n);
        }
        const subs = subsByStudent.get(st.id) || [];
        return {
          id: st.id,
          username: st.username,
          displayName: st.display_name,
          avatar: st.avatar || '🐍',
          xp: Number(st.xp || 0),
          streak: Number(st.streak || 0),
          hearts: Number(st.hearts ?? 5),
          completedNodes,
          completedCount: Object.keys(completedNodes).length,
          bossPassedCount: Object.keys(completedNodes).filter((id) => id.endsWith('-node-5')).length,
          bossSubmissions: subs,
          updatedAt: st.progress_updated_at || st.created_at,
        };
      });

      const commonMistakes = [...mistakeCounter.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([exerciseId, count]) => ({ exerciseId, count }));

      return json({
        success: true,
        classroom: serializeClassroom(cls),
        assignments: assignmentsRes.results.map(serializeAssignment),
        students,
        commonMistakes,
      });
    }

    // ---------------- STUDENT CLASSROOM ----------------
    if (path === '/api/student/join' && method === 'POST') {
      const body = await readJson<{
        classCode?: string;
        displayName?: string;
        username?: string;
        pin?: string;
        avatar?: string;
        initialProgress?: {
          xp?: number;
          streak?: number;
          hearts?: number;
          completedNodes?: Record<string, unknown>;
          mistakeStats?: Record<string, number>;
        };
      }>(request);

      const code = str(body.classCode, 12).toUpperCase();
      const cls = await db.prepare('SELECT * FROM classrooms WHERE code = ?').bind(code).first<ClassroomRow>();
      if (!cls) throw new HttpError(404, 'Không tìm thấy lớp học với mã này. Hãy hỏi lại thầy/cô nhé.');
      if (Number(cls.allow_self_join) !== 1) {
        throw new HttpError(403, 'Lớp học này đang khóa tự đăng ký. Hãy đăng nhập bằng tài khoản thầy/cô đã cấp.');
      }

      const displayName = str(body.displayName, 80);
      const username = str(body.username, 40).toLowerCase();
      const pin = str(body.pin, 12);
      if (displayName.length < 2) throw new HttpError(400, 'Họ và tên cần ít nhất 2 ký tự.');
      if (!/^[a-z0-9._-]{2,40}$/.test(username)) {
        throw new HttpError(400, 'Tên đăng nhập cần 2–40 ký tự viết liền không dấu (chữ, số, ., _, -).');
      }
      if (!/^[a-zA-Z0-9]{4,8}$/.test(pin)) {
        throw new HttpError(400, 'Mã PIN cần 4–8 ký tự chữ hoặc số.');
      }

      const dup = await db
        .prepare('SELECT id FROM students WHERE classroom_id = ? AND username = ?')
        .bind(cls.id, username)
        .first();
      if (dup) {
        throw new HttpError(409, 'Tên đăng nhập này đã có trong lớp. Nếu là bạn, hãy chuyển sang tab Đăng nhập nhé!');
      }

      const { hash, salt } = await hashSecret(pin);
      const studentId = `st_${randomHex(8)}`;
      const now = new Date().toISOString();
      const avatar = sanitizeAvatar(body.avatar);
      const initXp = Math.max(0, Math.min(1_000_000, Number(body.initialProgress?.xp || 0) || 0));
      const initStreak = Math.max(0, Math.min(3650, Number(body.initialProgress?.streak || 0) || 0));
      const initHearts = Math.max(0, Math.min(5, Number(body.initialProgress?.hearts ?? 5)));
      const initNodes = JSON.stringify(body.initialProgress?.completedNodes || {});
      const initMistakes = JSON.stringify(body.initialProgress?.mistakeStats || {});

      await db.batch([
        db
          .prepare(
            'INSERT INTO students (id, classroom_id, username, display_name, avatar, pin_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, cls.id, username, displayName, avatar, hash, salt, now),
        db
          .prepare(
            'INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          )
          .bind(studentId, initXp, initStreak, initHearts, initNodes, initMistakes, now),
      ]);

      const token = await createSession(db, 'student', studentId);
      const studentRow = (await db.prepare('SELECT * FROM students WHERE id = ?').bind(studentId).first<StudentRow>())!;
      const payload = await buildStudentClassroomPayload(db, studentRow, cls);
      return json(
        {
          success: true,
          token,
          student: serializeStudentPublic(studentRow),
          ...payload,
        },
        201,
      );
    }

    if (path === '/api/student/login' && method === 'POST') {
      const body = await readJson<{ classCode?: string; username?: string; pin?: string }>(request);
      const code = str(body.classCode, 12).toUpperCase();
      const username = str(body.username, 40).toLowerCase();
      const cls = await db.prepare('SELECT * FROM classrooms WHERE code = ?').bind(code).first<ClassroomRow>();
      const row = cls
        ? await db
            .prepare('SELECT * FROM students WHERE classroom_id = ? AND username = ?')
            .bind(cls.id, username)
            .first<StudentRow>()
        : null;

      const subject = row?.id || `${code}:${username}`;
      const ipKey = `s:${subject}:${clientIp(request)}`;
      const accountKey = `s:${subject}`;
      await checkRateLimit(db, ipKey, 10);
      await checkRateLimit(db, accountKey, 20);

      const ok = row ? await verifySecret(str(body.pin, 20), row.pin_hash, row.salt) : false;
      if (!ok || !row || !cls) {
        await recordFailure(db, ipKey);
        await recordFailure(db, accountKey);
        throw new HttpError(401, 'Mã lớp, tên đăng nhập hoặc mã PIN chưa đúng.');
      }

      await clearFailures(db, ipKey);
      await clearFailures(db, accountKey);
      if (Math.random() < 0.05) {
        await pruneExpiredSessions(db).catch(() => {});
      }

      const token = await createSession(db, 'student', row.id);
      const prog = await db.prepare('SELECT * FROM student_progress WHERE student_id = ?').bind(row.id).first<ProgressRow>();
      const payload = await buildStudentClassroomPayload(db, row, cls);

      return json({
        success: true,
        token,
        student: serializeStudentPublic(row),
        progress: prog
          ? {
              xp: Number(prog.xp || 0),
              streak: Number(prog.streak || 0),
              hearts: Number(prog.hearts ?? 5),
              completedNodes: parseJsonSafe<Record<string, unknown>>(prog.completed_nodes_json, {}),
              mistakeStats: parseJsonSafe<Record<string, number>>(prog.mistake_stats_json, {}),
            }
          : null,
        ...payload,
      });
    }

    if (path === '/api/student/classroom' && method === 'GET') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      if (!cls) throw new HttpError(404, 'Lớp học không còn tồn tại.');
      const payload = await buildStudentClassroomPayload(db, st, cls);
      return json({ success: true, ...payload });
    }

    if (path === '/api/student/sync' && method === 'POST') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');
      const cls = await db.prepare('SELECT * FROM classrooms WHERE id = ?').bind(st.classroom_id).first<ClassroomRow>();
      if (!cls) throw new HttpError(404, 'Lớp học không còn tồn tại.');

      const body = await readJson<{
        xp?: number;
        streak?: number;
        hearts?: number;
        avatar?: string;
        completedNodes?: Record<string, { bestAccuracy?: number; xpEarned?: number; completedAt?: string; attempts?: number }>;
        mistakeStats?: Record<string, number>;
      }>(request);

      if (body.avatar && SAFE_AVATARS.has(str(body.avatar, 16))) {
        const cleanAvatar = str(body.avatar, 16);
        await db.prepare('UPDATE students SET avatar = ? WHERE id = ?').bind(cleanAvatar, st.id).run();
        st.avatar = cleanAvatar;
      }

      const existing = await db.prepare('SELECT * FROM student_progress WHERE student_id = ?').bind(st.id).first<ProgressRow>();
      const prevNodes = parseJsonSafe<Record<string, { bestAccuracy?: number; xpEarned?: number; completedAt?: string; attempts?: number }>>(
        existing?.completed_nodes_json,
        {},
      );
      const prevMistakes = parseJsonSafe<Record<string, number>>(existing?.mistake_stats_json, {});

      const mergedNodes = { ...prevNodes };
      if (body.completedNodes && typeof body.completedNodes === 'object') {
        for (const [nodeId, info] of Object.entries(body.completedNodes)) {
          if (!info || typeof info !== 'object') continue;
          const prev = mergedNodes[nodeId];
          mergedNodes[nodeId] = {
            bestAccuracy: Math.max(Number(prev?.bestAccuracy || 0), Number(info.bestAccuracy || 0)),
            xpEarned: Math.max(Number(prev?.xpEarned || 0), Number(info.xpEarned || 0)),
            completedAt: info.completedAt || prev?.completedAt || new Date().toISOString(),
            attempts: Math.max(Number(prev?.attempts || 0), Number(info.attempts || 1)),
          };
        }
      }

      const mergedMistakes = { ...prevMistakes };
      if (body.mistakeStats && typeof body.mistakeStats === 'object') {
        for (const [exId, cnt] of Object.entries(body.mistakeStats)) {
          mergedMistakes[exId] = Math.max(Number(mergedMistakes[exId] || 0), Number(cnt || 0));
        }
      }

      const nextXp = Math.max(Number(existing?.xp || 0), Math.min(1_000_000, Number(body.xp || 0) || 0));
      const nextStreak = Math.max(Number(existing?.streak || 0), Math.min(3650, Number(body.streak || 0) || 0));
      const nextHearts = Math.max(0, Math.min(5, Number(body.hearts ?? existing?.hearts ?? 5)));
      const now = new Date().toISOString();

      await db
        .prepare(
          `INSERT INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id) DO UPDATE SET
             xp = excluded.xp,
             streak = excluded.streak,
             hearts = excluded.hearts,
             completed_nodes_json = excluded.completed_nodes_json,
             mistake_stats_json = excluded.mistake_stats_json,
             updated_at = excluded.updated_at`,
        )
        .bind(st.id, nextXp, nextStreak, nextHearts, JSON.stringify(mergedNodes), JSON.stringify(mergedMistakes), now)
        .run();

      const payload = await buildStudentClassroomPayload(db, st, cls);
      return json({
        success: true,
        progress: {
          xp: nextXp,
          streak: nextStreak,
          hearts: nextHearts,
          completedNodes: mergedNodes,
          mistakeStats: mergedMistakes,
        },
        ...payload,
      });
    }

    if (path === '/api/student/boss-submit' && method === 'POST') {
      const s = await requireRole(db, request, 'student');
      const st = await db.prepare('SELECT * FROM students WHERE id = ?').bind(s.subjectId).first<StudentRow>();
      if (!st) throw new HttpError(404, 'Không tìm thấy học sinh.');

      const body = await readJson<{
        nodeId?: string;
        code?: string;
        passedTests?: number;
        totalTests?: number;
        passed?: boolean;
      }>(request);

      const nodeId = str(body.nodeId, 40);
      if (!/^unit-[1-8]-node-5$/.test(nodeId)) {
        throw new HttpError(400, 'Mã ải Boss không hợp lệ.');
      }
      const code = String(body.code ?? '').slice(0, 16_000);
      const totalTests = Math.max(1, Math.min(20, Number(body.totalTests || 1) || 1));
      const passedTests = Math.max(0, Math.min(totalTests, Number(body.passedTests || 0) || 0));
      const passed = body.passed ? 1 : 0;
      const id = `bs_${randomHex(8)}`;
      const now = new Date().toISOString();

      await db
        .prepare(
          'INSERT INTO boss_submissions (id, student_id, classroom_id, node_id, code, passed_tests, total_tests, passed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, st.id, st.classroom_id, nodeId, code, passedTests, totalTests, passed, now)
        .run();

      return json({ success: true, id, createdAt: now }, 201);
    }

    return fail(404, 'Không tìm thấy API.');
  } catch (err) {
    if (err instanceof HttpError) {
      return fail(err.status, err.message, err.extra);
    }
    console.error('PyHero API Error:', path, err);
    return fail(500, 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.');
  }
}
