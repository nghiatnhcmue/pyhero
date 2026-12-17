-- PyHero Cloudflare D1 Initial Schema (0001_init.sql)

CREATE TABLE IF NOT EXISTS teachers (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  google_sub TEXT,
  is_admin INTEGER NOT NULL DEFAULT 0,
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
