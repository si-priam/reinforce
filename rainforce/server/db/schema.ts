// Baseline DDL (schema v1 baseline, idempotent CREATE IF NOT EXISTS) — ported
// verbatim from the 1.2.2 boot block. Versioned changes live in migrations.ts.
export const BASE_DDL = `
CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK(id=1), deadline TEXT NOT NULL, daily_target_hours REAL NOT NULL,
  target_total INTEGER NOT NULL, target_rw INTEGER NOT NULL, target_math INTEGER NOT NULL,
  acceptable_total INTEGER NOT NULL, stretch_total INTEGER NOT NULL, theme TEXT NOT NULL,
  text_size TEXT NOT NULL, density TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS days (
  day_num INTEGER PRIMARY KEY, date TEXT NOT NULL UNIQUE, phase TEXT NOT NULL, focus TEXT NOT NULL,
  math_topic_id TEXT NOT NULL, reading_topic_id TEXT NOT NULL, mock_number INTEGER, desmos_index INTEGER
);
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY, subject TEXT NOT NULL, domain TEXT NOT NULL, title TEXT NOT NULL,
  skills_json TEXT NOT NULL, prerequisites_json TEXT NOT NULL, summary TEXT NOT NULL,
  content_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY, day_num INTEGER NOT NULL REFERENCES days(day_num), sort_order INTEGER NOT NULL,
  kind TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, topic_id TEXT,
  href TEXT NOT NULL, estimate_min INTEGER NOT NULL DEFAULT 0, priority INTEGER NOT NULL DEFAULT 3,
  optional INTEGER NOT NULL DEFAULT 0, completed INTEGER NOT NULL DEFAULT 0, completed_at TEXT,
  UNIQUE(day_num, sort_order)
);
CREATE INDEX IF NOT EXISTS idx_tasks_day ON tasks(day_num, sort_order);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY, topic_id TEXT NOT NULL REFERENCES topics(id), page TEXT NOT NULL,
  content_json TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY, topic_id TEXT NOT NULL REFERENCES topics(id), domain TEXT NOT NULL,
  difficulty TEXT NOT NULL, stem TEXT NOT NULL, passage TEXT, choices_json TEXT NOT NULL,
  answer_index INTEGER NOT NULL, explanation TEXT NOT NULL, distractors_json TEXT NOT NULL,
  hints_json TEXT NOT NULL, seconds INTEGER NOT NULL, question_type TEXT NOT NULL DEFAULT 'mcq'
);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id, difficulty);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, question_id TEXT NOT NULL REFERENCES questions(id),
  topic_id TEXT NOT NULL, selected_answer TEXT NOT NULL, correct INTEGER NOT NULL,
  mode TEXT NOT NULL, time_ms INTEGER NOT NULL DEFAULT 0, confidence TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_topic ON attempts(topic_id, created_at);
CREATE TABLE IF NOT EXISTS mastery (
  topic_id TEXT PRIMARY KEY REFERENCES topics(id), status TEXT NOT NULL DEFAULT 'not-started',
  lesson_completed_at TEXT, attempt_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0, hard_attempts INTEGER NOT NULL DEFAULT 0,
  last_practice_at TEXT, mastered_at TEXT, evidence_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS vocabulary (
  id INTEGER PRIMARY KEY AUTOINCREMENT, day_num INTEGER NOT NULL, word TEXT NOT NULL UNIQUE,
  definition TEXT NOT NULL, example TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
  next_review TEXT, last_review TEXT, correct_streak INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_vocab_day ON vocabulary(day_num, id);
CREATE INDEX IF NOT EXISTS idx_vocab_due ON vocabulary(next_review);
CREATE TABLE IF NOT EXISTS vocabulary_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT, vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id),
  rating TEXT NOT NULL, reviewed_at TEXT NOT NULL, due_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS revision_queue (
  topic_id TEXT PRIMARY KEY REFERENCES topics(id), next_due TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 2, last_review TEXT, difficulty TEXT NOT NULL DEFAULT 'normal'
);
CREATE TABLE IF NOT EXISTS mock_tests (
  id INTEGER PRIMARY KEY, planned_day INTEGER NOT NULL, test_date TEXT NOT NULL,
  rw_score INTEGER, math_score INTEGER, total_score INTEGER, domain_results_json TEXT NOT NULL DEFAULT '{}',
  notes TEXT, submitted_at TEXT
);
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, access TEXT NOT NULL,
  supports TEXT NOT NULL, url TEXT NOT NULL, recommended TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS desmos_lessons (
  id TEXT PRIMARY KEY, sort_order INTEGER NOT NULL, title TEXT NOT NULL,
  body TEXT NOT NULL, practice TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS app_state (
  id INTEGER PRIMARY KEY CHECK(id=1), last_route TEXT NOT NULL DEFAULT '/', selected_day INTEGER NOT NULL DEFAULT 1,
  last_anchor TEXT, updated_at TEXT NOT NULL
);
`;

export const now = () => new Date().toISOString();
export const dayDate = (day:number) => new Date(Date.UTC(2026, 11, 11 + day)).toISOString().slice(0, 10);
export const slug = (s:string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Per-user singleton defaults. INSERT OR IGNORE on existing rows performs no
// writes, so steady-state boots stay write-free.
import { CAMPAIGN } from "../../data/plan.ts";

export function ensureBaseSchema(db: any) {
  db.exec(BASE_DDL);
  db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)").run(now());
  db.prepare(`INSERT OR IGNORE INTO settings(id, deadline, daily_target_hours, target_total, target_rw, target_math, acceptable_total, stretch_total, theme, text_size, density, updated_at)
VALUES(1, ?, ?, ?, ?, ?, ?, ?, 'system', 'comfortable', 'standard', ?)`).run(
    CAMPAIGN.deadline, CAMPAIGN.dailyTargetHours, CAMPAIGN.targetTotal, CAMPAIGN.targetReadingWriting,
    CAMPAIGN.targetMath, CAMPAIGN.acceptableTotal, CAMPAIGN.stretchTotal, now()
  );
  db.prepare("INSERT OR IGNORE INTO app_state(id,last_route,selected_day,updated_at) VALUES(1,'/',2,?)").run(now());
}
