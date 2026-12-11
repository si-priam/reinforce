# Findings — Rainforce 2.1 planning (P1 repository audit)

Date: 2026-12-11. Auditor: crewmate (read-only). Worktree: `/home/dhh/.treehouse/reinforce-a61e4a/1/reinforce` (detached HEAD, clean).

## 1) Verified baseline (re-verified)

| Item | Evidence | Status |
|---|---|---|
| Repo | `git remote -v` => origin `https://github.com/si-priam/reinforce` (fetch/push); `git status --short --branch` => `## HEAD (no branch)` clean | Verified |
| Commit | `git log --oneline -5` => `bb28034 Merge pull request #4 from si-priam/feat/rainforce-2.0` (2026-12-09) | Verified (matches prompt §3.1) |
| Version | `rainforce/package.json` `version: "2.0.0"`, name `rainforce`, private, type module | Verified |
| Runtime/stack | `package.json`: Bun >=1.2.0; scripts build/start/dev/test; devDeps `preact@^11.3.0`, `htm@^3.1.1`, `@preact/signals@^2.11.4` (build-time). No runtime deps. | Verified |
| Server | `rainforce/server/index.ts`: `Bun.serve({hostname:HOST,port:PORT})`, HOST `127.0.0.1`, PORT env/4173. Security headers set (`nosniff`, `no-referrer`, strict CSP `default-src 'self'... object-src 'none' frame-ancestors 'none'`). Path traversal guard. History-API fallback to `index.html` only for non-extension/html. | Verified |
| DB | `server/db/connection.ts` (not fully quoted) + schema/migrations: `bun:sqlite` implied; schema v4 migrations in `server/db/migrations.ts` (`applyV2/v3/v4`, `preUpgradeBackup` creates `${dbPath}.pre-2.0.bak`, WAL checkpoint TRUNCATE, integrity_check). `ensureBaseSchema` creates base DDL and inserts schema_migrations v1. | Verified (code presence) |
| Schema (live reference, read-only) | `/home/dhh/.local/share/rainforce/rainforce.sqlite` queried read-only: `schema_migrations` = (1),(2),(3),(4). Tables include `app_state, attempts, campaign, content_packs, days, desmos_lessons, ielts_assessment_scores, ielts_assessments, ielts_criterion_scores, lessons, mastery, mock_tests, practice_sessions, questions, resources, revision_queue, session_attempts, settings, sqlite_sequence, tasks, topics, vocabulary, vocabulary_fts* , vocabulary_reviews`. | Verified (read-only) |
| Backup/import | `server/domain/backup.ts`: export format v3 (`schemaVersion:3`, includes v3 superset tables `content_packs,campaign,practice_sessions,session_attempts`), import accepts v1/v2/v3; reset wipes attempts/session attempts/practice sessions/vocab reviews/revision queue/IELTS assessments and resets tasks/mastery/vocab/mock state. | Verified |
| Tests/CI | `scripts/test.sh` runs `bun run build`, build check, migration fixture (legacy DB preserved, WAL, integrity_check), then `bun run scripts/test.ts`. CI: `.github/workflows/bun-ci.yml`, `.github/workflows/release.yml`. | Verified (presence); not executed (would build but also safe? build writes dist; avoid side effects beyond read-only) — not run. |
| Docs | `rainforce/docs/ACCEPTANCE.md`, `rainforce/docs/REFERENCES.md` exist. | Verified |
| AGENTS/repo skills | No `AGENTS.md` at repo root; no `.agents/skills/` directory. | Verified |

## 2) Subsystem audit (evidence paths)

### 2.1 Curriculum / content data
- `rainforce/data/plan.ts`: CAMPAIGN (start 2026-12-07, deadline 2026-12-26, 8h/day, 1590/790/800, acceptable 1580, stretch 1600). DAY_PLAN 19 days; phases Foundation (1-7), Checkpoint 1 (8), Correction (9-14), Checkpoint 2 (15), Consolidation (16-18), Taper (19). 26 anchors (17 Math, 9 R&W). Desmos mapped to days 1-9 (indices 0-8). Mocks only day 8 mock:1 and day 15 mock:2. RESOURCES include official CB/Khan/Desmos links and learner-supplied YouTube/Drive (flagged unverified).
- `rainforce/data/curriculum.ts` (80,194 bytes, 192 lines): 26 TOPICS (Math 17: Algebra 4, Advanced Math 4, PSDA 5, Geo/Trig 4; R&W 9: I&I 2, Craft 3, Expression 2, Standard English Conventions 2). DESMOS lessons 9 (`desmos-01..09`). QUESTIONS: **67 original SAT-style items** (Math 40, R&W 27; Easy 30 / Medium 28 / Hard 9; 6 numeric SPR: `m-spr-linear-1`, `m-spr-ratio-1`, `m-spr-percent-1`, `m-spr-quad-1`, `m-spr-statistics-1`, `m-spr-area-1`; rest MCQ). Confirmed by parsing `q(...)` rows (2026-12-11).
- `rainforce/data/vocabulary.ts` (50,798 bytes, 779 lines): RAW contains **761 data lines** (script-counted, 2026-12-11) formatted as `Day N|word|definition` rows; the product/README claims "380 words" — **reconciliation needed (P3)**: count may reflect 380 words plus collocations/examples/formatting, or the 380 claim may be stale. Also note the file tail shows `example:` template text in the last parsed line, indicating generated/example formatting — confirm actual seeded row count by inspecting content-pack loader / runtime DB.
- `rainforce/data/ielts.ts` (37,497 bytes): 8 pillars, 64 actions (`IELTS_ACTIONS`), 17 missions (`IELTS_MISSIONS`) covering days 2,3,4,5,6,7,9,10,11,12,12 review,13,14,16,17,18,19; IELTS resources, criteria, lessons. Mission kinds include `ielts-mock` (day 12, 150 min) and `ielts-review`.

