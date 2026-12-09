# Findings — Rainforce 2.1 Stage A (updated with the reference PDF and fresh research)

Date: 2026-12-09. This file supersedes the earlier Stage A draft: the
reference PDF ("The 19-Day Limit-Push Program", 25 pages) IS now attached
and was read in full, and official exam facts were re-verified against
current sources (see research.md).

## 1. Inputs

- Reference PDF: `Rainforce_19Day_LimitPush_Program.pdf` — a 19-day program
  proposal: SAT 1590 primary (R&W 790 / Math 800), IELTS 8.5 as byproduct;
  4 SAT mocks (days 1, 8, 15, 18) + 1 IELTS mock (day 12); ~2,077 items /
  ~146 h; a nine-block daily battle template (~475 min standard day, ~106
  items); error taxonomy (Concept/Trap/Careless/Pace/Knowledge-gap) with an
  exit rule (2 clean hard-tier re-quizzes on different rungs); checkpoint
  gates with 6 pre-written contingencies (C1–C6); a verdict report on day 19;
  and an 8-item app backlog (day-block engine, baseline scorer, volume
  ledger, error log v2, gates/contingencies, byproduct tracker, verdict
  report, target-gap bar).
- No second draft plan was attached. The repo's `plan/rainforce-next-generation`
  branch is the superseded 2.0 planning package (merged via PR #4); the
  existing `.planning/rainforce-2.1/` docs are a prior session's Stage A/B,
  written WITHOUT the PDF (its discrepancy #1). This Stage A re-derives the
  design with the PDF available.

## 2. What the PDF got right (verified against current official facts)

- Exam structure numbers (module sizes, timings) match College Board.
- Adaptive-module logic and "protect module 1 accuracy" are sound.
- Error-taxonomy + exit rule is the strongest idea in the PDF (matches
  hypercorrection and retrieval-practice evidence).
- "SAT owns the calendar; IELTS gets only what SAT cannot give" matches the
  one-stone-two-birds mandate and the ~10% IELTS-specific time split is
  reasonable for a strong learner (assumed baseline IELTS 7.5).
- Fixed frame + pre-written contingencies reduces decision fatigue — sound.
- Day 19 taper and sleep-as-metric match consolidation evidence.

## 3. What the PDF got wrong or outdated (corrections applied)

1. **"Every question weighs the same"** — FALSE for the digital SAT.
   Scoring is IRT-based: difficulty and answer patterns affect the section
   score even with identical counts correct (research.md §1). The module-2
   routing advice remains valid, but the app must not display per-question
   score arithmetic.
2. **"Four Bluebook mocks on days 1/8/15/18" with test numbering 1–2** —
   outdated: Bluebook full-length adaptive tests are now numbered 4–11
   (eight available). The engine records which Bluebook test was taken as
   free text; it never hardcodes availability or numbering.
3. **"Words per day 20 + 5 collocations = 475 terms"** — the 380-word bank is
   20/day × 19 days; adding 95 collocations as a separate 5/day deck is
   reasonable BUT the PDF's day-split (5 collocations/day × 19 = 95) works;
   we implement collocations as a second deck served by the same SRS engine
   (no duplicate machinery, distinct kind so history stays separable).
4. **"IELTS Listening 30 + 10 min transfer"** — the 10-minute paper transfer
   time is gone from official pages (computer-only delivery from mid-2026).
   Day-12 mock guidance uses computer-delivered conditions.
5. **"hard-tier accuracy ≥ 70–85%"** — kept as a calibration heuristic with
   scope-honest framing (Wilson et al. 85% rule derived from
   binary/perceptual tasks; Bjork is qualitative).
6. **Volume arithmetic** — the PDF's ~2,077 items assume 42 official
   hard-tier questions/day from the Student Question Bank plus internal
   items. The engine keeps quotas as *plan data* (targets), and the volume
   ledger records *actual* external sets logged by the learner; the verdict
   compares planned vs delivered. No fake progress: an empty ledger honestly
   shows 0 delivered.
7. **Dates** — the PDF hardcodes Dec 7–25, 2026 with the SAT on Dec 26. The
   engine keeps program-day identity (Day 1..19) derived from the
   user-set campaign start (fixes the `days.date` drift bug found in audit),
   and keeps exam dates as user-entered values, never verified facts.

## 4. Verified current-system facts (v2.0.0) — from the audit

- Stack: Bun + TypeScript; `Bun.serve` on 127.0.0.1; bun:sqlite; Preact +
  htm + signals bundled at build; zero runtime deps; strict CSP; path-traversal
  guard; service worker shell cache v6.
- Schema v4 (`schema_migrations`), content packs `sat-core`/`ielts-academic`
  v2, zero-write steady-state boot, pre-upgrade `.pre-2.0.bak`.
- 26 topics (17 Math, 9 R&W), 67 questions (6 SPR), 380 vocab words (20/day),
  9 Desmos lessons, fixed 19-day `DAY_PLAN`, protected checkpoints day 8/15
  (no IELTS tasks), day 12 IELTS full mock missions, day 19 taper.
- IELTS: 8 pillars, 64 actions, 17 missions, 12 lessons, manual-band
  assessment CRUD with official criterion keys, honest-boundary statements,
  essay/audio/transcript payloads rejected.
- Server sessions: learning + exam modes, server-authoritative timing,
  exam cards leak nothing before submit; EXAM_MODULES pinned to official
  27/32 and 22/35.
- Mistake library: wrong/low-confidence attempts + missed vocab, paged,
  re-quizable. Revision: topic ladder 2-4-7-14-21; vocab SM-2-lite + FTS.
- Analytics: summary/trend/domains/weakness/pace/history/mocks with n-attached
  honesty; bootstrap slim (<25KB asserted).
- Backup v3 export, v1/v2/v3 import; reset gated; data inspect; v1/v2/v3→v4
  migration fixtures tested; the full suite PASSES locally (Bun 1.3.14,
  2026-12-09, recorded in this session).
- 22-route SPA, command palette, light/dark themes, legacy 1.2.x redirects.

## 5. Gaps vs. the dual-outcome mandate (drives the 2.1 build)

1. No IELTS target band / IELTS exam date in settings; Overview shows SAT
   targets only.
2. No baseline storage (mission text references a "December 6 baseline" that
   no table can represent). Baselines must be user-entered, never fabricated.
3. The SAT↔IELTS crosswalk is prose (`IELTS_ACTIONS.decision`/
   `integrationTarget`), not computable data; nothing can show "shared skill
   trained once → evidence on both exams".
4. No day-block template: days carry task lists with estimates, not timed
   blocks with item quotas (PDF backlog #1).
5. No external-practice volume ledger (PDF backlog #3): the learner's
   official-question-bank work is invisible to the app.
6. Mistake library has no taxonomy, no one-line lesson, no exit rule, no
   tribunal queue (PDF backlog #4).
7. No checkpoint gates / contingency activation (PDF backlog #5).
8. No day-19 verdict report (PDF backlog #6).
9. No shared-skills coverage / byproduct tracker view (PDF backlog #6b).
10. `days.date` is seeded from hardcoded `Date.UTC(2026,11,6+day)` and never
    re-derived when the campaign start changes (latent month-rollover bug
    too) — the calendar can contradict the campaign.
11. IELTS band guidance: criterion keys stored but no paraphrased official
    band notes, no overall-rounding helper (display-only).

## 6. Data-safety constraints honored

- All schema changes additive (v5) with pre-upgrade `.pre-2.1.bak` (WAL
  checkpoint + integrity check, never overwriting an existing copy).
- No deletion of any learner record type; resolved errors keep history
  (status flips, rows stay).
- Backup format v4 = v3 + new tables; import still accepts v1/v2/v3;
  v1/v2/v3 imports preserve new-record classes (precedent: v1 imports
  preserving IELTS records, asserted in tests).
- Explicit reset preserves baselines (factual diagnostics, not progress).
- Loopback-only boundary, strict CSP, no cloud anything — unchanged.
