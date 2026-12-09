# Decisions — Rainforce 2.1 (Stage B, revised with the reference PDF in hand)

Each decision lists what was kept / changed / dropped relative to (a) the
reference PDF, (b) the prior Stage B draft (written without the PDF), and
(c) the shipped 2.0 engine. Rationale cites findings.md and research.md.

## D1. Program identity: 19-day frame, program-day arithmetic — KEPT from PDF

The fixed 19-day frame, phases (Foundation / Correction / Consolidation /
Taper), 26 topic anchors, and protected day-8/day-15 checkpoints are kept
exactly as shipped (they are pinned by acceptance tests). PDF is right that
a fixed frame removes decision fatigue. CHANGED: all calendar dates derive
from the user-set campaign start (`start + day − 1`), fixing the `days.date`
drift bug; the PDF's hardcoded Dec 7–25 dates are NOT encoded.

## D2. Dual-outcome goal model — NEW (mandate)

Additive schema v5: `ielts_target_band` (default 8.5, validated 0–9 half
bands) + `ielts_deadline` (nullable) on settings; `outcome_baselines`
singleton table (SAT rw/math/total + four IELTS bands + source note),
empty by default, filled only by explicit user input, preserved by reset.
The PDF's assumed baselines (SAT 1380–1480, IELTS 7.5) are documented as
examples, never seeded.

## D3. Day-block engine (PDF backlog #1) — ADDED as plan metadata, not schema churn

The PDF's nine-block daily template is encoded as static plan data
(`data/day-template.ts`) served by `/api/plan/day/:n` as `blocks` (code,
title, minutes, itemQuota, focus). Blocks carry the PDF's quotas:
warm-up retrieval 30/10, math anchor 90/12, R&W anchor 90/12, hard-tier
drill 60/42 (external CBQB), grammar twelve 20/12, mixed timed set 40/18,
tribunal 30/10, vocab SRS 40 (20 new + 5 collocations), IELTS byproduct
30, evening revision 45. Special days (1, 8, 12, 15, 18, 19) get their own
block tables from the PDF with corrections:
- Day 1 becomes a *baseline* day (orientation + full mock + score entry +
  error seeding + light anchors + vocab + listening calibration). The 2.0
  calendar already treats day 1 as orientation-only; adding the day-1
  baseline mock is the PDF's best structural addition.
- Day 18 becomes a dress-rehearsal day (2.0 has no fourth mock; the PDF
  adds mock #4). We add mock slots 3 and 4 to `mock_tests` seeding (days
  12→no, 18→yes) — actually: keep 2 protected official checkpoints (8, 15)
  and add day-1 baseline + day-18 final dress as mock slots 0/3 in the
  ledger, all user-scored, never auto-scored.
- IELTS-specific time remains ~10% of scheduled minutes (PDF arithmetic
  ≈900 min) — matches the existing mission minute totals closely enough;
  mission minutes are kept as shipped (they already implement the byproduct
  doses: listening reps, speaking reps, task 1/2 reps, day-12 full mock).

## D4. Volume ledger for external practice (PDF backlog #3) — ADDED

New table `practice_logs` (id, logged_date, source enum
['cb-question-bank','bluebook','khan','cambridge','bc','idp','ielts-org','other'],
subject, topic_id?, difficulty_mix, items, correct, minutes, notes,
created_at). CRITICAL honesty rule: `source` is WHERE the practice happened
(ex official) — all rows are user-logged self-reports; the UI says so.
`/api/dual/volume` compares delivered vs. the block quotas (planned) per day
and cumulatively. The PDF's 2,077-item figure becomes the *planned* ledger
computed from block quotas (code-derived, printed in tests), never a
fabricated "completed" count.

## D5. Error system v2 (PDF backlog #4) — ADDED, taxonomy refined

New table `error_entries` capturing per-miss: attempt/vocab reference,
topic_id, `category` enum, missed_clue, correct_reasoning, lesson
("When I see X, I will Y"), status (open/cleared), clean_streak, next_due,
cleared_at. PDF taxonomy kept with one refinement: five categories map to
capture fields — Concept, Trap, Careless, Pace, Knowledge-Gap — plus the
existing confidence field on attempts powers hypercorrection priority
(confident-wrong sorted first in the tribunal). Exit rule (PDF §7.2,
evidence-backed): an error leaves `open` only after TWO consecutive
correct re-quizzes at its spaced rungs; vocabulary misses re-enter the SRS
ladder automatically. Resolved errors keep rows (status flip only).
Vocabulary-kind errors reuse `vocabulary_reviews` (no duplicate engine).

