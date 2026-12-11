# Data Model & Migration Plan — Rainforce 2.1 (P6)

Date: 2026-12-11. Doctrine: D7 additive-only, local-first, proven stack (Bun/TS/SQLite/Preact). No destructive migration.

## 1) Current state (v4, verified)

Existing tables (live DB read-only): `app_state, attempts, campaign, content_packs, days, desmos_lessons, ielts_assessment_scores, ielts_assessments, ielts_criterion_scores, lessons, mastery, mock_tests, practice_sessions, questions, resources, revision_queue, session_attempts, settings, sqlite_sequence, tasks, topics, vocabulary, vocabulary_fts* , vocabulary_reviews, schema_migrations`.

Preserve all rows/columns. v5 may add tables/columns/indexes only.

## 2) Additive v5 schema (proposed)

### 2.1 Extend existing tables (nullable/additive defaults)
- `campaign`: add `baseline_total INTEGER`, `baseline_rw INTEGER`, `baseline_math INTEGER`, `baseline_source TEXT`, `baseline_at TEXT`, `capacity_scenario TEXT DEFAULT 'A8'`, `daily_minutes_target INTEGER DEFAULT 480`, `deadline_verified INTEGER DEFAULT 0`.
- `tasks`: add `block_kind TEXT`, `planned_min INTEGER`, `planned_items INTEGER`, `quota_json TEXT`, `success_criteria TEXT`, `why TEXT`, `status_v2 TEXT DEFAULT 'pending'` (keep old `status`).
- `vocabulary`: add `kind TEXT DEFAULT 'word'` (`word|collocation`), `tags TEXT DEFAULT '[]'` (JSON: sat/ielts/domain), `source_pack TEXT`.
- `questions`: add `source TEXT DEFAULT 'original'` (`original|cb_qb_external|bluebook_miss`), `skill_node_id TEXT`, `hardness TEXT`.
- `mock_tests`: add `kind TEXT DEFAULT 'checkpoint'` (`baseline_diagnostic|checkpoint|dress_rehearsal|section_sim`), `source TEXT DEFAULT 'bluebook'`, `rw_score INTEGER`, `math_score INTEGER`, `notes TEXT`.

All new columns nullable or with defaults; no rewrites of existing rows required.

### 2.2 New tables

```sql
CREATE TABLE IF NOT EXISTS skill_nodes (
  id TEXT PRIMARY KEY, subject TEXT NOT NULL, domain TEXT NOT NULL, skill TEXT NOT NULL,
  description TEXT, difficulty_band TEXT, tags_json TEXT NOT NULL DEFAULT '[]', active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS skill_edges (
  parent_id TEXT NOT NULL, child_id TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'prereq',
  PRIMARY KEY(parent_id, child_id, kind)
);
CREATE TABLE IF NOT EXISTS skill_state (
  skill_node_id TEXT PRIMARY KEY, mastery_state TEXT NOT NULL DEFAULT 'new',
  reps INTEGER NOT NULL DEFAULT 0, accuracy_rolling REAL, hard_accuracy REAL,
  last_seen TEXT, next_due TEXT, error_pressure REAL NOT NULL DEFAULT 0, evidence_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS error_events (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, day INTEGER, block_id TEXT,
  skill_node_id TEXT, content_ref TEXT, source TEXT, error_type TEXT NOT NULL,
  cause TEXT, correction_rule TEXT, chosen TEXT, correct TEXT, confidence TEXT,
  severity INTEGER DEFAULT 1, status TEXT NOT NULL DEFAULT 'open'
);
CREATE TABLE IF NOT EXISTS tribunal_items (
  id TEXT PRIMARY KEY, error_event_id TEXT NOT NULL, skill_node_id TEXT,
  rung INTEGER NOT NULL DEFAULT 1, clean_streak INTEGER NOT NULL DEFAULT 0,
  next_requiz_at TEXT, last_result TEXT, status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gate_runs (
  id TEXT PRIMARY KEY, day INTEGER NOT NULL, gate_kind TEXT NOT NULL,
  source TEXT, total_score INTEGER, rw_score INTEGER, math_score INTEGER,
  passed INTEGER, band TEXT, contingency TEXT, notes TEXT, payload_json TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS block_runs (
  id TEXT PRIMARY KEY, day INTEGER NOT NULL, block_kind TEXT NOT NULL, planned_min INTEGER,
  actual_min INTEGER, planned_items INTEGER, actual_items INTEGER, status TEXT NOT NULL,
  why TEXT, success_json TEXT, started_at TEXT, ended_at TEXT
);
CREATE TABLE IF NOT EXISTS daily_logs (
  day INTEGER PRIMARY KEY, capacity_scenario TEXT, minutes_planned INTEGER, minutes_actual INTEGER,
  hard_items INTEGER, grammar_items INTEGER, vocab_new INTEGER, vocab_reviews_done INTEGER,
  ielts_minutes INTEGER, sleep_hours REAL, energy INTEGER, notes TEXT, updated_at TEXT
);
CREATE TABLE IF NOT EXISTS external_practice_logs (
  id TEXT PRIMARY KEY, day INTEGER, source TEXT NOT NULL, kind TEXT NOT NULL,
  domain TEXT, skill TEXT, difficulty TEXT, item_count INTEGER, correct_count INTEGER,
  minutes INTEGER, notes TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS content_packs_v5 (
  pack_id TEXT PRIMARY KEY, version INTEGER NOT NULL, kind TEXT NOT NULL, installed_at TEXT NOT NULL
); -- reuse existing content_packs table (already exists) via version bump; no new table needed.
```

