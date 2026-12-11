# Unified Architecture — Rainforce 2.1 (P4)

Date: 2026-12-11. Status: design only (no code). Doctrine: D1-D8, L1-L8.

## 1) System shape (D3 one unified system)

```text
Content packs (additive, versioned)        Learner records (SQLite, local)
  - SAT skill graph nodes                    - skill_state, attempts, sessions
  - SAT lessons/questions (original)         - error_events + tribunal_items
  - vocab terms+collocations                 - srs_state (vocab/topic/skill)
  - IELTS dose packs (from missions/actions) - gate_runs, gate_decisions
  - gate/contingency templates               - daily_log, block_runs
                    \                      - ielts_assessments (preserved)
                     \                    /
                      v                  v
                 +---------------------------+
                 |  Scheduler / Next Action  |  <- pure deterministic core
                 |  (single decision point)  |
                 +---------------------------+
                    |        |        |
          Today's Plan   Practice   Analytics/Verdict
             (UI)       Engine/UI     (UI)
```

No parallel IELTS scheduler. IELTS is a projection over the same day plan, skill graph, and SRS/gate data.

## 2) Scheduler contract (L2)

### Inputs (read-only at decision time)
- Campaign state: start_date, deadline_date (editable, unverified label), baseline (total/rw/math, date, source), targets (1590/790/800/1580/1600), capacity_scenario (A8/B6/C5/custom minutes), timezone/day.
- Day context: program_day (1-19), phase, anchor skills (math/rw), desmos lesson, checkpoint flag, optional verified test-date delta.
- Gate state: last gate result (day8/day15/day18), active contingency pack (C1-C7/none), overdue gate.
- Error state: open tribunal items by type/domain/skill, overdue re-quizzes, weakness scores.
- SRS state: due vocab count, due topic/skill reviews, overdue count.
- Quota/ledger state: today's block runs, minutes spent, Q answered, hard-ratio, grammar count, IELTS minutes, sleep/recovery flag.
- Content availability: question pack inventory by domain/difficulty/type/source; external CB-QB availability is a manual/logged capability flag, not assumed.

### State model
- `scheduler_state`: `idle | block_active | block_paused | block_complete | day_complete | recovery_required | gate_required`.
- One active block at a time. Block has `id, kind, planned_min, planned_q, success_criteria, anchor_skill_ids, starts_at, ends_at, actual_min, actual_q, status`.
- Resume pointer: active block + in-block cursor (question index / timer remaining / lesson section).

### Output (single "next action")
```ts
type NextAction = {
  day: number;
  blockId: string;
  kind: 'warmup'|'lesson'|'hard_drill'|'grammar'|'mixed'|'tribunal'|'vocab'|'ielts_dose'|'checkpoint'|'review'|'taper';
  title: string;
  why: string;                 // evidence: gate/SRS/error/quota
  durationMin: number;
  quota: { items?: number; hardMin?: number; terms?: number };
  successCriteria: string[];   // measurable
  route: string;               // deep link into existing 22-route IA where possible
  inputs: { errorIds?: string[]; skillIds?: string[]; dueCount?: number };
  fallback?: NextAction;       // if primary unavailable (e.g. no CB QB logged)
};
```

### Deterministic priority order
1. **Gate required / overdue** (day 1 baseline diagnostic, day 8 checkpoint, day 15 checkpoint, day 18 dress/gate) unless explicitly deferred with logged reason.
2. **Active contingency pack** (C1-C7) overrides normal block mix until exit condition met.
3. **Open tribunal re-quizzes due** (error loop closure before new volume).
4. **Due SRS reviews** (cap by timebox; overdue first).
5. **Day plan core blocks** in order: warm-up -> math anchor lesson -> RW anchor lesson -> hard drill -> grammar -> mixed timed -> tribunal -> vocab -> IELTS dose -> evening quick check.
6. **Recovery mode** when capacity/sleep/missed-day flag set: protected-core subset only.

No UI chooses a different next action except by calling scheduler with an explicit user command (skip/defer/swap) that is logged.

## 3) Unified skill graph (L1, D4)

### Node types
- `skill_node`: {id, subject:SAT_Math|SAT_RW|IELTS, domain, skill, description, prerequisites[], difficulty_band, tags[]}
- `content_unit`: lesson/question/drill/vocab/collocation/desmos/IELTS_action linked to skill_node ids.
- `exam_mapping`: maps node to exam-specific surface (SAT domain/skill; IELTS module/criterion).

