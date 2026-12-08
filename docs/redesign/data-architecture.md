# Data Architecture — Rainforce 2.0

> Schema evolution from v3 to v4: content/progress separation, campaign configuration, search, pagination, sessioning, and backup format v3. All changes are additive; existing study progress is never deleted or reset. ERD and data-flow diagrams: `diagrams.md`.

## 1. Principles

1. **Content and progress are different things.** Content (topics, lessons, questions, vocabulary, plan, resources, Desmos, IELTS lessons) changes with content releases; progress (attempts, mastery, reviews, tasks, assessments) belongs to the learner. 2.0 stores content in SQLite but loads it from **versioned content packs** and only re-writes when the pack version changes.
2. **Never destroy data.** Migrations are additive; the reset path is explicit and gated; backups retain everything.
3. **Every growing list is indexed, searchable, and paginated** (questions, vocabulary, attempts, assessments).
4. **Version everything**: schema migrations (`schema_migrations`), backup format (`schemaVersion`), content packs (`content_packs`).

## 2. New/changed tables (schema v4, all additive)

```sql
-- content pack registry: gates seeding; written once per pack version change
CREATE TABLE IF NOT EXISTS content_packs (
  pack_id TEXT PRIMARY KEY,                -- 'sat-core' | 'ielts-academic'
  version INTEGER NOT NULL,
  kind TEXT NOT NULL,
  installed_at TEXT NOT NULL
);

-- campaign configuration: replaces the hardcoded 2026-12-07 constant
CREATE TABLE IF NOT EXISTS campaign (
  id INTEGER PRIMARY KEY CHECK(id=1),
  start_date TEXT NOT NULL DEFAULT '2026-12-07',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- server-side practice/exam sessions (resumable)
CREATE TABLE IF NOT EXISTS practice_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mode TEXT NOT NULL CHECK(mode IN ('learning','exam')),
  filters_json TEXT NOT NULL DEFAULT '{}',
  question_ids_json TEXT NOT NULL,
  current_index INTEGER NOT NULL DEFAULT 0,
  exam_state_json TEXT,                    -- started_at, ends_at, flags, submitted_at, results
  started_at TEXT NOT NULL,
  finished_at TEXT,
  updated_at TEXT NOT NULL
);

-- SRS v2 fields on vocabulary (additive columns)
ALTER TABLE vocabulary ADD COLUMN ease REAL NOT NULL DEFAULT 2.5;
ALTER TABLE vocabulary ADD COLUMN reps INTEGER NOT NULL DEFAULT 0;
ALTER TABLE vocabulary ADD COLUMN lapse INTEGER NOT NULL DEFAULT 0;

ALTER TABLE vocabulary_reviews ADD COLUMN ease_after REAL;  -- audit trail

-- lesson resume tracking
ALTER TABLE mastery ADD COLUMN lessons_read TEXT;  -- 'foundation', 'advanced', or null

-- config extension point (revision rules etc.), defaults only in 2.0
ALTER TABLE settings ADD COLUMN revision_config_json TEXT NOT NULL DEFAULT '{}';
```

Indexes (additive):

```sql
CREATE INDEX IF NOT EXISTS idx_attempts_question ON attempts(question_id);
CREATE INDEX IF NOT EXISTS idx_attempts_created ON attempts(created_at);
CREATE INDEX IF NOT EXISTS idx_ielts_scores_assessment ON ielts_assessment_scores(assessment_id);
CREATE INDEX IF NOT EXISTS idx_practice_sessions_open ON practice_sessions(finished_at, started_at);
```

Vocabulary search — SQLite FTS5 (bun:sqlite supports the module; capability probe at migration time with graceful fallback):

```sql
CREATE VIRTUAL TABLE IF NOT EXISTS vocabulary_fts USING fts5(word, definition, example, content='vocabulary', content_rowid='id');
-- kept in sync by AFTER INSERT/UPDATE/DELETE triggers; fallback = LIKE queries
```

Unchanged tables: `days`, `topics`, `tasks`, `lessons`, `questions`, `attempts`, `mastery` (plus one column), `vocabulary_reviews`, `revision_queue`, `mock_tests`, `resources`, `desmos_lessons`, `app_state`, `settings` (plus columns), `ielts_*`.

## 3. Content packs

```
content/
├── packs.ts              — registry: packId → {version, kind, load()}
├── sat-core/             — curriculum topics/lessons/questions/desmos/day-plan/vocabulary (from data/*.ts)
└── ielts-academic/       — pillars/actions/missions/resources/criteria/lessons (from data/ielts.ts)
```

Loader algorithm at boot (replaces unconditional re-seeding — fixes the 5.2–5.7 s boot):

```
for pack in registry:
    row = SELECT version FROM content_packs WHERE pack_id = ?
    if row.version == pack.version: skip                    # steady state: zero writes
    else:
        BEGIN TRANSACTION (single)
            run INSERT OR REPLACE / targeted UPDATE statements for pack content
            INSERT INTO content_packs VALUES (pack_id, version, kind, now())  # upsert
        COMMIT
```

