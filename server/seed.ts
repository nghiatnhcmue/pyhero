import type { D1DatabaseLike } from './d1Types.ts';
import { hashSecret } from './lib.ts';

export const DEMO_ADMIN_ID = 't_demo_admin';
export const DEMO_CLASS_ID = 'cls_demo_10a1';
export const DEMO_ACCOUNT_IDS = [DEMO_ADMIN_ID, 't_demo_gv', 'st_demo_hs', 'st_demo_hs2', 'st_demo_hs3'];

const seedMemo = new WeakMap<D1DatabaseLike, Promise<void>>();
const revokeMemo = new WeakMap<D1DatabaseLike, Promise<void>>();

function buildDemoCompletedNodes(count: number, xpPerNode = 35): Record<string, unknown> {
  const ids = [
    'unit-1-node-1',
    'unit-1-node-2',
    'unit-1-node-3',
    'unit-1-node-4',
    'unit-1-node-5',
    'unit-2-node-1',
    'unit-2-node-2',
  ];
  const out: Record<string, unknown> = {};
  const ts = '2026-12-16T08:00:00.000Z';
  for (let i = 0; i < Math.min(count, ids.length); i++) {
    out[ids[i]] = {
      bestAccuracy: i === 4 ? 100 : 95,
      xpEarned: i === 4 ? 70 : xpPerNode,
      completedAt: ts,
      attempts: 1,
    };
  }
  return out;
}

