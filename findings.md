# Rainforce 2.1 — Stage A Research and Audit Findings

Date: 2026-12-09. Author: autonomous upgrade agent (Stage A of the 2.1 pipeline).
Everything below was verified directly against the repository and, where external facts
are cited, against the listed public sources on the listed date. Nothing in this file is
aspirational: each statement is either (a) read from the code, (b) executed, or (c) cited.

---

## 1. Method and inputs actually available

- The master prompt for this upgrade references a PDF/plan draft as "reference only".
  **No PDF or draft file was attached to this task.** Stage A therefore audits the
  repository itself plus the numbers stated in the task prompt (SAT 1590 / R&W 790 /
  Math 800 / acceptable 1580; IELTS Academic 8.5; 19-day arc). This limitation is also
  recorded in `discrepancies.md` (#1) and drives the "design independently, do not
  copy" constraint for Stage B.
- Repository: `si-priam/reinforce`, default branch `main` at `bb28034`
  ("Merge pull request #4 from si-priam/feat/rainforce-2.0"). Working branch
  `feat/rainforce-2.1-dual-outcome-system` exists at the same commit (no 2.1 work on it yet).
- Latest release: `v2.0.0` "Rainforce 2.0.0" (published 2026-12-09). Prior: v1.2.2, v1.2.1,
  v1.2.0, v1.1.0. No `v2.1.0` tag exists.
- Environment check performed: the full v2.0.0 acceptance suite (`rainforce/scripts/test.sh`)
  was executed locally with Bun 1.3.14 and **passes** end-to-end before any 2.1 change.
  This is the verified regression baseline for Stage F.

## 2. Verified current-system facts (v2.0.0)

Architecture (read from source):

- Bun-only runtime: `Bun.serve` HTTP server, `bun:sqlite` driver, TypeScript sources,
  Preact + htm + signals bundled at build time, no third-party runtime dependencies
  (`rainforce/package.json`: preact/htm/signals are devDependencies, bundled by
  `scripts/build.ts`).
- Server composition root `server/index.ts`: open DB → base schema → migrations
  (v2, v3, v4) → content packs (version-gated) → route normalization → serve.
  Binds 127.0.0.1 only; strict CSP/nosniff/no-referrer headers; path-traversal guard.
- SQLite schema at version 4 (`schema_migrations`). v2 added IELTS assessment tables,
  v3 added resource-reference columns, v4 added content packs, the `campaign` table,
  server-side practice/exam sessions, SRS v2 columns, FTS5 vocabulary search (LIKE
  fallback), plus a one-time pre-upgrade backup `rainforce.sqlite.pre-2.0.bak`
  (WAL checkpoint + integrity check before v4 applies).
- Content-pack system: `sat-core` (version 2) and `ielts-academic` (version 2). Steady-state
  boots perform zero content writes; packs re-seed only on version change.
- Backup format v3 (JSON, superset); import accepts v1/v2/v3. v1 imports preserve newer
  IELTS records (verified behavior, and asserted in tests).
- Client: 22-route SPA with legacy 1.2.x redirect map, command palette (Ctrl+K),
  light/dark themes, service worker shell cache `rainforce-shell-v6`.

SAT side (from code and acceptance tests):

- 26 topics, 67 original questions (6 numeric-response Math items), 380-word vocabulary
  deck (20 per day across 19 days), nine-lesson Desmos mini-course.
- Fixed 19-day calendar seeded from `data/plan.ts` `DAY_PLAN`; Day 8 and Day 15 are
  protected official Bluebook full-length checkpoints (no IELTS tasks those days);
  Day 12 carries the external IELTS full mock; Day 19 is a light taper.
- Server-side sessions: learning mode and exam mode with server-authoritative timing
  (R&W 27 questions/32 minutes; Math 22 questions/35 minutes, matching official module
  size and timing). Exam cards never leak hints/explanations before submit.
- Targets are user-editable settings (`PATCH /api/settings`), defaults from
  `CAMPAIGN`: total 1590, R&W 790, Math 800, acceptable 1580, stretch 1600.
  So the primary-outcome numbers in the task prompt are already the app defaults;
  2.1 must keep them user-editable, not hardcode new ones.

IELTS side (from code, `data/ielts.ts`, and tests):

- Eight pillars; 64 unique mapped action references (each tagged reuse/extend/new/adapt
  with an `integrationTarget` note); 12 compact module lessons; fixed daily missions
  (Day 2–15); curated resource catalogue including Bangladesh-context providers.
- IELTS assessment CRUD (`/api/ielts/assessments`): manual band entry (0–9, half-band
  steps), raw Listening/Reading correct counts, optional per-criterion bands for
  Writing Task 1/2 and Speaking (`IELTS_CRITERIA` keys: task-achievement,
  task-response, coherence-cohesion, lexical-resource, grammatical-range-accuracy,
  fluency-coherence, pronunciation — exactly the official criterion names),
  planned/completed/reviewed states, resource references. Essay/audio/transcript
  payloads are rejected.
- Full mocks require five bands: Listening, Academic Reading, Writing, Speaking, overall.
- Honest-boundary statement served with the workspace ("never auto-scores essays or
  speech; contains no Cambridge/IDP test content"). SAT and IELTS score scales are
  never combined.

Data-safety behaviors verified in the passing suite: restart persistence; v3→v4
migration preserves SAT completion and retires (not deletes) old drill rows;
pre-upgrade backup written and integrity-checked; explicit reset (typed confirmation)
clears progress and IELTS history while preserving curriculum; imports of v1/v2/v3
backups; legacy deep links resolve to the SPA shell.

Release/CI mechanism (read from `.github/workflows/`):

- `bun-ci.yml`: build + full test suite on every PR touching `rainforce/**`, `scripts/**`.
- `release.yml`: on push to `main` (paths `rainforce/**` etc.), builds, runs the full
  suite, then publishes a GitHub Release `v{package.json version}` with
  `Rainforce.tar.xz` + SHA-256, `--generate-notes`, idempotent (skips if the tag exists).
  Consequence for Stage G: merge of the 2.1 PR with `version: 2.1.0` triggers the
  release automatically; the stage must verify, not hand-craft, the release.

## 3. Verified official exam facts used by the 2.1 design

### SAT (sources already verified for this repo, re-checked here)

From `rainforce/docs/REFERENCES.md` (checked 2026-12-06) — College Board official:

- Digital SAT: Reading & Writing 64 minutes / 54 questions (two 32-minute modules);
  Math 70 minutes / 44 questions (two 35-minute modules); 134 minutes total plus a
  10-minute break; two-stage multistage adaptive (module-level routing, not per-question).
- Scores: 200–800 per section, 400–1600 total. Full-length official practice happens in
  Bluebook; the app only records section scores from the official report.
- Public 2026–27 weekend calendar lists December 5, 2026 and March 6, 2027; the
  learner-reported December 26 appointment is retained as user-entered, explicitly
  labeled not independently verified.

### IELTS Academic (verified 2026-12-09 against ielts.org official pages)

- Total test time 2 h 45 min; four sections (ielts.org, "IELTS Academic test format").
- Listening: approximately 30 minutes, 4 parts, 40 questions, heard once; Parts 1–2
  everyday/social, Parts 3–4 educational/training; 1 mark per correct answer; reported
  in whole or half bands (ielts.org Listening format page).
- Academic Reading: 60 minutes, 40 questions, three long sections.
- Academic Writing: 60 minutes, two tasks; Task 2 carries more weight in marking.
- Speaking: 11–14 minutes, three parts.
- Overall band = average of the four component bands, rounded to the nearest whole or
  half band; an average ending in .25 rounds up to the next half band, .75 up to the
  next whole band (ielts.org "IELTS scoring in detail", fetched 2026-12-09).
- Writing assessed on four equally weighted criteria: Task achievement (Task 1) / Task
  response (Task 2), Coherence and cohesion, Lexical resource, Grammatical range and
  accuracy. Speaking assessed on four equally weighted criteria: Fluency and coherence,
  Lexical resource, Grammatical range and accuracy, Pronunciation (same official page).
  These match the app's stored `IELTS_CRITERIA` keys exactly, so a band-descriptor
  reference layer can key on the existing schema without any renaming.

## 4. Gap analysis: what "Ultimate Dual-Outcome" requires vs. what exists

1. **No IELTS target in the goal system.** `settings` stores SAT targets only. The
   secondary outcome (IELTS 8.5) is not representable; the Overview shows SAT targets
   alone. 2.1 adds a user-editable IELTS target band (and an IELTS exam date), never a
   hardcoded guarantee.
2. **No baseline storage at all.** Mission text references a "December 6 baseline", but
   no table stores it. The 2.1 mandate (baseline = user input, never fabricated) needs
   a dedicated, empty-by-default baseline record for SAT and IELTS with user-entered
   values and a source note.
3. **The crosswalk exists as prose, not as data.** `IELTS_ACTIONS` encodes one-stone-
   two-birds knowledge (decision "reuse", `integrationTarget` text pointing at SAT
   topics), but nothing can compute or display "shared skill trained once → evidence on
   both exams". 2.1 formalizes a shared-skills crosswalk (SAT topic IDs ↔ IELTS action
   IDs) and derives transfer-evidence from real records (attempts/mastery on the SAT
   side, mission-task completion on the IELTS side), with no causal claims.
4. **Band criteria have no in-app reference material.** Criterion keys are stored, but a
   learner cannot see what "lexical resource at band 7 vs 8" means, nor how the overall
   band is rounded. 2.1 adds paraphrased, source-attributed band guidance and the
   official overall-rounding rule (as a suggestion next to full-mock entry, never as an
   auto-score).
5. **Program-day calendar is only half implemented.** `campaign.start_date` is
   user-editable, and `currentDay` derives from it — but `days.date` rows are seeded
   from the hardcoded `Date.UTC(2026, 11, 6 + day)` and are never re-derived when the
   start date changes, so the displayed calendar can contradict the campaign. 2.1
   derives day dates from the user-set campaign start (a data-preserving UPDATE of the
   `date` column; task/progress rows untouched).
6. **No dual-outcome landing view.** Nothing answers "am I on track for both exams
   from my real recorded evidence?" 2.1 adds `/dual` (targets vs latest real results,
   gaps, days remaining from user-entered deadlines, shared-skill coverage, explicit
   no-guarantee language).