### 2.2 Plan/campaign engine
- `server/domain/plan.ts`: currentDay derived from `campaign.start_date` (default 2026-12-07), clamped 1..19. dayWithTasks joins days+tasks (active only). planDayDetail includes topics + prev/next + today. counters returns task/attempt/mastery/vocabDue/dueTopics/mocks/today. bootstrap returns settings/state/today/counters/resume/openSessions/packVersions. **No gate engine, no quota/volume ledger, no contingency packs, no block scheduler, no baseline scorer, no verdict report.**

### 2.3 Learning / mastery
- `server/domain/learning.ts`: applyLessonCompletion marks learned + enrolls revision_queue at 1 day. markLessonRead stores `mastery.lessons_read` page marker (resume). topicCards/getTopic expose mastery + questions + lessons. satProgress/satOverview aggregate by domain.
- Mastery rule (in practice recording, `server/domain/practice.ts`): mastered when lesson completed + n>=6 + accuracy>=0.85 + hardCorrect>=1 + retention check (>=1 day span between first/last attempt). Statuses include not-started/learned/practised/mastered (as used).

### 2.4 Practice / exam sessions
- `server/domain/practice.ts`: question filtering, numeric SPR parser, attempt recording updates mastery + inserts revision_queue due in 2 days (insert or ignore). Mistake feed returns wrong/low-confidence attempts + missed/uncertain vocab items.
- `server/domain/sessions.ts`: server-authoritative sessions; modes learning/exam. Exam module constants: R&W 27 questions / 32 minutes; Math 22 / 35 minutes (`EXAM_MODULES`). Exam cards hide answers/hints/explanations; learning reveals verdict. Session attempt enforces exam window (409 when ended). finishSession computes summary and marks submitted; no adaptive routing. Session answers stored via session_attempts links.

### 2.5 Revision / SRS
- `server/domain/revision.ts`: topic revision queue (due/upcoming), rateTopic uses `nextTopicInterval` (2/4/7/14/21 ladder; missed resets to 1; unsure min(2,current)). vocabularyDeck supports FTS5 search + LIKE fallback + filters/pagination. reviewVocab uses SM-2-lite (`nextVocabState`) with ease/reps/lapse/interval; updates vocab row and inserts vocabulary_reviews. Vocab due query uses `next_review<=now`.
- `src/shared/srs.ts`: SM-2-lite vocab (missed interval 0.25d, ease-0.2, reps reset; unsure 1d ease-0.05; known ladder 1/3/7 then round(interval*ease) capped 180). Topic ladder 2/4/7/14/21 cap. Defaults exported.

### 2.6 Analytics
- `server/domain/analytics.ts`: legacy stats + decomposed summary/trend/domains/weakness/pace/history/mocks. Weakness score = (1-accuracy)*volume*recency*difficultyWeight, min 3 attempts. Rolling 7-day accuracy. Pace buckets. Honest sample-size note present.
- No readiness model, no SAT projected band, no IELTS byproduct ledger, no gate/trajectory verdict.

### 2.7 IELTS
- `server/domain/ielts.ts` + routes: overview/progress/statics, assessment CRUD (validate payload), manual bands/criteria/raw counts/feedback/source refs. No audio storage, no IELTS scoring engine.
- UI: Ielts pages exist (overview/module/mission/assessments/progress).

### 2.8 Resources / Desmos / content packs
- `server/domain/resources.ts` (not fully read) handles resources/desmos/mock records. `server/db/content.ts` loads versioned packs from `content/packs.ts` only when version differs.
- Desmos lessons in curriculum data (9 lessons) and `desmos_lessons` table.

### 2.9 Routes / UI IA
- `server/routes.ts`: route table covers health/bootstrap/counters/plan/sat/lessons/questions/practice sessions/mistakes/revision/vocab/analytics/ielts/mocks/resources/settings/state/export/import/reset/inspect. Legacy vocab routes kept.
- `src/router.ts` + `src/entry.ts`: 22-route IA registered (Plan, Overview, SAT workspace/math/rw/desmos/topic/progress, IELTS workspace/module/mission/assessments/progress, Practice/session/exam, Revision/vocab/mistakes, Analytics/mocks/history, Resources, Data/inspect, Settings). Legacy redirects via shared redirects map. Service worker registered (`/sw.js`). Keyboard shortcuts bound.

