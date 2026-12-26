-- Cấu trúc cơ sở dữ liệu D1 của PyHero.
-- Máy chủ tự tạo bảng và tự thêm cột còn thiếu khi khởi động (server/lib.ts, server/contestRoutes.ts), nên không bắt buộc chạy
-- tệp này. Sửa cấu trúc ở hai tệp trên thì sửa cả ở đây: tests/schema.test.ts báo đỏ nếu hai bên khác nhau.

CREATE TABLE IF NOT EXISTS teachers (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  google_sub TEXT,
  is_admin INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teachers_google ON teachers(google_sub);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_subject ON sessions(subject_id);

CREATE TABLE IF NOT EXISTS classrooms (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  allow_self_join INTEGER NOT NULL DEFAULT 1,
  unlocked_units_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_classrooms_teacher ON classrooms(teacher_id);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  classroom_id TEXT NOT NULL,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  google_sub TEXT,
  avatar TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(classroom_id, username)
);

CREATE INDEX IF NOT EXISTS idx_students_class ON students(classroom_id);
CREATE INDEX IF NOT EXISTS idx_students_google ON students(google_sub);

CREATE TABLE IF NOT EXISTS student_progress (
  student_id TEXT PRIMARY KEY,
  xp INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  hearts INTEGER NOT NULL DEFAULT 5,
  completed_nodes_json TEXT NOT NULL DEFAULT '{}',
  mistake_stats_json TEXT NOT NULL DEFAULT '{}',
  client_state_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  classroom_id TEXT NOT NULL,
  title TEXT NOT NULL,
  unit_ids_json TEXT NOT NULL,
  require_boss INTEGER NOT NULL DEFAULT 0,
  target_xp INTEGER NOT NULL DEFAULT 0,
  due_at TEXT,
  created_at TEXT NOT NULL,
  item_ids_json TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX IF NOT EXISTS idx_assignments_class ON assignments(classroom_id);

CREATE TABLE IF NOT EXISTS boss_submissions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  classroom_id TEXT NOT NULL,
  node_id TEXT NOT NULL,
  code TEXT NOT NULL,
  passed_tests INTEGER NOT NULL,
  total_tests INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_boss_class_student ON boss_submissions(classroom_id, student_id);

CREATE TABLE IF NOT EXISTS bank_items (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  level INTEGER NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'private',
  content_json TEXT NOT NULL,
  published_json TEXT,
  review_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bank_items_author ON bank_items(author_id);
CREATE INDEX IF NOT EXISTS idx_bank_items_status ON bank_items(status);

CREATE TABLE IF NOT EXISTS item_results (
  student_id TEXT NOT NULL,
  classroom_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  passed INTEGER NOT NULL,
  first_try_passed INTEGER NOT NULL,
  attempts INTEGER NOT NULL,
  passed_tests INTEGER NOT NULL,
  total_tests INTEGER NOT NULL,
  code TEXT,
  updated_at TEXT NOT NULL,
  passed_at TEXT,
  PRIMARY KEY (student_id, item_id)
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Hỏi đáp giữa học sinh và thầy cô

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL,
  topic TEXT NOT NULL,
  item_id TEXT,
  code TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,
  seen INTEGER NOT NULL DEFAULT 1,
  messages_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_questions_student ON questions(student_id, status);

-- Đội tuyển: đề giáo viên ghép, đề giao cho lớp, kết quả thi

CREATE TABLE IF NOT EXISTS contest_sets (
  id TEXT PRIMARY KEY,
  teacher_id TEXT NOT NULL,
  title TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  scoring TEXT NOT NULL,
  problems_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contest_sets_teacher ON contest_sets(teacher_id);

CREATE TABLE IF NOT EXISTS contest_assignments (
  id TEXT PRIMARY KEY,
  classroom_id TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  set_ref TEXT NOT NULL,
  title TEXT NOT NULL,
  set_json TEXT NOT NULL,
  opens_at TEXT,
  closes_at TEXT,
  hide_results INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contest_asg_class ON contest_assignments(classroom_id);

CREATE TABLE IF NOT EXISTS contest_results (
  assignment_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  score REAL NOT NULL DEFAULT 0,
  max_score REAL NOT NULL DEFAULT 0,
  penalty_min INTEGER NOT NULL DEFAULT 0,
  solved INTEGER NOT NULL DEFAULT 0,
  problems_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL,
  PRIMARY KEY (assignment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_contest_results_student ON contest_results(student_id);