## 5. Constraints honored by the 2.1 plan (from the task mandate)

- PDF/draft: reference only, not attached — design is independent (this file, Stage B).
- No hardcoded quotas or dates for user-decided quantities: targets, exam dates,
  baselines, and the campaign start are user inputs; the 19-day arc stays a program-day
  sequence (Day 1..19) derived from the user-set start.
- Never promise a score: all outcome UI shows "target" and measured progress, with
  visible honest-boundary text; no projection/prediction feature is added.
- Data safety: additive schema v5 with pre-upgrade backup; no learner-record deletion;
  legacy imports keep working (v1/v2/v3, and new v4); explicit reset semantics extended
  conservatively (baselines are factual diagnostic records and are preserved by reset).
- Unrun tests are never claimed to pass: Stage F runs the full suite locally, and CI
  re-runs it on the PR before merge.
- No placeholders, no fake progress, no invented counts: every number shown by the new
  views is computed from real rows or is explicitly null.

## 6. Sources consulted (2026-12-09)

- Repository sources: `rainforce/server/**`, `rainforce/data/**`, `rainforce/src/**`,
  `rainforce/scripts/**`, `rainforce/docs/**`, `.github/workflows/**` at `bb28034`.
- ielts.org — IELTS Academic test format and sections; Listening test format; Writing
  test format; "IELTS scoring in detail" (band averaging and .25/.75 rounding rule;
  Writing and Speaking criteria).
- College Board satsuite pages as re-verified in `rainforce/docs/REFERENCES.md`
  (structure, content domains, calculator policy, dates page).
- Local execution: `bash scripts/test.sh` under Bun 1.3.14 (v2.0.0 suite: PASS).
