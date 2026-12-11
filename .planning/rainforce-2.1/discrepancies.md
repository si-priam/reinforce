# Discrepancies — Rainforce 2.1 planning (P1 seed, to resolve in P3-P5)

Status: P1 seeded/confirmed against repo + PDF text extraction. Resolution required for every item (prompt §3.6). No item silently passed.

## D1 — Mock count (engine 2 vs PDF 4)

**Status:** Proposed resolution (P3). Needs captain confirmation on Q5 (Bluebook test supply).

- **Contradiction.** Engine pins mock checkpoints on days 8 and 15 only (`rainforce/data/plan.ts` DAY_PLAN: `mock:1` day 8, `mock:2` day 15; no day 1/18 mock). PDF schedules four full adaptive SAT mocks (days 1, 8, 15, 18) and claims day 8/15 "cannot be skipped or moved, as pinned by acceptance tests".
- **Evidence (repo).** `rainforce/data/plan.ts:16-38` (DAY_PLAN). `rainforce/scripts/test.ts` / `ACCEPTANCE.md` reference checkpoint semantics (to confirm exact assertion in P1 detail). README states SAT checkpoints Dec 14 and Dec 21.
- **Evidence (PDF).** Appendix A.1/A.3 tables: day 1 baseline mock 134 min/98 items; day 18 final dress rehearsal 134/98.
- **Impact.** Calendar shape, gate design, Bluebook supply dependency (A6), acceptance tests.
- **Resolution (required).** Verify Bluebook full-length adaptive practice test count (official source). Propose 2.1 calendar: keep day 8/15 as protected scored checkpoints; treat day 1 as baseline diagnostic (can be Bluebook Test Preview/Practice Test depending on supply) and day 18 as final dress — but only if supply supports it; otherwise module-simulator dress rehearsals with explicit limitation. **P3/P5 decision pending research.**

## D2 — Day-18 contingency code conflict (C5 undefined for below-band)

**Status:** Proposed resolution (P3).

- **Contradiction.** PDF gate table (A.4) says day-18 total below 1560 triggers "C5 pacing focus", but contingency table (A.5) defines C5 as *ahead-of-pace* swap (>=1500 day 8 or >=1560 day 15 => 100% Hard, 25 words/day). No below-band day-18 response defined.
- **Evidence (PDF).** A.4 row Day 18: "If below band: C5 pacing focus". A.5 row C5: "Ahead of pace..." opposite direction.
- **Impact.** Gate engine cannot be deterministic; violates D5 (no silent failure).
- **Resolution (required).** Define distinct contingency **C7 "Final pacing + execution"** (or renumber cleanly) for day-18 below 1560: pacing sprints, flag-and-go drill, module-1 accuracy lock, no new content, error-log sweep only; keep C5 as ahead-of-pace. Reflect in gate table, contingency packs, and scheduler.

## D3 — Task-2 rep scheduling conflict (day 13 vs day 14; prose says day 10)

**Status:** Proposed resolution (P3).

- **Contradiction.** PDF dose table (A.1/Table 3) lists Writing Task 2 reps on days 5 and 13; day-by-day calendar (A.1/Table 6-8) places second Task 2 rep on day 14 and day-13 speaking mock instead; A.1 prose says "days 10 and 13".
- **Evidence (PDF).** Table 3: "5, 13 (or 14 — §3.6 #3) Writing Task 2 rep". Calendar day 13 = "Listening + Speaking mock (morning)"; day 14 = "Listening + Writing Task 2 rep". Prose: "Two timed Task 2 reps (days 5 and 13/14...)" and also "days 10 and 13".
- **Evidence (repo).** IELTS missions place no Task 2 rep by this structure (missions are module/action based; `ielts.ts` day 10 mission includes `task2-a6/a7/a8` writing actions but not a timed Task 2 rep block in the same way).
- **Resolution (required).** Canonicalize: Task 2 timed rep #1 = day 5, #2 = day 14 (avoids collision with day-13 speaking mock). Day 10 keeps Task 2 development actions but not a full timed rep unless capacity allows; make explicit in dose schedule. Update byproduct ledger and calendar.

## D4 — Vocabulary quota (380 words vs 475 terms)

**Status:** Proposed resolution (P3). Needs captain confirmation on Q7/Q8 scope (additive pack).

- **Contradiction.** Engine has 380 vocabulary lines/words (20/day notion) with SM-2-lite SRS. PDF proposes 20 words + 5 collocations/day = 25 terms/day, 475 total.
- **Evidence (repo).** `rainforce/data/vocabulary.ts` RAW has 761 non-empty lines in file parse (to confirm exact record count by parser in P1 detail; appears ~380-761 depending on format) — actual parsed count 761 lines total including header? (P1 script counted 761 lines). `plan.ts`/UI copy references 380-word bank. SRS in `shared/srs.ts` uses SM-2-lite; `revision.ts` applies it.
- **Evidence (PDF).** A.2 block H: "20 new words in context, 5 collocations, all due reviews | 20 terms" (ambiguous) but A.8/A.1 states 475 terms.
- **Resolution (required).** Define "term" precisely (word or collocation). Keep existing 380 words intact (D7 additive). Add 95 collocations as additive content-pack extension with same SRS fields + `kind: word|collocation`. Recompute review queue growth for 20/day vs 25/day over 19 days (P3 arithmetic).

## D5 — IELTS architecture (parallel mission track vs byproduct doses)

**Status:** Proposed resolution (P3). Needs captain confirmation Q7.