async function seedDatabase(db: D1DatabaseLike, forceReset: boolean): Promise<void> {
  if (!forceReset) {
    const existing = await db.prepare("SELECT id FROM teachers WHERE id = 't_demo_admin'").first();
    if (existing) return;
  } else {
    await db.batch([
      db.prepare("DELETE FROM boss_submissions WHERE id = 'bs_demo_u1' OR student_id IN ('st_demo_hs', 'st_demo_hs2', 'st_demo_hs3')"),
      db.prepare("DELETE FROM item_results WHERE student_id IN ('st_demo_hs', 'st_demo_hs2', 'st_demo_hs3')"),
      db.prepare("DELETE FROM student_progress WHERE student_id IN ('st_demo_hs', 'st_demo_hs2', 'st_demo_hs3')"),
      db.prepare("DELETE FROM sessions WHERE subject_id IN ('t_demo_admin', 't_demo_gv', 'st_demo_hs', 'st_demo_hs2', 'st_demo_hs3')"),
      db.prepare("DELETE FROM students WHERE id IN ('st_demo_hs', 'st_demo_hs2', 'st_demo_hs3')"),
      db.prepare("DELETE FROM assignments WHERE classroom_id = 'cls_demo_10a1'"),
      db.prepare("DELETE FROM classrooms WHERE id = 'cls_demo_10a1'"),
      db.prepare("DELETE FROM teachers WHERE id IN ('t_demo_admin', 't_demo_gv')"),
    ]);
  }

  const now = new Date().toISOString();
  const [adminCred, gvCred, hsCred] = await Promise.all([
    hashSecret('admin12345'),
    hashSecret('gv123456'),
    hashSecret('1234'),
  ]);

  const demoStudents = [
    {
      id: 'st_demo_hs',
      username: 'hs',
      displayName: 'Nguyễn Minh Anh (HS Mẫu)',
      email: 'hs@pyhero.edu.vn',
      xp: 245,
      streak: 5,
      hearts: 5,
      nodes: buildDemoCompletedNodes(6),
      mistakes: { 'u1-n1-e1': 2, 'u1-n3-e1': 1 },
    },
    {
      id: 'st_demo_hs2',
      username: 'hs2',
      displayName: 'Trần Quốc Bảo',
      email: 'hs2@pyhero.edu.vn',
      xp: 320,
      streak: 7,
      hearts: 5,
      nodes: buildDemoCompletedNodes(7),
      mistakes: { 'u1-n2-e1': 1 },
    },
    {
      id: 'st_demo_hs3',
      username: 'hs3',
      displayName: 'Lê Hoàng Châu',
      email: 'hs3@pyhero.edu.vn',
      xp: 140,
      streak: 2,
      hearts: 4,
      nodes: buildDemoCompletedNodes(3),
      mistakes: { 'u1-n1-e1': 1 },
    },
  ];

  const statements = [
    db
      .prepare(
        `INSERT OR IGNORE INTO teachers (id, username, display_name, email, is_admin, pass_hash, salt, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind('t_demo_admin', 'admin', 'Admin Hệ Thống PyHero', 'admin@pyhero.edu.vn', 1, adminCred.hash, adminCred.salt, now),
    db
      .prepare(
        `INSERT OR IGNORE INTO teachers (id, username, display_name, email, is_admin, pass_hash, salt, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind('t_demo_gv', 'gv', 'Thầy Nghĩa — GV Tin học 10', 'gv@pyhero.edu.vn', 0, gvCred.hash, gvCred.salt, now),
    db
      .prepare(
        `INSERT OR IGNORE INTO classrooms (id, code, name, teacher_id, allow_self_join, unlocked_units_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        'cls_demo_10a1',
        'DEMO10',
        'Lớp 10A1 — Tin học Python (Mẫu)',
        't_demo_gv',
        1,
        JSON.stringify(['unit-1', 'unit-2', 'unit-3']),
        now,
      ),
    db
      .prepare(
        `INSERT OR IGNORE INTO assignments (id, classroom_id, title, unit_ids_json, require_boss, target_xp, due_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        'asg_demo_u1u2',
        'cls_demo_10a1',
        'Tuần 1–2: Làm quen Python, Biến & Kiểu dữ liệu',
        JSON.stringify(['unit-1', 'unit-2']),
        1,
        150,
        null,
        now,
      ),
  ];

  for (const st of demoStudents) {
    statements.push(
      db
        .prepare(
          `INSERT OR IGNORE INTO students (id, classroom_id, username, display_name, email, avatar, pin_hash, salt, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(st.id, 'cls_demo_10a1', st.username, st.displayName, st.email, 'bibi', hsCred.hash, hsCred.salt, now),
      db
        .prepare(
          `INSERT OR IGNORE INTO student_progress (student_id, xp, streak, hearts, completed_nodes_json, mistake_stats_json, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(st.id, st.xp, st.streak, st.hearts, JSON.stringify(st.nodes), JSON.stringify(st.mistakes), now),
    );
  }

  statements.push(
    db
      .prepare(
        `INSERT OR IGNORE INTO boss_submissions (id, student_id, classroom_id, node_id, code, passed_tests, total_tests, passed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        'bs_demo_u1',
        'st_demo_hs',
        'cls_demo_10a1',
        'unit-1-node-5',
        'ten = "Bibi"\ncap_do = 1\nprint("Anh hung:", ten)\nprint("Cap do:", cap_do)',
        3,
        3,
        1,
        now,
      ),
  );

  await db.batch(statements);
}

export function revokeDemoSessionStatements(db: D1DatabaseLike) {
  return DEMO_ACCOUNT_IDS.map((id) => db.prepare('DELETE FROM sessions WHERE subject_id = ?').bind(id));
}

/**
 * Tài khoản mẫu bị tắt bằng biến môi trường thì không có lượt lưu cấu hình nào để thu hồi phiên,
 * nên lần gọi API đầu tiên sau khi khởi động phải tự dọn các phiên mẫu còn mở.
 */
export function revokeDemoSessionsOnce(db: D1DatabaseLike): Promise<void> {
  if (!revokeMemo.has(db)) {
    const p = db
      .batch(revokeDemoSessionStatements(db))
      .then(() => undefined)
      .catch((err) => {
        revokeMemo.delete(db);
        throw err;
      });
    revokeMemo.set(db, p);
  }
  return revokeMemo.get(db)!;
}

export function ensureDemoAccounts(db: D1DatabaseLike, forceReset = false): Promise<void> {
  if (forceReset) {
    seedMemo.delete(db);
  }
  if (!seedMemo.has(db)) {
    const p = seedDatabase(db, forceReset).catch((err) => {
      seedMemo.delete(db);
      throw err;
    });
    seedMemo.set(db, p);
  }
  return seedMemo.get(db)!;
}
