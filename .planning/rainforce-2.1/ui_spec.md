# UX for Active Focus — Rainforce 2.1 (P7)

Date: 2026-12-11. Principle: one clear next action, no hunting. Reuse 22-route IA; add panels/routes only additively.

## 1) UX contract (must-haves)

Every primary screen answers: **what now / why / how long / what quota / what done means / what next**.

- Single **Next Action** card on Overview and Plan.
- Timer + quota + success criteria visible during active block.
- No mid-block notification/toast except timer end or critical error.
- One-tap actions: Start, Pause/Resume, Complete, Log Miss, Open Tribunal, Apply Contingency (preview+confirm).
- Deep links land in correct context (block, question, lesson, tribunal item).

## 2) Screen map (reuse existing IA)

| Route | 2.1 role | Key additions |
|---|---|---|
| `/` Overview | Mission control | Next Action card; today's quota progress; gate alert; baseline gap; due SRS/tribunal counts. |
| `/plan` | Day plan | Day blocks with status (pending/active/done/skipped); capacity scenario selector; protected-core badge; "why this block". |
| `/plan/day/:n` | Day detail | Block list + evidence log for day; reschedule/skip with reason. |
| `/sat` | SAT workspace | Readiness/gap panel; checkpoint history; weak domains. |
| `/practice` | Practice launcher | Default launches scheduler-selected block; manual mode secondary. |
| `/practice/session/:id` | Session runner | Timer, item count, hard/medium label, confidence capture, submit. |
| `/review` | Revision hub | Due SRS + tribunal queue + upcoming. |
| `/review/vocab` | Vocab SRS | word/collocation kind filter; due count; interval preview. |
| `/review/errors` | Error tribunal | 5-type cause capture, correction rule, re-quiz queue, clear/recurrence stats. |
| `/analytics` | Progress | decomposed metrics (no blended total), trend, readiness range, honesty labels. |
| `/mocks` | Gates/mocks | baseline/checkpoint/dress records; gate decision; contingency preview/apply log. |
| `/ielts` | IELTS byproduct | dose schedule, byproduct minutes, assessment records (provisional labels). |
| `/data` | Backup/inspect | backup v4 export/import, inspect includes v5 tables. |
| `/settings` | Setup | baseline entry, capacity scenario, deadline (unverified badge), targets. |

No new top-level nav required; use existing routes/panels.

## 3) Next Action card (component contract)

Fields: block title, kind badge, why (evidence), `MM:SS planned`, quota (`N items / hard% / terms`), success criteria checklist, primary CTA (`Start`/`Resume`), secondary (`Defer with reason`), fallback CTA when dependency missing.

States: ready, active, paused, blocked (gate required), recovery (C6), completed.

## 4) Block runner behavior

- Start creates/opens `block_run`.
- Timer counts down; overtime allowed but logged.
- For question blocks: show progress `x/N`, difficulty/source label, confidence prompt on submit.
- For tribunal: require error_type + cause + correction rule before "schedule re-quiz".
- Completion requires success-criteria acknowledgement (or explicit partial with reason).
- On completion scheduler returns next action; UI shows it but does not auto-navigate mid-focus.

## 5) Gate UX

- Gate card appears when due/overdue with "Run gate" CTA.
- Before run: show checklist (Bluebook ready, timer, quiet). 
- After run: score entry form (total/RW/Math/source/screenshot note) -> decision banner (pass band / contingency). 
- Contingency preview lists exact block changes for next 2 days; Apply logs `gate_runs` + activates pack.

## 6) Empty/loading/error states

- No baseline: blocking card "Run Day 1 baseline diagnostic" (not generic empty).
- No CB QB hard supply: show "Log external QB session" action + original fallback.
- Missing Bluebook test: allow "section simulation" with label `non-adaptive simulation`.
- Import/reset: explicit confirmation, backup reminder.

## 7) Accessibility / focus

- Keyboard operable (existing shortcuts preserved).
- Visible focus, semantic labels for timer/quota/progress.
- `prefers-reduced-motion` respected.
- No surprise sounds/animations during block.

## 8) Copy rules (D6)

- Use "projected/estimated" for model outputs; "recorded" for actual scores.
- Label sources: Bluebook, CB Question Bank (external), original app item, self-assessed IELTS.
- Never show "on track for 1590" without baseline+evidence age.