- **Contradiction.** 2.0 ships IELTS as a parallel mission track (8 pillars, 64 actions, 17 mission entries over days 2-19 incl. mock/review; assessments/bands tracked). PDF cuts parallel track and folds IELTS into byproduct doses (~900 min / 10%).
- **Evidence (repo).** `rainforce/data/ielts.ts` IELTS_MISSIONS, IELTS_ACTIONS, IELTS_PILLARS, IELTS_LESSONS, IELTS_RESOURCES. `server/domain/ielts.ts`, routes `/api/ielts/*`, UI pages under `src/pages/ielts/`.
- **Evidence (PDF).** A.1 "CUT as a separate track; folded into integrated day as a byproduct dose".
- **Resolution (required).** Under L6/D1: SAT owns calendar; IELTS becomes byproduct surface over unified engine. BUT preserve all existing IELTS records and mission/action content (additive). 2.1 design: keep mission content as structured "dose packs" mapped to scheduler blocks; keep assessment records; add byproduct ledger that credits SAT blocks automatically and schedules dedicated IELTS doses. No data loss, no parallel competing scheduler.

## D6 — Volume arithmetic opacity / mixed counting

**Status:** Resolved by computation (P3) — see `volume_ledger.md`. Canonical totals: 8221 min / 137.02 h; 2015 Q-items by PDF convention or 2145 incl warm-up; mixed counting forbidden.

- **Contradiction.** PDF claims ~146 h / ~2,077 items but its own formula/table values do not sum to that.
- **Evidence (computed from PDF table values, 2026-12-11).** Standard day = 475 min (30+90+90+60+20+40+30+40+30+45) ✅. Day 1=379 min; Day 8/15=399 min (PDF states 415 in some places); Day 12=355; Day 18=344; Day 19=170. Total = 13*475 + 379 + 2*399 + 355 + 344 + 170 = **8221 min = 137.0 h** (not ~146 h). Item counting mixed: question-only sum 2145; PDF-stated sum 2077 uses 106*13 + 140*4 + 109 + 30 but day-level item claims internally inconsistent (day 1 claims 140 but components give 98+10+12+20 terms; day 12 gives 104 q + 20 terms = 124 not 109; day 18 gives 113 q + terms/listening). 
- **Resolution (required).** P3 publishes one canonical ledger with explicit counting rules: (A) scored/answered question items, (B) vocabulary terms introduced, (C) vocabulary reviews due (variable), (D) listening minutes/items, (E) timed mock sections. No blended unexplained total.

## D7 — Date frame / Dec 26 unverified

**Status:** Proposed resolution (P3). Needs captain confirmation Q4.

- **Contradiction.** Engine defaults to start 2026-12-07, deadline 2026-12-26 (learner-reported). Public College Board 2026-27 calendar lists Dec 5, 2026 and Mar 6, 2027 — not Dec 26.
- **Evidence (repo).** `rainforce/data/plan.ts:2-4` deadline `2026-12-26`. `resources` entry notes "December 26 is retained here as the learner-reported appointment, not independently verified." README states Dec 26.
- **Evidence (PDF/prompt).** A4/A7 flag same.
- **Resolution (required).** Keep deadline editable (already). Decouple program day numbers from calendar dates (D2). Add explicit "appointment unverified" warning in plan and UI copy spec; gate nothing on the unverified date except display.

## D8 — Phase labels

**Status:** Proposed resolution (P3, low risk).

- **Contradiction.** Engine labels: Foundation 1-7, Checkpoint 1 (8), Correction 9-14, Checkpoint 2 (15), Consolidation 16-18, Taper 19. PDF groups 15-19 as "Consolidation and taper".
- **Evidence (repo).** `plan.ts` DAY_PLAN phases.
- **Evidence (PDF).** A.1 "Phase intents..." groups 15-18 consolidation and 19 taper but also narrative groups 15-19.
- **Resolution (required).** Keep engine labels as canonical (already more precise). Document mapping once; no rename.

## D9 — Desmos spread

**Status:** Resolved (P3) — engine already canonical (9 lessons, days 1-9).

- **Contradiction.** Engine maps 9 Desmos lessons (indices 0-8) to days 1-9. PDF says "woven into days 1 to 8" / "eight mini-lessons"/"mini-lessons 1-6" inconsistently.
- **Evidence (repo).** `plan.ts` days 1-7 have desmos 0-6, day 8 desmos 7, day 9 desmos 8. `curriculum.ts` DESMOS ids desmos-01..desmos-09 (9 lessons). 
- **Evidence (PDF).** "Desmos mini-lessons mapped to days 1-9 (indices 0-8; nine lessons)" in prompt §3.2 matches engine; PDF text is internally inconsistent.
- **Resolution (required).** Canonical = 9 lessons, days 1-9 as engine already does. Fix narrative only.

## D10 — Hard-tier supply (42/day)

**Status:** Proposed resolution (P3). Needs captain confirmation Q5/Q6 context; external CB QB dependency explicit.

- **Contradiction/assumption.** PDF requires 42 hard-tier CB Question Bank items/day across 13 standard days ≈ 546 hard items plus more for gates/weaker domains. Supply unverified.
- **Evidence (repo).** Current bank is 67 original SAT-style items total (not CB, not hard-tier volume). `questions` are app-authored.
- **Evidence (PDF).** Block D: 20 Math + 22 R&W questions filtered to Hard on today's and this week's anchors.
- **Resolution (required).** Plan must not assume CB supply. Design fallback: (a) use official CB Question Bank as primary when available (external, logged by count/domain/difficulty/accuracy in volume ledger); (b) app-authored hard-item packs as offline fallback; (c) difficulty-mix policy when hard supply is thin (e.g., 60% hard / 30% medium / 10% easy) with explicit label. Verify CB Question Bank filter capability in P2 research.
