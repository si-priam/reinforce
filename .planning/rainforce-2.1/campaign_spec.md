# Campaign Spec — Rainforce 2.1 (P5)

Date: 2026-12-11. Doctrine: D1 SAT owns calendar; D2 19-day frame fixed (calendar dates adjustable); D5 no silent failure; D6 honesty structural.

## 1) Program frame

- Program length: 19 fixed program days (Day 1–19). Calendar mapping via `campaign.start_date` (editable).
- Default campaign: start 2026-12-07, deadline 2026-12-26 (learner-reported, **unverified**; display warning). Do not gate on unverified date.
- Daily capacity scenarios (D-003/Q3): A=8h (480m, default), B=6h (360m), C=5h (300m), custom. Protected-core rule applies to B/C (see volume_ledger.md §5).
- Targets (existing): total 1590, RW 790, Math 800, acceptable 1580, stretch 1600.

## 2) Phase map (canonical = engine labels, D8)

| Program days | Phase (engine) | Intent | Key outputs |
|---|---|---|---|
| 1-7 | Foundation | baseline + anchor coverage + method install | baseline record, error log seeded, anchor lessons, Desmos 1-7 |
| 8 | Checkpoint 1 | first scored gate | full mock/gate run, contingency C1-C3/C5 eval |
| 9-14 | Correction | close top error clusters, hard-tier volume | tribunal clear rate up, domain repairs, IELTS mock day 12 |
| 15 | Checkpoint 2 | second scored gate | gate run, contingency |
| 16-18 | Consolidation | stabilize gains, full dress rehearsal | day 18 dress/gate, pacing/formula lock |
| 19 | Taper | light sharpen + verdict | readiness verdict, no new content |

## 3) Day-by-day schedule (canonical)

Standard day template (A/B/C 480/360/300): see volume_ledger.md §2/§5. Block kinds map to scheduler.

| Day | Phase | SAT Math anchor | SAT RW anchor | Desmos | Special block | IELTS dose |
|---:|---|---|---|---|---:|---|
| 1 | Foundation | linear-equations | central-ideas | 1 | **Baseline diagnostic** (Bluebook full test if available, else timed module baseline; 134m/98Q) + orientation + tribunal seed | Listening calibration 25m |
| 2 | Foundation | linear-functions | inferences | 2 | Standard | Listening section 1-2 30m |
| 3 | Foundation | systems-linear | words-in-context | 3 | Standard | Reading passage drill 30m |
| 4 | Foundation | linear-inequalities | text-structure-purpose | 4 | Standard | Writing Task 1 language 30m |
| 5 | Foundation | equivalent-expressions | cross-text-connections | 5 | Standard + **Writing Task 2 timed rep #1** (inside IELTS/writing block) | Task 2 timed 30m+ |
| 6 | Foundation | quadratics | rhetorical-synthesis | 6 | Standard | Speaking cue card 30m |
| 7 | Foundation | nonlinear-functions | transitions | 7 | Standard | Listening section 3-4 30m |
| 8 | Checkpoint 1 | exponents-radicals | boundaries | 8 | **Checkpoint 1 full scored mock** (protected) + review + tribunal | Listening + mini speaking 25m |
| 9 | Correction | ratios-rates-units | form-structure-sense | 9 | Standard (post-gate contingency may alter mix) | Reading full section 30m |
| 10 | Correction | percentages | central-ideas | — | Standard; Task 2 development actions (not timed full rep) | Writing Task 2 development 30m |
| 11 | Correction | statistical-claims | command-of-evidence | — | Standard | Listening mixed 30m |
| 12 | Correction | scatterplots-models | transitions | — | **IELTS full mock + review** (150m+30m) | Full mock (L/R/W/S) |
| 13 | Correction | probability | inferences | — | Standard | **Speaking mock** 30m |
| 14 | Correction | right-triangles-trig | cross-text-connections | — | Standard + **Writing Task 2 timed rep #2** | Writing Task 2 timed 30m+ |
| 15 | Checkpoint 2 | circles | boundaries | — | **Checkpoint 2 full scored mock** (protected) | Listening + mini speaking 25m |
| 16 | Consolidation | area-volume | rhetorical-synthesis | — | Standard | Mixed IELTS rotation 90m |
| 17 | Consolidation | nonlinear-systems | command-of-evidence | — | Standard | Reading+Writing repair 30m |
| 18 | Consolidation | right-triangles-trig | command-of-evidence | — | **Final dress rehearsal/gate** (protected) | Polish listening+speaking 40m |
| 19 | Taper | — | — | — | **Light mixed + verdict report** (no new content) | Speaking 25m + notes 45m |

Notes: Day 12 Task 2 rep conflict resolved to day 14 (D3). Day 1/18 mock supply conditional (D1/Q5).

## 4) Daily quotas (A/B/C scenarios)