Note: reuse `content_packs` (exists). `content_packs_v5` line above is illustrative only; implementation uses existing table.

## 3) Migration strategy

- Add `applyV5(db)` in `server/db/migrations.ts` following v4 pattern.
- v5 steps: ensure backup/checkpoint/integrity check path same as prior; `ALTER TABLE ... ADD COLUMN` only (guarded by column existence check); `CREATE TABLE IF NOT EXISTS` for new tables; create indexes.
- Register migration `{version:5, apply:applyV5}`.
- Bump `CURRENT_VERSION` to 5.
- No table rebuilds, no data deletes, no foreign-key rewrites.

## 4) Backup/import/reset contract

- Bump backup export to **v4** format (`format:'rainforce-backup-v4'`, `schemaVersion:5` or includes v5 tables). Must include all v1-v3 tables plus v5 additive tables.
- Import accepts v1-v4 backups. Unknown tables/columns ignored safely; known tables upserted/inserted as today.
- Reset wipes v5 user-record tables (`error_events, tribunal_items, gate_runs, block_runs, daily_logs, external_practice_logs, skill_state`) in addition to existing wipe list; preserves content tables and schema.
- Pre-migration backup continues (`*.pre-2.0.bak` name is historical; keep existing behavior or add versioned name additively).

## 5) ID conventions / JSON fields

- IDs: text (`err_<ts>_<rand>`, `gate_<day>_<kind>`, `blk_<day>_<kind>_<n>`), consistent with existing style.
- JSON columns (`tags_json`, `quota_json`, `success_json`, `payload_json`) for flexible additive payloads; no over-normalization in v5.
- Timestamps ISO 8601 strings (existing `now()`).

## 6) Compatibility

- Old clients reading old fields unaffected.
- New code must tolerate missing v5 rows/columns (fresh DB gets v5; imported v1-v3 gets migrated then defaults).
- content-pack loader remains idempotent; new packs for collocations/skill graph use versioned pack IDs.

## 7) Risks / mitigations

| Risk | Mitigation |
|---|---|
| ALTER TABLE fails on duplicate column | guard with `PRAGMA table_info` check before each ALTER |
| Large migration on live DB | additive DDL only; backup before migrate; integrity_check before backup |
| Backup export missing v5 tables | explicit table list constant; test import/export round trip |
| Reset leaves orphan v5 rows | include v5 tables in reset transaction |