## D6. Checkpoint gates + contingencies (PDF backlog #5) — ADDED as data + view

Static gate definitions in `data/day-template.ts` (day 8: baseline+40 band
and ≥70% hard-tier accuracy; day 12: mock bands L≥8.0 R≥8.5 W≥7.0 S≥7.5;
day 15: ≥1500 with the entered baseline band; day 18: ≥1560) evaluated
against REAL rows only; every gate value null-safe when the input is
missing. Contingencies C1–C6 shipped as pre-written swap descriptions with
a one-tap "activate" that records the choice in `campaign` (contingency
column) and displays the swapped block composition for following days —
content swap only, frame never moves (PDF rule). No automatic enforcement:
the learner activates; the app tracks. Gate bands are computed from the
entered baseline when available (fallbacks labeled as defaults).

## D7. Verdict report (PDF backlog #6) — ADDED

`/api/dual/verdict` computes from real rows only: mock trajectory (all
recorded SAT mocks), planned vs delivered volume (blocks vs practice_logs),
error-clear rate (cleared/total), IELTS band picture (latest full mock +
components + suggested overall via official rounding), residual weak spots
(top-3 by weakness score with n), and cycle decision guidance. Day-19 page
renders it. Every number is real or null; no projections.

## D8. Shared-skills crosswalk (prior draft D3, refined) — ADDED

`data/shared-skills.ts`: 8 skills, each mapping existing SAT topic IDs ↔
existing IELTS action IDs (integrity-tested). Evidence computed from real
attempts/mastery + mission task completion; coverage = both/sat-only/
ielts-only/none. This is the byproduct tracker (PDF backlog #6b) made
computable, replacing prose.

## D9. Band guidance + official rounding helper (prior draft D4) — ADDED

`IELTS_BAND_NOTES` (paraphrased criteria + the verified overall rounding
rule, attributed, no descriptor reproduction) + `computeSuggestedOverall`
in shared code, display-only in the full-mock form. Also fixes a display
gap: mock entry suggests, user decides (no auto-score promise).

## D10. UI — one new workspace group, no IA churn

- `/dual` Outcomes page: targets vs evidence, baseline card + editor,
  days remaining, verdict on day 19, volume ledger summary.
- `/plan/day/:n` gains a "Battle blocks" section (template blocks with
  minute + item quotas and external-drill logging inline).
- `/revision/mistakes` gains the Error Tribunal: classify → lesson →
  re-quiz → exit-rule progress; open/cleared filters.
- `/analytics/mocks` gains gate status chips per checkpoint.
- `/settings` gains IELTS target band + exam date + baseline editor.
- Nav adds "Outcomes" group (route count 22→23), palette updated, shell
  cache v6→v7.
- The PDF's "own the calendar" principle is preserved: no new parallel
  dashboard; the existing mission/task system carries the IELTS doses.

## D11. What we deliberately did NOT do

- No adaptive question routing (exam-mode pool stays fixed; honest
  limitation statement stays). The PDF never required it; mandate §6.2
  "adaptive learning engine" is satisfied by weakness-ranked composition +
  error tribunal + spaced revision, each explainable and tested.
- No new SAT/IELTS question content authored (bank stays 67; external
  volume is the PDF's own strategy).
- No audio engine, no essay storage, no auto-band-scoring (2.0 boundaries
  preserved; official descriptors paraphrased only).
- No changes to the 19-day mission order, checkpoint protection, or
  existing route contracts (tests pin them).
- No removal of any existing feature or record type.

## D12. Data safety

Migration v5 additive; pre-upgrade backup `.pre-2.1.bak`; backup format v4
(v3 + outcome_baselines + practice_logs + error_entries + new settings
columns); import v1/v2/v3/v4 (older imports preserve new tables); reset
preserves baselines and clears logs/errors as progress; zero-write
steady-state boot preserved (new tables are row-empty; no boot writes).

## D13. Versioning / release

`package.json` → 2.1.0; bootstrap `app.version` reads it; READMEs +
ACCEPTANCE.md + REFERENCES.md updated; release notes
`docs/redesign/RELEASE-2.1.0.md`. Release stays automated via release.yml
(merge to main publishes tag v2.1.0 + archive + sha256). Content-pack
versions unchanged (no DB content change) — new content is static-served
from TS modules, keeping zero-write boots.