### Scenario A — 8h (default)
Per volume_ledger.md §2. Core: 42 hard Q (20 Math + 22 RW), 12 grammar Q, 24 lesson checkpoints, 18 mixed timed Q, 10 tribunal Q, 25 vocab terms, 30 min IELTS dose, 25 min listening inside IELTS block, due SRS reviews cleared (timeboxed).

### Scenario B — 6h (protected core)
Keep: warm-up 20m, lessons 120m (2x60), hard drill 60m (42Q), grammar 20m (12Q), tribunal 20m (8Q), vocab/SRS due 30m, IELTS 20m. Cut/trim: mixed 20m (10Q), evening 30m, listening optional alternate days. Total ~320-360m.

### Scenario C — 5h (minimum viable)
Keep: one anchor lesson 60m (alternate Math/RW by day) OR 2x40m, hard drill 50m (30Q), grammar 15m (10Q), tribunal 20m, SRS due 20m, IELTS 15m micro-dose. Total ~300m. Never cut checkpoints.

### Missed day / partial day (C6)
- If <50% protected core completed: mark day `partial`, roll incomplete protected-core units to next day first, do not advance new anchors except lesson already completed.
- If missed entirely: next day enters **C6 Recovery** — no new anchor unless gate overdue; do protected core + yesterday's due SRS + tribunal.
- Never "double" volume to catch up; adjust projection honestly.

## 5) SAT score rules (gates/contingencies)

| Gate day | Metric | Pass / action |
|---:|---|---|
| 1 | Baseline diagnostic complete | Record baseline_total/rw/math/source. Missing => blocking warning, conservative quotas. |
| 8 | Checkpoint 1 total | >=1400 continue; 1300-1399 C1 weak-domain repair; 1200-1299 C2 foundation repair; <1200 C3 compressed rebuild (and flag baseline realism). RW<650 => +20m RW/day 2 days. Math<670 => +20m Math/day 2 days. |
| 15 | Checkpoint 2 total | >=1500 on/ahead (C5 allowed if >=1560); 1400-1499 C1; 1300-1399 C2; <1300 C4 salvage. RW<740 or Math<760 => domain split next 2 days. |
| 18 | Final dress/gate | >=1560 taper/protect; 1500-1559 pacing+formula consolidation; <1560 **C7 Final Pacing + Execution Lock**. |

### Contingency packs
- **C1 Weak-domain repair:** replace 1 mixed block with targeted domain drill (weakest 2 skills), keep hard ratio.
- **C2 Foundation repair:** replace 1 hard drill block with guided re-lesson + medium->hard ladder; keep grammar/SRS.
- **C3 Compressed rebuild:** 2-day rebuild on top 3 error clusters; reduce new content; mandatory tribunal.
- **C4 Salvage:** focus on highest-yield 5 skills by gap*weight; no new breadth.
- **C5 Ahead-of-pace:** allow 100% hard in D/F, 25 terms/day (if capacity A), add stretch mixed set.
- **C6 Missed-day recovery:** protected core only; roll forward incomplete; no catch-up doubling.
- **C7 Final pacing + execution lock (new):** pacing sprints, flag-and-go, module-1 accuracy lock, error-log sweep only, no new content; applies after day 18 below 1560.

## 6) Baseline recalibration rule

- On baseline capture (day 1): compute `gap=target_total-baseline_total`, `required_gain_per_day=gap/max(1,18)`.
- Scheduler stores `baseline_gap_profile` and uses it for quota pressure: if gap/day > 15, label "aggressive" and prioritize highest-yield domains; if > 25, label "very aggressive" and show honest risk warning (no false hope).
- If baseline >= 1590: consolidation/stretch mode (hard ratio up, new-content down).
- Recalibrate trajectory after each checkpoint using latest evidence (not linear extrapolation only).

## 7) IELTS byproduct spec

- Daily dose 30 min on standard days; day 12 full mock (150+30 review); day 16 90m rotation; day 18 40m polish; day 19 speaking+notes.
- Byproduct credit matrix:
  - SAT RW evidence/transitions/boundaries/grammar -> IELTS Reading/Writing grammar/coherence credit (tagged).
  - SAT vocab/collocations -> IELTS lexical resource.
  - Dedicated listening blocks -> IELTS Listening.
  - Dedicated speaking blocks -> IELTS Speaking.
- All IELTS assessments stored with provenance: `official|external_assessed|self_assessed|mock`. Self-assessed scores shown with "provisional" label.
- No IELTS parallel scheduler; IELTS blocks are scheduler-emitted blocks with IELTS dose_pack payload.

## 8) Non-functional constraints

- Local-first, loopback-only, no cloud sync.
- Additive schema/content migration only.
- No copyrighted CB/IELTS items copied into DB.
- Backup-before-import/reset preserved (v4 superset export/import).