- Steady-state boot (no content change) performs **zero content writes**; expected boot time target < 0.4 s including process start.
- Content pack versions are bumped manually when content changes; the migration notes which pack versions ship with app 2.0.0 (`sat-core` v2, `ielts-academic` v2 — new numbering independent of schema version).
- Content upgrade is idempotent (safe on re-boot crash) and transactional.
- Future packs (new curricula, new exam categories, expanded question banks) register in `packs.ts` + data files — no schema change required for content-only additions.

## 4. API v2 surface (data contracts)

Kept (behavior preserved): `/api/health`, `/api/topic/:id` (→ `/api/sat/topic/:id` alias), `/api/questions` (filters), `/api/ielts/assessments*` (full CRUD + validation), `/api/settings` PATCH (+ start_date, revision config ignored if absent), `/api/state/route`, `/api/tasks/:id`, `/api/revision/:topicId`, `/api/vocabulary/review`, `/api/mock`, `/api/export`, `/api/import`, `/api/reset`.

New / changed:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/bootstrap` | **slim shell** (≤ 25 KB): campaign + settings + today day/tasks + counters + resume pointers |
| `GET /api/plan/day/:n` | day detail + tasks + topics + missions |
| `GET /api/sat/overview`, `/api/sat/topics`, `/api/sat/progress` | SAT workspace data |
| `GET /api/sat/topic/:id` | topic + lessons + questions + related (existing shape) |
| `GET/POST /api/practice/sessions`, `GET /api/practice/sessions/:id`, `POST …/:id/attempt`, `POST …/:id/finish` | sessioned practice + exam |
| `GET /api/practice/mistakes?topic=&mode=` | mistake library feed |
| `GET /api/revision/queue` | due topics + vocab counts |
| `GET /api/revision/vocabulary?q=&day=&status=&due=&page=` | paginated deck + FTS search |
| `GET /api/analytics/{summary,trend,domains,weakness,pace,history,mocks}` | decomposed analytics |
| `GET /api/ielts/progress` | band series |
| `GET /api/data/inspect` | table counts, integrity_check, schema version, pack versions, DB size |
| `POST /api/lessons/:key/read` | lesson page read tracking (resume) |

Pagination convention: `page` + `pageSize` (default 25, max 100) with `{items, page, pageSize, total}` envelopes on vocabulary/history/questions lists.

## 5. Backup format v3

- `schemaVersion: 3`, superset of v2: adds `content_packs`, `campaign`, `practice_sessions`, the new `vocabulary` columns (`ease`, `reps`, `lapse`), `vocabulary_reviews.ease_after`, `mastery.lessons_read`, `settings.revision_config_json` + `settings.start_date` (if the column exists).
- Import accepts **v1** (legacy SAT), **v2** (SAT+IELTS), **v3**: v1/v2 imports leave new columns at defaults (safe additive); v3 imports restore sessions and SRS state.
- Export/import replace semantics unchanged (documented, with a preview summary dialog before import confirms).
- Round-trip tests: v3 export → reset → import → equality check on all tables (extends the existing acceptance suite).

## 6. Migration plan v3 → v4 (executed at first 2.0 boot)

1. Pre-migration backup: copy `rainforce.sqlite` → `rainforce.sqlite.pre-2.0.bak` (+ WAL checkpoint first), verified by `integrity_check` (same discipline as the installer's legacy migration).
2. Single transaction: create new tables/indexes/columns (all additive), write `schema_migrations` v4 row.
3. Initialize `campaign` row from the constant `2026-12-07` (or from existing settings deadline − 19 days if the deadline has been customized — no, keep the documented constant; deadline remains separate as today).
4. Initialize SRS columns at defaults (`ease 2.5, reps 0, lapse 0`) — existing `next_review` dates remain authoritative.
5. Insert `content_packs` rows at the shipping pack versions (first boot seeds content once through the pack loader).
6. Post-migration verification: row counts before/after equal for all pre-existing tables (no loss), FK integrity, `integrity_check` = ok.
7. If any step fails: transaction rolls back; the app refuses to start with a clear message pointing at the `.bak` file and the restore path (backup import). The `.bak` is never auto-deleted.

Data-migration tests (extend `scripts/test.ts`): build a populated v3 fixture DB → boot 2.0 → assert counts preserved, new columns defaulted, packs registered, second boot performs zero content writes, backup import restores everything.

## 7. Future growth checklist (per requirements)

- New curricula / learning materials → new content pack + version bump.
- New exam category (e.g., TOEFL, GRE) → new pack + workspace route family; schema unchanged unless new assessment semantics (then additive tables like the IELTS trio).
- Larger question libraries → pagination + indexes already in place; question bank growth needs no schema change (`questions` + pack version).
- Custom study plans → `campaign` + `days` are data; a future plan editor edits tables, not code.
- New assessment criteria / expanded vocabulary / configurable revision rules → criteria sets are content pack data; revision rules via `revision_config_json` extension point.
- New analytics → new read-only endpoints; no write-path impact.
- Archival/history → attempts and reviews are append-only; backup v3 carries everything.

## 8. Integrity and recovery

- WAL + foreign_keys stay on; `integrity_check` exposed in Data → Inspect.
- All writes in `db.transaction` where multi-statement.
- Reset remains the only destructive operation, gated behind typed confirmation text (unchanged from 1.2.2 behavior, now in the Danger Zone).
- Installer flow unchanged (checksum-verified archive; DB migrated in place with retained backup; study data preserved across updates).