### Records
- `skill_state` (per user, local): mastery_state, reps, accuracy_rolling, hard_accuracy, last_seen, next_due, error_pressure, evidence_count.
- `attempt_record`: question/item id, node ids, answer, correct, confidence, time_ms, error_type, source (app/internal|cb_qb_external|bluebook|manual), difficulty.
- `assessment_record`: exam-specific (SAT mock section/module score; IELTS criterion/band) with provenance.

### Rule
SAT and IELTS share nodes where transfer is real (grammar/conventions, evidence, vocabulary, pacing, graph/data interpretation). Exam-specific wrappers differ only in assessment format.

## 4) Error loop (L3)

### Capture (on every wrong/guess/timeout)
Create `error_event`:
- `error_type`: conceptual | procedural | misread | pacing | guessing
- `skill_node_id`, `content_id`, `source`
- `cause` (short text), `chosen_answer`, `correct_answer`
- `correction_rule` (short imperative)
- `next_requiz_at` (spaced), `status=open`

### Tribunal block (fixed daily)
1. Select top open errors by weakness score (impact * recency * frequency * difficulty).
2. User records/confirm cause + correction rule.
3. Generate re-quiz set: same skill, different surface, hard or equivalent.
4. Exit rule: item closes only after **2 clean solves on 2 different rungs/days** at hard/equivalent difficulty. Miss resets streak.
5. Metrics: tribunal queue size, clear rate, recurrence rate by error_type.

## 5) Metrics, readiness, gates (D5, D6)

### Core metrics (all decomposed)
- Volume: minutes, Q answered, hard Q, grammar Q, vocab terms introduced, reviews due/done, IELTS minutes by module.
- Quality: accuracy overall/by domain/by difficulty, hard accuracy, timed accuracy, error recurrence.
- SRS: due, done, overdue, lapse rate.
- Readiness: baseline, latest evidence, projected range (labeled estimate), confidence (low/med/high by sample size).
- IELTS byproduct: minutes + evidence items by Listening/Reading/Writing/Speaking; band estimates labeled self/official.

### Gate definitions
- **Day 1 Baseline Diagnostic** (required): establishes baseline_total/rw/math; no pass/fail gate except completion. If absent, all quotas use conservative default and UI shows blocking warning.
- **Day 8 Checkpoint** (protected): Bluebook/adaptive full test preferred. Pass bands per SAT score-rules (Table 7): >=1400 continue; 1300-1399 C1; 1200-1299 C2; <1200 C3. Also track RW/Math minima.
- **Day 15 Checkpoint** (protected): >=1500 C5 ahead/normal; 1400-1499 C1; 1300-1399 C2; <1300 C4.
- **Day 18 Final Gate/Dress**: >=1560 proceed taper; 1500-1559 pacing/formula; <1560 **C7 Final Pacing + Execution Lock** (new, resolves D2).

### Gate runner behavior
- Each gate creates immutable `gate_run` (inputs, source, scores, timestamp, decision, contingency applied).
- Missed gate => `gate_required` state; scheduler blocks normal progression until completed or explicitly deferred with reason.
- Contingency application is one-tap but previewed (shows what changes) and logged.

## 6) IELTS byproduct integration (D1, D5)

- Existing 2.0 IELTS missions/actions remain as content records; no deletion.
- Scheduler maps them to daily IELTS dose blocks (30 min standard; longer on day 12/16/18/19 as specified).
- Byproduct credit rules:
  - Reading/Writing/Grammar/Desmos work credits IELTS Reading/Writing/Language where skill tags overlap.
  - Vocab/collocation credits lexical resource.
  - Listening/speaking blocks credit IELTS Listening/Speaking only when performed.
- Day 12 is a dedicated IELTS mock/assessment block but still inside unified day plan (not a parallel track).
- Assessments: manual/provisional bands stored with `source=self|external|official_mock`, `evaluator`, rubric criteria scores.

## 7) Safety / compatibility constraints (D7)

- Schema v5 additive only; no destructive migration. v1-v4 import continues.
- Existing routes remain valid; new routes additive.
- Existing 2.0 tasks/missions/attempts/SRS/mastery/IELTS records remain readable.
- No network dependency in core loop; external CB/IELTS resources are links/logged sessions.

## 8) Observability

Local structured logs/events (no cloud): scheduler decisions, gate runs, contingency switches, import/reset actions, content-pack loads, migration/backup outcomes. User-visible audit log in Data/Inspect.
