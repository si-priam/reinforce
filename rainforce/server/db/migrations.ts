// Versioned migration registry. v2 and v3 are ported verbatim from the 1.2.2
// boot block. v4 (2.0) is additive: content packs, campaign config, server-side
// practice sessions, vocabulary SRS v2 columns, lesson resume tracking, the
// revision config extension point, supporting indexes, and FTS5 search with a
// graceful LIKE fallback. Before v4 runs on an existing database, a one-time
// pre-upgrade backup is taken (WAL checkpoint + copy + integrity check).
import { copyFile, stat } from "node:fs/promises";
import { now } from "./schema.ts";

const hasTable = (db:any, table:string) => Boolean(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table));
const hasColumn = (db:any, table:string, column:string) => (db.prepare(`PRAGMA table_info(${table})`).all() as any[]).some((c) => c.name === column);

function applyV2(db: any) {
  // Version 2 is additive: preserve SAT records, retire only the obsolete
  // generated drill rows, and add isolated IELTS assessment storage.
  const taskColumns = db.prepare("PRAGMA table_info(tasks)").all();
  if (!taskColumns.some((column:any) => column.name === "active")) {
    db.exec("ALTER TABLE tasks ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))");
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS ielts_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_date TEXT NOT NULL,
      assessment_type TEXT NOT NULL CHECK(assessment_type IN ('listening','academic-reading','writing-task-1','writing-task-2','speaking','full-mock')),
      title TEXT, provider TEXT, source_ref TEXT, evaluator TEXT, feedback TEXT,
      duration_min INTEGER CHECK(duration_min IS NULL OR duration_min BETWEEN 1 AND 600),
      created_at TEXT NOT NULL, updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ielts_assessments_date ON ielts_assessments(assessment_date DESC,id DESC);
    CREATE TABLE IF NOT EXISTS ielts_assessment_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      assessment_id INTEGER NOT NULL REFERENCES ielts_assessments(id) ON DELETE CASCADE,
      component TEXT NOT NULL CHECK(component IN ('listening','academic-reading','writing-task-1','writing-task-2','speaking','writing','overall')),
      band REAL CHECK(band IS NULL OR (band >= 0 AND band <= 9 AND band * 2 = CAST(band * 2 AS INTEGER))),
      raw_correct INTEGER CHECK(raw_correct IS NULL OR raw_correct >= 0),
      raw_total INTEGER CHECK(raw_total IS NULL OR raw_total >= 1),
      duration_min INTEGER CHECK(duration_min IS NULL OR duration_min BETWEEN 1 AND 600),
      feedback TEXT,
      UNIQUE(assessment_id,component),
      CHECK((raw_correct IS NULL) = (raw_total IS NULL)),
      CHECK(raw_correct IS NULL OR raw_correct <= raw_total)
    );
    CREATE TABLE IF NOT EXISTS ielts_criterion_scores (
      score_id INTEGER NOT NULL REFERENCES ielts_assessment_scores(id) ON DELETE CASCADE,
      criterion_key TEXT NOT NULL CHECK(criterion_key IN ('task-achievement','task-response','coherence-cohesion','lexical-resource','grammatical-range-accuracy','fluency-coherence','pronunciation')),
      band REAL NOT NULL CHECK(band >= 0 AND band <= 9 AND band * 2 = CAST(band * 2 AS INTEGER)),
      PRIMARY KEY(score_id,criterion_key)
    );
  `);
  // Keep old generated-drill completion as history, but remove those rows from
  // the active calendar and free their order slots for fixed IELTS missions.
  db.prepare("UPDATE tasks SET active=0,sort_order=999 WHERE kind='practice-extension'").run();
  // Day 1 has elapsed in this campaign. Preserve later user day selections.
  db.prepare("UPDATE app_state SET selected_day=2,updated_at=? WHERE id=1 AND selected_day=1").run(now());
  db.prepare("INSERT INTO schema_migrations(version,applied_at) VALUES(2,?)").run(now());
}

function applyV3(db: any) {
  // Version 3 completes the resource-tracking contract. Existing result rows
  // receive a default completed state; all columns are additive and safe on
  // v1/v2 databases.
  const columns = db.prepare("PRAGMA table_info(ielts_assessments)").all();
  const additions:any[] = [
    ["resource_url", "TEXT"],
    ["book_edition", "TEXT"],
    ["test_number", "TEXT"],
    ["section_part", "TEXT"],
    ["completion_state", "TEXT NOT NULL DEFAULT 'completed' CHECK(completion_state IN ('planned','completed','reviewed'))"]
  ];
  for (const [name, declaration] of additions) {
    if (!columns.some((column:any) => column.name === name)) db.exec(`ALTER TABLE ielts_assessments ADD COLUMN ${name} ${declaration}`);
  }
  db.prepare("INSERT INTO schema_migrations(version,applied_at) VALUES(3,?)").run(now());
}

function applyV4(db: any, dbPath: string) {
  // Version 4 (Rainforce 2.0): all additive. See docs/redesign/data-architecture.md §2.
  db.exec(`
    CREATE TABLE IF NOT EXISTS content_packs (
      pack_id TEXT PRIMARY KEY,
      version INTEGER NOT NULL,
      kind TEXT NOT NULL,
      installed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS campaign (
      id INTEGER PRIMARY KEY CHECK(id=1),
      start_date TEXT NOT NULL DEFAULT '2026-12-07',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS practice_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL CHECK(mode IN ('learning','exam')),
      filters_json TEXT NOT NULL DEFAULT '{}',
      question_ids_json TEXT NOT NULL,
      current_index INTEGER NOT NULL DEFAULT 0,
      exam_state_json TEXT,
      started_at TEXT NOT NULL,
      finished_at TEXT,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS session_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES practice_sessions(id),
      attempt_id INTEGER NOT NULL,
      question_id TEXT NOT NULL,
      answered_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_attempts_question ON attempts(question_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_created ON attempts(created_at);
    CREATE INDEX IF NOT EXISTS idx_ielts_scores_assessment ON ielts_assessment_scores(assessment_id);
    CREATE INDEX IF NOT EXISTS idx_practice_sessions_open ON practice_sessions(finished_at, started_at);
  `);
  if (!hasColumn(db, "vocabulary", "ease")) db.exec("ALTER TABLE vocabulary ADD COLUMN ease REAL NOT NULL DEFAULT 2.5");
  if (!hasColumn(db, "vocabulary", "reps")) db.exec("ALTER TABLE vocabulary ADD COLUMN reps INTEGER NOT NULL DEFAULT 0");
  if (!hasColumn(db, "vocabulary", "lapse")) db.exec("ALTER TABLE vocabulary ADD COLUMN lapse INTEGER NOT NULL DEFAULT 0");
  if (!hasColumn(db, "vocabulary_reviews", "ease_after")) db.exec("ALTER TABLE vocabulary_reviews ADD COLUMN ease_after REAL");
  if (!hasColumn(db, "mastery", "lessons_read")) db.exec("ALTER TABLE mastery ADD COLUMN lessons_read TEXT");
  if (!hasColumn(db, "settings", "revision_config_json")) db.exec("ALTER TABLE settings ADD COLUMN revision_config_json TEXT NOT NULL DEFAULT '{}'");
  db.prepare("INSERT OR IGNORE INTO campaign(id,start_date,created_at,updated_at) VALUES(1,'2026-12-07',?,?)").run(now(), now());
  // Existing vocabulary rows adopt SRS v2 defaults; existing next_review dates
  // remain authoritative (documented migration rule).
  db.exec("UPDATE vocabulary SET ease=2.5, reps=0, lapse=0 WHERE ease IS NULL OR reps IS NULL OR lapse IS NULL");
  setupVocabularyFts(db);
  db.prepare("INSERT INTO schema_migrations(version,applied_at) VALUES(4,?)").run(now());
}

// FTS5 for vocabulary search, with a recorded capability probe and graceful
// LIKE fallback when the module is unavailable.
export function setupVocabularyFts(db: any): boolean {
  if (hasTable(db, "vocabulary_fts")) return true;
  try {
    db.exec(`
      CREATE VIRTUAL TABLE vocabulary_fts USING fts5(word, definition, example, content='vocabulary', content_rowid='id');
      INSERT INTO vocabulary_fts(rowid, word, definition, example) SELECT id, word, definition, example FROM vocabulary;
      CREATE TRIGGER vocabulary_ai AFTER INSERT ON vocabulary BEGIN
        INSERT INTO vocabulary_fts(rowid, word, definition, example) VALUES (new.id, new.word, new.definition, new.example);
      END;
      CREATE TRIGGER vocabulary_ad AFTER DELETE ON vocabulary BEGIN
        INSERT INTO vocabulary_fts(vocabulary_fts, rowid, word, definition, example) VALUES ('delete', old.id, old.word, old.definition, old.example);
      END;
      CREATE TRIGGER vocabulary_au AFTER UPDATE ON vocabulary BEGIN
        INSERT INTO vocabulary_fts(vocabulary_fts, rowid, word, definition, example) VALUES ('delete', old.id, old.word, old.definition, old.example);
        INSERT INTO vocabulary_fts(rowid, word, definition, example) VALUES (new.id, new.word, new.definition, new.example);
      END;
    `);
    return true;
  } catch {
    return false; // LIKE fallback; availability is reported by /api/data/inspect
  }
}

export function ftsAvailable(db: any): boolean {
  return hasTable(db, "vocabulary_fts");
}

async function preUpgradeBackup(db: any, dbPath: string) {
  const backupPath = `${dbPath}.pre-2.0.bak`;
  try {
    await stat(backupPath);
    return backupPath; // never overwrite or delete an existing safety copy
  } catch { /* not present — create it */ }
  const checkpoint = db.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get() as any;
  if (Number(checkpoint?.busy ?? 0) !== 0) throw new Error("SQLite WAL checkpoint is busy; refusing to upgrade without a safe backup.");
  await copyFile(dbPath, backupPath);
  const probe = db.prepare("PRAGMA integrity_check").get() as any;
  if (Object.values(probe ?? {})[0] !== "ok") throw new Error("Backup integrity check failed; upgrade aborted. The original database is untouched.");
  return backupPath;
}

export async function applyMigrations(db: any, dbPath: string): Promise<{ upgraded: boolean; backupPath: string | null }> {
  let upgraded = false;
  let backupPath: string | null = null;
  if (!db.prepare("SELECT version FROM schema_migrations WHERE version=2").get()) {
    db.transaction(() => applyV2(db))();
    upgraded = true;
  }
  if (!db.prepare("SELECT version FROM schema_migrations WHERE version=3").get()) {
    db.transaction(() => applyV3(db))();
    upgraded = true;
  }
  if (!db.prepare("SELECT version FROM schema_migrations WHERE version=4").get()) {
    // The one-time safety net before the 2.0 schema change.
    backupPath = await preUpgradeBackup(db, dbPath);
    db.transaction(() => applyV4(db, dbPath))();
    upgraded = true;
  }
  return { upgraded, backupPath };
}
