# Volume Ledger — Rainforce 2.1 (P3, recomputed)

Date: 2026-12-11. Method: first-principles arithmetic by `python3` from PDF table block values (Appendix A.1-A.3, extracted text). No blended unexplained totals.

## 1) Counting rules (canonical for 2.1)

- **Q (question/item count)** = scored/answered practice items (warm-up, lesson checkpoints, official hard-tier questions, grammar set items, mixed block questions, tribunal re-quizzes, mock questions, IELTS mock items). Counted when an answer is submitted.
- **T_new (new terms introduced)** = vocabulary words/collocations introduced that day (counted once on introduction day).
- **R_due (reviews due)** = SRS due items (variable; not a fixed daily quota except cap). Tracked as queue count, not as "new items".
- **M (minutes)** = scheduled focused minutes. Timer/log minutes = actual.
- **L (listening exposure)** = minutes of IELTS listening exposure; may include question items already counted in Q when explicitly part of a listening exercise.
- **E (exam section)** = timed exam/mock section with score record.

Rule: never publish a single blended total without decomposition. Any published "items" total must state whether it includes warm-up, terms, reviews, listening.

## 2) Standard day (A.2 Table 4) — 13 days

Days: 2,3,4,5,6,7,9,10,11,13,14,16,17 (13 days).

| Block | Minutes | Q items | Notes |
|---|---:|---:|---|
| A Warm-up / formula sheet sprint | 30 | 10 | speed/recall |
| B Math anchor lesson + checkpoints | 90 | 12 | 1 lesson |
| C R&W anchor lesson + checkpoints | 90 | 12 | 1 lesson |
| D Official hard-tier mixed drill | 60 | 42 | 20 Math + 22 R&W (external CB QB, logged) |
| E Grammar micro-set | 20 | 12 | conventions/grammar |
| F Mixed timed block | 40 | 18 | 9 Math + 9 R&W |
| G Revision / tribunals / re-quizzes | 30 | 10 | error-loop closure |
| H Vocabulary / collocations | 40 | 0 Q / 25 T_new (PDF ambiguous 20+5) | 20 words + 5 collocations proposed; terms not Q |
| I IELTS integrated byproduct dose | 30 | varies (listening/writing/speaking) | 25-30 min listening typical |
| Evening quick check | 45 | 0 fixed | weak-anchor redo / Anki / admin |
| **Total** | **475** | **116 incl warm-up; 106 excl warm-up** | PDF states 106 (excl warm-up) |

## 3) Special days (A.3)

| Day | Minutes | Q items (counted) | T_new | Notes |
|---|---:|---:|---:|---|
| 1 Baseline / orientation | 379 | 120 (98 mock + 10 tribunal + 12 light lessons) | 20 (or 25 if collocations included) | PDF text claims 140 items but component sum gives 120 Q + 20 terms = 140 mixed. |
| 8 Checkpoint 1 | 399 | 140 (98 mock + 10 tribunal + 20 hard drill + 12 grammar) | 20 terms | PDF shows 415 in one place / 399 by block sum; block sum used. |
| 12 IELTS day | 355 | 104 (12 lesson + 82 IELTS mock items + 10 tribunal) | 20 terms | PDF says 109 items; component sum gives 104 Q (+20 terms = 124 mixed). |
| 15 Checkpoint 2 | 399 | 140 | 20 terms | same as day 8 |
| 18 Final dress | 344 | 113 (98 mock + 15 sweep) | 20 terms | PDF says 140 items; component sum gives 113 Q (+ terms/listening mixed). |
| 19 Taper/verdict | 170 | 20 (light mixed) | 20 terms | PDF says 30 items; component sum 20 Q (+20 terms = 40 mixed). |

## 4) Program totals (recomputed)

| Metric | Value | PDF claim | Delta / note |
|---|---:|---:|---|
| Total minutes | 8,221 min | 8,760 min (~146 h) | **-539 min (-8.98 h)**. PDF overstates by ~9.0 h. |
| Total hours | 137.02 h | ~146 h | Arithmetic from block sums. |
| Standard-day minutes | 475 | 475 | Matches. |
| Q items (PDF convention: std excludes warm-up) | 2,015 | 2,077 | **-62 items**. Difference caused by mixed counting on special days. |
| Q items (incl std warm-up) | 2,145 | n/a | More transparent. |
| New vocab terms (25/day) | 475 | 475 | Matches only if 25/day every day including specials. |
| New vocab terms (20/day) | 380 | 380 | Matches current engine bank count claim. |

