# Task plan — Rainforce 2.1 (Stage B→G execution)

Branch: `feat/rainforce-2.1-dual-outcome-system` (continues the prior Stage
A/B commit). All work is additive to the verified-passing v2.0.0 baseline.

## Phase map

| Phase | Deliverable | Files touched |
|---|---|---|
| B | Final design docs (this set) | `.planning/rainforce-2.1/*` |
| C1 | Schema v5 + backup v4 + settings/baseline API | `server/db/migrations.ts`, `server/domain/backup.ts`, `server/domain/dual.ts` (new), `server/routes.ts` |
| C2 | Static program data: day-block template, gates, contingencies, shared-skills, band notes, collocations | `data/day-template.ts` (new), `data/shared-skills.ts` (new), `data/ielts.ts`, `data/collocations.ts` (new) |
| C3 | Engine: volume ledger, error entries + tribunal, verdict, day-date derivation | `server/domain/program.ts` (new), `server/domain/errors.ts` (new), `server/domain/plan.ts` |
| C4 | Client: /dual page, battle blocks on day detail, error tribunal UI, gate chips, settings + baseline editor, shell v7 | `src/pages/dual/Dual.ts` (new), `src/pages/plan/Plan.ts`, `src/pages/revision/Revision.ts`, `src/pages/analytics/Analytics.ts`, `src/pages/data/Data.ts`, `src/entry.ts`, `src/layout/AppShell.ts`, `src/shared/bands.ts` (new) |
| C5 | Tests: extend acceptance suite with 2.1 gates; version bump 2.1.0; docs | `scripts/test.ts`, `package.json`, READMEs, `docs/ACCEPTANCE.md`, `docs/REFERENCES.md`, `docs/redesign/RELEASE-2.1.0.md` |
| E | Independent review pass over the full diff | — |
| F | Full local suite + build + migration tests (recorded) | `scripts/test.sh` |
| G | PR → CI green → merge → release v2.1.0 (automated) → verify | GitHub |

## Feature checklist (Definition of Done for code)

1. **D1 Baselines**: `outcome_baselines` table; `GET/PUT /api/dual/baseline`;
   validation (SAT 200–800 / 400–1600, total = rw+math, IELTS 0–9 half bands,
   source required when any value set; empty payload clears). Reset
   preserves. Backup v4 carries it; v1/v2/v3 imports preserve it.
2. **D2 Settings**: `ieltsTargetBand` (0–9 half bands, default 8.5) +
   `ieltsDeadline` (YYYY-MM-DD or empty) via `PATCH /api/settings`, with
   validation (9.5, 7.25, bad dates → 400).
3. **D3 Overview**: `GET /api/dual/overview` computed ONLY from real rows
   (settings, mock_tests, ielts scores, baselines, campaign); targets vs
   latest/best; numeric gaps null-safe; days remaining from user dates;
   shared-coverage counts; honest note ("never promises a score").
4. **D4 Shared skills**: `GET /api/dual/shared-skills` — 8 skills; SAT side
   per-topic attempts/accuracy/mastery + totals; IELTS side mission
   completion; coverage enum; integrity asserted (every mapped topic and
   action exists); reacts to real activity only.
5. **D5 Band notes + rounding**: `IELTS_BAND_NOTES`; shared
   `computeSuggestedOverall` implementing the official average+rounding
   rule (.25→half up, .75→whole up), unit-tested with official examples;
   display-only suggestion in the full-mock flow.
6. **D6 Day-block template**: `GET /api/plan/day/:n` returns `blocks` from
   `DAY_BLOCKS` (standard template + special days 1/8/12/15/18/19), each
   with code/title/minutes/itemQuota/notes; planned totals computed in code
   (asserted in tests, e.g. standard day = 475 scheduled minutes).
7. **D7 Volume ledger**: `practice_logs` CRUD (`GET/POST/DELETE
   /api/dual/practice-log`); `GET /api/dual/volume` — per-day planned vs
   delivered (from blocks + logs), cumulative program totals; all rows are
   user-logged self-reports (UI states it).
8. **D8 Error system v2**: `error_entries` + `GET/POST /api/errors`,
   `POST /api/errors/:id/requiz`, auto-capture hook on wrong attempts
   (category default null until classified); five-category taxonomy;
   one-line lesson; exit rule = two consecutive correct re-quizzes
   (clean_streak ≥ 2) → cleared; resolved rows retained; tribunal queue =
   open errors ordered by (confidence-wrong first, due date);
   `GET /api/errors/tribunal` with due re-quizzes and stats.
9. **D9 Gates + contingencies**: `GET /api/dual/gates` evaluates checkpoint
   gates against real mock/band records (null-safe); contingency catalog
   C1–C6 with signals; `POST /api/dual/contingency {code}` records
   activation into campaign settings (one active per signal class); gates
   view on /dual + chips on mocks page.
10. **D10 Verdict**: `GET /api/dual/verdict` — trajectory, volume
    delivered vs planned, error-clear rate, IELTS band picture + suggested
    overall, top-3 residual weak spots (n-attached), cycle decision; all
    real-or-null.
11. **D11 Day-date derivation**: `deriveDayDates` from campaign start in
    v5 + on start-date change + campaign-aware seeding helper; day 1 date =
    start, day 19 = start+18; task rows untouched.
12. **D12 UI**: `/dual` route + Outcomes nav group; battle blocks on the
    day page with per-block logging affordance; tribunal UI in Mistakes;
    gate chips in mocks; settings fields; baseline editor; palette + SW
    bump v7; responsive behavior preserved.
13. **D13 Collocations**: 95 collocations in `data/collocations.ts` (5/day
    × 19 days), served as statics and added to the day vocabulary view as a
    separate "Collocations" strip; SRS reuses the vocabulary engine via a
    `kind` column (additive, default 'word'; historic rows untouched).
14. **D15 Tests**: all gates above asserted in `scripts/test.ts`; existing
    2.0 assertions unchanged (except: plan day payload gains `blocks`,
    settings gains columns — additive contract extensions asserted).
15. **D16 Release**: version 2.1.0; docs updated; CI green; merge; release
    workflow publishes v2.1.0 (archive + sha256); verify assets.

## Non-goals (unchanged)

No new authored exam questions, no adaptive routing, no audio/essay
storage, no auto-scoring, no calendar-date promises, no new runtime
dependencies, no removal of existing records or features.

## Status log

- 2026-12-09: Stage A audit complete; v2.0.0 suite PASS (Bun 1.3.14,
  recorded). PDF read; research verified; Stage B docs finalized; moving to
  implementation.
