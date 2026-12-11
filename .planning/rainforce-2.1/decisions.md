# Decisions — Rainforce 2.1

## D-001 — Planning boundary (binding)
- Date: 2026-12-11
- Decision: Plan-only engagement. No app code/schema/migration/dependency/toolchain changes; no DB/learner-data writes; no git commits/branches/PRs/releases.
- Rationale: Master prompt §1-2.
- Status: decided.

## D-002 — Source precedence
- Date: 2026-12-11
- Decision: Master prompt is binding; approved plan `/home/dhh/.opencode/plan/rainforce-2.1-upgrade-plan.md` is execution context only. Evidence precedence for conflicts: `task_plan.md` > `STATE.md` > evidence files.
- Status: decided.

## D-003 — Appendix B captain decisions (open)
- Date: 2026-12-11
- Status: **needs-decision** (recorded; P1-P3 continued with assumptions labeled)
- Items:
  - Q1 Real baseline SAT total/RW/Math: unknown. Default assumption for planning: day-1 diagnostic mandatory; no assumed baseline score.
  - Q2 Real IELTS component baselines: unknown. Default: diagnostic/self-assessed baseline labeled unverified.
  - Q3 Capacity: unknown. Precompute 8h/6h/5h (done in volume_ledger.md); default plan = 8h with protected-core fallback.
  - Q4 Test date 2026-12-26 unverified (CB shows Dec 5 2026 / Mar 6 2027). Default: keep editable date, mark unverified, decouple program day numbers.
  - Q5 Bluebook full-length adaptive test count unknown (official page does not state count). Default: 2 protected scored checkpoints (day 8/15, existing) + day 1 baseline diagnostic + day 18 final dress rehearsal *conditional on available Bluebook tests*; fallback to module/section dress rehearsal.
  - Q6 IELTS assessor: unknown. Default: self-assessed allowed but labeled `self_assessed`; Writing/Speaking marked provisional until external assessor review.
  - Q7 Fold 2.0 parallel IELTS mission track into byproduct doses: recommended yes, preserve all IELTS records/missions as dose-pack content. Pending captain confirmation.
  - Q8 Additive-only schema v5: recommended yes. Pending captain confirmation.

## D-004 — Discrepancy resolutions (proposed, P3)
- Date: 2026-12-11
- Status: proposed (to be ratified in P4/P5 contracts)

| ID | Resolution | Rationale |
|---|---|---|
| D1 mock count | Keep day 8/15 as protected scored checkpoints (engine invariant). Day 1 = baseline diagnostic (Bluebook test if available, else timed module baseline) recorded as `baseline_diagnostic`, not checkpoint gate. Day 18 = final dress rehearsal (full Bluebook adaptive test if Q5 allows; else full timed section simulation) with gate rubric but labeled by source. No 4th scored checkpoint unless supply confirmed. | Preserves existing acceptance semantics, avoids inventing Bluebook supply (CB2/CB4). |
| D2 C5 conflict | Rename day-18 below-band contingency to **C7 Final Pacing + Execution Lock**. C5 remains ahead-of-pace only. Add C6 missed-day / capacity-failure (see D6/P5). | Eliminates contradictory C5 meaning; makes gate deterministic. |
| D3 Task 2 rep | Canonicalize: timed Task 2 rep #1 = day 5, timed Task 2 rep #2 = day 14. Day 13 is Speaking mock (no collision). Day 10 keeps Task 2 development actions, not a full timed rep. | Removes calendar collision; preserves dose. |
| D4 vocab 380 vs 475 | Define term = word OR collocation unit. Keep existing 380 words intact. Add 95 collocation/phrase units as additive content pack (`kind=collocation`) for 25/day * 19 = 475 introductions. SRS applies to both; reviews variable. | Additive (D7), reconciles quota. |
| D5 IELTS parallel track | SAT owns calendar. IELTS becomes byproduct surface: existing missions/actions become `dose_pack` content mapped to scheduler IELTS blocks; assessments preserved; no parallel competing scheduler. | D1+D3+D7. |
| D6 volume arithmetic | Adopt canonical ledger (volume_ledger.md). Publish decomposed metrics only (Q/T_new/R_due/M/L/E). State 137.0 h (8221 min) recomputed; PDF ~146 h claim is not arithmetically supported by block sums. | D6 honesty. |
| D7 Dec 26 unverified | Keep editable deadline; show "learner-reported, unverified" badge; do not block/gate on date except display/countdown. | D6. |
| D8 phase labels | Keep engine labels as canonical; document PDF grouping as narrative alias only. | Minimal/no-churn. |
| D9 Desmos spread | Canonical 9 lessons, days 1-9 (matches engine). Fix text only. | Already implemented. |
| D10 hard-tier supply | Primary=external CB Question Bank hard-filtered sessions (logged, not copied). Secondary=Bluebook misses. Tertiary=additive original hard packs labeled non-CB. Fallback ratio 60/30/10 labeled. | Copyright + honesty. |