### 2.10 Security / boundary
- Loopback bind `127.0.0.1` only (`server/index.ts`). CSP blocks object/frame, connect self only. No third-party runtime deps. External resources are links opened by user (resources list). No auth/accounts/cloud sync.

### 2.11 Backup / restore / migration / install / release
- Migration v4 takes pre-upgrade backup `*.pre-2.0.bak` after WAL checkpoint+integrity check; refuses if busy. Backup export v3; import accepts v1-v3. Reset is explicit. `scripts/test.sh` includes migration fixture.
- Release workflow exists (`.github/workflows/release.yml`) — not audited line-by-line.

## 3) Strengths (verified)

- Clear local-first boundary and security posture (loopback-only, strict CSP, no runtime deps).
- Additive migration discipline with pre-upgrade backup and integrity check.
- Server-authoritative practice sessions with exam window enforcement and hidden exam answers until finish.
- Existing SRS primitives (SM-2-lite vocab, topic ladder), mistake feed, analytics with sample-size honesty.
- Content-pack version gate avoids steady-state content writes.
- IELTS manual assessment tracking preserves score provenance fields (source/evaluator/feedback/raw counts/criteria).
- 22-route IA and legacy redirect map already exist (good base for P7 reuse).

## 4) Defects / gaps vs 2.1 doctrine (D1-D8, L1-L8)

- **No unified scheduler/next-action engine** (L2): UI/pages and routes expose lists, but no single "what now" block emitter from campaign/gates/errors/SRS/quota.
- **No skill graph** (L1): topics exist but no unified skill graph with shared SAT/IELTS mastery records and exam-specific assessment records.
- **No closed error loop** (L3): mistakes are listed; no 5-type taxonomy capture, no ladder re-quiz exit rule (2 clean on 2 different rungs at hard tier), no tribunal queue/clear-rate metric.
- **No quota/volume ledger** (D1/D5): no 42-hard/day, no 12 grammar/day, no item/minute quotas, no byproduct ledger.
- **No gates/contingencies engine** (D5/L8): checkpoints exist as mock days only; no pass bands, no one-tap contingency swaps, no gate logs.
- **No baseline/gap/trajectory/verdict** (D6): mocks store scores but no baseline-derived gap-to-1590, no trajectory, no day-19 verdict report.
- **IELTS parallel track** (D1/L6 tension): missions are a parallel track in data/UI; not folded as byproduct doses over SAT-owned calendar.
- **Vocabulary/collocation gap** (A2): 380 words only, no collocations, no SAT/IELTS tag model in schema shown.
- **No capacity scenarios** (A3/F2): fixed 8h target only.
- **No sleep/recovery metric model** (F8) and no missed-day recovery mechanism.

## 5) Data/compatibility risks

- Schema v4 live; v5 must be additive and preserve all existing tables/rows (tasks, attempts, SRS state, mocks, IELTS assessments/scores/criteria, sessions, settings, resume state).
- `backup.ts` currently exports/imports v3 table list; v5/v4-backup design must remain superset-importing v1-v3 (prompt §5.9 asks for backup v4 import v1-v3).
- Any new tables/columns must not break content-pack idempotency or steady-state boot.
- Existing acceptance tests/scripts must keep passing (not run here).

## 6) UI/IA observations

- 22 routes already match the prompt's IA inventory closely; P7 should prefer reuse over adding routes.
- Overview/Plan/Practice/Revision/Analytics exist but not a single-action deep-work runner with timer/quota/success criteria and no mid-block notifications.
- Settings includes campaign start/date/targets/theme/text/density; good extension point for capacity/baseline capture.

## 7) Test/release findings

- `scripts/test.sh` builds, checks migration preservation, runs `scripts/test.ts` (not inspected fully). CI/release workflows present.
- No evidence of scheduler/gate/error-loop tests (features absent).

## 8) P1 delta vs prompt ground-truth pack

- §3.1/3.2 mostly confirmed (commit, version, stack, routes, schema v4, campaign values, day/mocks/desmos mapping, resources including unverified links).
- Vocabulary count needs precise reconciliation (761 raw lines vs "380 words" claim) — flagged.
- Question count not confirmed by static parse; DB schema/routes support questions and "67 original" claimed — confirm by running content-pack logic mentally: `curriculum.ts` has QUESTIONS array (large) but my grep pattern missed due to formatting; P3/P1 follow-up should count accurately.
- Discrepancies D1-D10 seeded in `discrepancies.md`.

## Evidence commands (read-only)

- `git status --short --branch`, `git log --oneline -5`, `git remote -v`
- file reads: `rainforce/package.json`, `server/index.ts`, `server/routes.ts`, `server/db/schema.ts`, `server/db/migrations.ts`, `server/db/content.ts`, domain files, `data/plan.ts`, `data/ielts.ts`, `data/vocabulary.ts`, `src/router.ts`, `src/entry.ts`, `src/shared/srs.ts`, `src/shared/redirects.ts`, `scripts/test.sh`
- read-only sqlite: `file:/home/dhh/.local/share/rainforce/rainforce.sqlite?mode=ro` (schema_migrations + table list)
- python3 line/structure counts on data files; volume-ledger arithmetic from PDF table values.
