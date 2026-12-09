# Rainforce 2.1 — The Ultimate Dual-Outcome Learning System (Stage B design)

Status: approved for implementation. Grounded in `findings.md` (Stage A) and bounded by
`discrepancies.md`. Every design decision below is additive to the v2.0.0 system that
was verified passing on 2026-12-09.

## 0. Product statement

One local application trains both outcomes with a single English-skill spine:

- **Primary outcome — Digital SAT**: target 1590 (R&W 790 + Math 800), acceptable 1580
  (user-editable in Settings; these defaults already exist in v2.0.0).
- **Secondary outcome — IELTS Academic**: target overall band 8.5 (user-editable new
  setting; default 8.5 documented as a starting point, never a promise).

Principles: train shared skills once and measure them on both exams ("one stone, two
birds"); cover IELTS-only skills (Listening, Speaking, Writing Task 1/2) without
duplicating content; every number the app shows is either a real recorded fact or an
explicit null; no score is ever promised or predicted.

## 1. Feature D1 — Dual-outcome goal model (user input only)

Schema v5 (additive `applyV5` in `migrations.ts`):

```sql
ALTER TABLE settings ADD COLUMN ielts_target_band REAL NOT NULL DEFAULT 8.5
  CHECK (ielts_target_band >= 0 AND ielts_target_band <= 9
     AND ielts_target_band * 2 = CAST(ielts_target_band * 2 AS INTEGER));
ALTER TABLE settings ADD COLUMN ielts_deadline TEXT; -- nullable user date
CREATE TABLE IF NOT EXISTS outcome_baselines (
  id INTEGER PRIMARY KEY CHECK(id=1),
  sat_rw INTEGER CHECK(sat_rw IS NULL OR (sat_rw >= 200 AND sat_rw <= 800)),
  sat_math INTEGER CHECK(sat_math IS NULL OR (sat_math >= 200 AND sat_math <= 800)),
  sat_total INTEGER CHECK(sat_total IS NULL OR (sat_total >= 400 AND sat_total <= 1600)),
  ielts_listening REAL CHECK(ielts_listening IS NULL OR (ielts_listening >= 0 AND ielts_listening <= 9 AND ielts_listening * 2 = CAST(ielts_listening * 2 AS INTEGER))),
  ielts_reading REAL  (same half-band CHECK),
  ielts_writing REAL   (same half-band CHECK),
  ielts_speaking REAL  (same half-band CHECK),
  ielts_overall REAL   (same half-band CHECK),
  source TEXT, recorded_at TEXT, updated_at TEXT NOT NULL
);
```

- The migration only `INSERT OR IGNORE`s the empty row — **no fabricated baseline**.
- API: `GET /api/dual/baseline` (row or null-shaped), `PUT /api/dual/baseline`
  validating ranges, SAT total = R&W + Math when both sections given, half-band rule
  for IELTS values, and a required free-text `source` when any value is set (e.g.
  "Bluebook Practice Test 1, 2026-12-06"). Empty payload clears to null (explicit user
  intent, not a deletion of history — the record is a current-state field set).
- `PATCH /api/settings` accepts `ieltsTargetBand` (0–9 half bands) and `ieltsDeadline`
  (YYYY-MM-DD or empty → NULL).

## 2. Feature D2 — Dual-outcome overview (`GET /api/dual/overview`)

Computed only from real rows (`settings`, `mock_tests`, `ielts_assessment_scores`,
`outcome_baselines`, `days`): SAT target/best/latest mock and numeric gap (null until a
real mock exists); IELTS target band, latest/best overall band from full mocks and the
gap in half bands (null until a full mock exists); baseline as entered; days remaining
for SAT and IELTS from the user-entered dates (null-safe); shared-skill coverage counts;
and an explicit honest note: "Targets are your goals, not predictions. Rainforce records
evidence; it never promises a score." No projections, no velocity math, no promises.

## 3. Feature D3 — Shared-skills crosswalk + transfer evidence

New static content module `rainforce/data/shared-skills.ts` (served like IELTS statics —
no DB rows, no pack change, zero steady-state writes). Eight skills, each mapping to
**existing** SAT topic IDs and **existing** IELTS action IDs (integrity-asserted in
tests against the 26 topics and 64 actions):

| # | Skill id | SAT side | IELTS side (actions) |
|---|----------|----------|----------------------|
| 1 | main-idea-summary | central-ideas | reading-a1, task1-a2 |
| 2 | evidence-inference | inference-evidence, cross-text-connections | reading-a5, reading-a6 |
| 3 | context-vocabulary | words-in-context | reading-a5, reading-a7, vocabulary-a6 |
| 4 | structure-purpose | text-structure-purpose | reading-a1, task2-a4 |
| 5 | cohesion-transitions | transitions, rhetorical-synthesis | task1-a6, task2-a6 |
| 6 | grammar-boundaries | form-structure-sense, boundaries | grammar-a4, grammar-a5, grammar-a8 |
| 7 | quantitative-interpretation | statistics, percentages, scatterplots | task1-a1, task1-a3, task1-a5 |
| 8 | academic-vocabulary-use | words-in-context | vocabulary-a1, vocabulary-a2, vocabulary-a5, grammar-a7 |

`GET /api/dual/shared-skills` returns the crosswalk with per-skill evidence computed
from real records:

- SAT side: per mapped topic — attempt count, accuracy, mastery status (from
  `attempts` + `mastery`); skill-level totals.
- IELTS side: per mapped action — whether its fixed mission task is completed (computed
  via `IELTS_MISSIONS.actionIds → tasks.id`); completed/total counts.
- Coverage: `both` / `sat-only` / `ielts-only` / `none`.
- A fixed measurement note: "One stone, two birds: each skill is trained once in the
  shared curriculum and evidenced separately on both exams. This is measured coverage,
  not a causal claim."

## 4. Feature D4 — IELTS band guidance (paraphrased, attributed)

- `data/ielts.ts` gains `IELTS_BAND_NOTES`: one short original note per criterion key
  (the seven official criterion names already in `IELTS_CRITERIA`) plus the verified
  overall-band rule (average of four components, rounded to the nearest half band;
  .25 up to next half, .75 up to next whole — ielts.org, checked 2026-12-09).
  Paraphrase only; no copying of the published descriptor tables.
- New shared helper `src/shared/bands.ts` → `computeSuggestedOverall(l, r, w, s)`
  implementing the official rounding rule; unit-tested in the acceptance suite with
  official examples. Used **display-only** in the full-mock assessment form: when the
  four component bands are entered, the form shows "Official rounding rule suggests
  overall X.X — enter the band your assessor reported." The stored value remains the
  user's manual entry.
- UI: a "Scoring" section on the IELTS workspace and module pages.

## 5. Feature D5 — Program-day calendar completion

- `deriveDayDates(db)`: `days.date = campaign.start_date + (day_num − 1)` via UTC
  millisecond arithmetic (fixes the latent month-rollover bug in
  `Date.UTC(2026, 11, 6 + day)`).
- Called by `applyV5` (idempotent) and by `setCampaignStart` (whenever the user changes
  the start date). Content seeding for fresh installs receives a campaign-aware
  `dayDate` so seed dates always match the (default or user-set) campaign start.
- Tasks, completions, attempts, and all learner rows are untouched — the 19 days stay
  program days Day 1..19.

## 6. Feature D6 — Schema v5 + backup format v4

- Migration v5 is purely additive (§1 DDL + §5 date derivation). Before it runs, the
  existing `preUpgradeBackup` safety net writes `rainforce.sqlite.pre-2.1.bak`
  (WAL checkpoint + copy + integrity check; never overwrites an existing copy).
- Backup v4 = v3 tables + `outcome_baselines` + new settings columns; export payload
  `schemaVersion: 4`, `schema.version: 5`. Import accepts v1/v2/v3/v4: v1/v2/v3 imports
  **preserve** existing baselines (same data-safety precedent as v1 imports preserving
  IELTS records); v4 imports replace/restore them. `resetProgress` clears progress and
  IELTS history as in v2.0 and **preserves** `outcome_baselines` (factual diagnostic
  record, not progress) — documented in ACCEPTANCE.md.

## 7. Feature D7 — Client surface

- New route `/dual` ("Dual Outcome"): both targets vs real evidence, baseline card
  (with edit), days remaining, shared-skills matrix with evidence chips, honest note.
  Nav: new "Outcomes" group after Workspace. Route count 22 → 23.
- Overview page: compact dual-outcome panel (SAT target + latest mock + gap, IELTS
  target + latest overall + gap, shared coverage chip, link to /dual).
- Settings: IELTS target band + IELTS exam date fields; baseline editor (sat
  rw/math/total + four IELTS bands + source) with validation feedback.
- IELTS workspace: band-notes/scoring section; full-mock form suggestion (§4).
- Service worker shell cache bumped `rainforce-shell-v6` → `v7`.

## 8. Non-goals (explicitly out of scope)

No new SAT questions/topics, no IELTS audio engine, no adaptive routing, no predictions
or "pace to target" projections, no calendar-date promises, no change to the fixed
19-day mission order, no deletion of any existing record type, no new runtime
dependencies.

## 9. Versioning and docs

`package.json` → 2.1.0 (bootstrap serves the version from it); root + application
READMEs; `docs/ACCEPTANCE.md` new gates; `docs/REFERENCES.md` gains the ielts.org
sources verified 2026-12-09; `docs/redesign/RELEASE-2.1.0.md` release notes.
Content-pack versions stay at 2 (no DB content change — new content is static-served).

## 10. Stage F acceptance gates (summary; full list in `test-plan.md`)

All gates run in `rainforce/scripts/test.sh` locally and again in PR CI: existing v2.0
contract unchanged; baseline CRUD + validation; no auto-fabricated baseline; settings
validation for the new fields; dual overview computed only from real data; crosswalk
integrity (every referenced topic/action exists; all eight skills two-sided); transfer
evidence reacts to real attempts/mission completion; official-rounding unit tests; v4→v5
migration with `.pre-2.1.bak`, preserved rows, derived dates, idempotent restart; backup
v4 round-trip + v3 import preserving baselines; zero-write steady-state boot retained;
deep-route shell + reset semantics retained.