### Day arithmetic

- 13*475 + 379 + 2*399 + 355 + 344 + 170 = 6175 + 379 + 798 + 355 + 344 + 170 = **8221 min = 137.0167 h**.
- PDF claim 146h = 8760 min; gap 539 min.

## 5) Capacity scenarios (F2 / P3 requirement)

Assumption: special-day exam blocks are partly fixed (mock 134 min, IELTS mock 150 min) so naive scaling is unrealistic; proportional scaling is the lower bound.

| Scenario | Nominal day min | Proportional total (all blocks scaled) | Naive total (special days fixed) | Practical planning rule |
|---|---:|---:|---:|---|
| A (planned) | 480 | 8,221 min (137.0 h) | 8,286 min (138.1 h) | Full plan. |
| B (reduced) | 360 (6 h) | 6,166 min (102.8 h) | 6,726 min (112.1 h) | Protect D+B+C+E+G core; shrink A/F/H/I/evening. Never cut gates. |
| C (constrained) | 300 (5 h) | 5,138 min (85.6 h) | 5,946 min (99.1 h) | Minimum viable: lessons+hard drill+grammar+tribunal+SRS due + checkpoint integrity. |

**Minimum protected core (all scenarios):** checkpoint mocks (days 8/15/18 as scheduled), hard-tier drill, grammar micro-set, tribunal closure, due SRS reviews, one anchor lesson per subject (can alternate by day in C).

## 6) Baseline recalibration rule (D6)

`gap = target_total - baseline_total` (target 1590). `required_gain_per_day = gap / days_left` (days_left = 18 after day 1 baseline).

| Baseline total | Gap to 1590 | Required gain/day over 18 days | Planning posture |
|---:|---:|---:|---|
| 1100 | 490 | 27.22 | Aggressive but keep honest; no silent target inflation. |
| 1200 | 390 | 21.67 | Very aggressive. |
| 1300 | 290 | 16.11 | Aggressive. |
| 1400 | 190 | 10.56 | Hard but plausible with high-quality reps. |
| 1450 | 140 | 7.78 | Stretch with disciplined execution. |
| 1500 | 90 | 5.00 | Realistic stretch. |

**Rule:** Day 1 baseline writes `baseline_total/rw/math` into campaign state. Quotas/gates are computed from baseline + target + days_left. If baseline >= target, switch to consolidation/stretch mode (raise hard ratio, reduce volume, protect accuracy).

## 7) IELTS byproduct ledger (recomputed)

| Source | Minutes (plan) |
|---|---:|
| Standard-day I block: 30 min * 13 days | 390 |
| Day 1 listening calibration | 25 |
| Day 8/15 listening/mini-speaking | 25 + 25 |
| Day 12 full IELTS mock + review | 180 |
| Day 16 mixed IELTS rotation (from calendar) | 90 (approx, in standard structure) |
| Day 18 IELTS polish | 40 |
| Day 19 speaking + notes | 25 + 45 |
| **Visible total** | **~820-900 min** |

Must be decomposed into: listening, reading, writing, speaking, vocabulary transfer, grammar transfer. No hidden IELTS minutes.

## 8) Hard-tier supply model (D10)

Required by PDF: 42 hard items/day * 13 standard days = 546 hard items (+ gate/review hard items) = **~600+ hard-question exposures**.

Current app-authored bank: 67 total (9 Hard). **Supply gap is structural.**

Plan rule:
- Primary: official College Board Question Bank (CB6) filtered by domain/skill/difficulty=Hard; log session (date, domain, skill, count, accuracy, source=CB QB). Do not copy items.
- Secondary: Bluebook practice-test misses become tribunal items.
- Tertiary: app-authored hard packs only as additive local content (clearly labeled original, not CB). 
- Fallback when hard supply thin: 60% hard / 30% medium / 10% easy, explicitly labeled.
