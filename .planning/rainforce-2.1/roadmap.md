# Implementation Roadmap — Rainforce 2.1 (P8)

Date: 2026-12-11. Principle: thin vertical slices, additive, reversible. Each task has acceptance + rollback note.

## Stage A — Planning package (this engagement, plan-only)
Complete P0-P10 artifacts in `.planning/rainforce-2.1/`.

## Stage B — Implementation (authorized by captain inbox 001)

### B1 — Schema + backup/import v5 (foundation)
- Add v5 migration (additive columns/tables) and backup format v4 (superset v1-v4 import).
- Acceptance: existing v4 DB opens; v5 creates tables/columns; export/import round-trip preserves existing + v5 rows; reset wipes v5 user records.
- Rollback: keep DB backup; code rollback leaves additive tables harmless.

### B2 — Domain core: scheduler + block runs
- Add `scheduler.ts` pure decision function (inputs -> NextAction) + `block_runs` logging.
- Wire `/api/plan/next` and `/api/plan/blocks/*`.
- Acceptance: deterministic next action for day 1/8/15/18/19 and normal day; contingency/gate-required states win.

### B3 — Error loop + tribunal
- Add `error_events`/`tribunal_items` model, capture on wrong/guess/timeout, tribunal queue endpoint, re-quiz scheduling.
- Acceptance: wrong answer creates error event; tribunal item closes only after 2 clean hard/equivalent solves.

### B4 — Gates/contingencies + baseline
- Add baseline capture, `gate_runs`, contingency packs C1-C7, missed-day C6.
- Acceptance: day 8/15 score entry computes band and proposed contingency; C7 used for day-18 below 1560 (D2 fixed).

### B5 — Volume/ledger + IELTS byproduct projection
- Add daily log/quota counters, external practice logs (CB QB), IELTS byproduct minutes/credits.
- Acceptance: analytics shows decomposed ledger; no blended total.

### B6 — UI focus surfaces
- Overview Next Action card, Plan block list, Review tribunal, Mocks gate runner, Settings baseline/capacity.
- Reuse existing routes/components; no nav sprawl.

### B7 — Content packs (additive)
- Add collocation terms (95) as additive vocab pack kind=collocation; skill graph seed pack; IELTS dose-pack mapping metadata.
- Acceptance: existing 380 words remain; new terms appear with kind/tag; pack loader idempotent.

### B8 — Tests + release prep
- Update `scripts/test.ts` for v5 migration/import/export/reset/scheduler/gates/error loop.
- Run `rainforce/scripts/test.sh` quietly before push; fix failures.
- Push branch `fm/rainforce-21-plan`, open PR to origin, report full PR URL. No merge/release.

## Dependencies
B1 -> B2/B3/B4/B5 -> B6. B7 independent after B1. B8 last.

## Risk controls
- Feature flags/default-safe reads: UI falls back if v5 tables empty.
- No destructive data changes.
- External CB/IELTS remain links/logs.
