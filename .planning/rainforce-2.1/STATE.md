# STATE — Rainforce 2.1 planning engagement

## Phase tracker

| Phase | Status | Completion notes |
|---|---|---|
| P0 — Setup (state file, clone verification) | done | STATE.md created 2026-12-11. Clone verified: detached HEAD at bb28034 (origin si-priam/reinforce), package 2.0.0, schema v4 (read-only live DB confirms), test script/CI/docs present. |
| P1 — Repository audit (read-only) | done | Subsystems audited with evidence paths (plan/learning/practice/sessions/revision/analytics/IELTS/resources/backup/routes/UI/schema/migrations/tests/security). D1-D10 seeded+confirmed. Skills audit drafted. findings.md seeded. Question bank counted (67; 6 SPR). Vocab raw lines 761 (reconcile in P3). |
| P2 — Independent research | done | research.md created with 9 CB official URLs, 4 IELTS official URLs, 6 learning-science sources (LS4-LS6 used conservatively). Key facts: SAT 2 sections/2 modules each/adaptive, 98Q/134min (CB1); Bluebook has full-length practice but count not stated on page (Q5 open) (CB2); paper bundles 4,5,6,7,8,9,10,11 nonadaptive (CB4); QB filterable by domain/skill/difficulty (CB6); Dec 2026 SAT date is Dec 5 not Dec 26 (CB8). IELTS overall rounded to nearest whole/half band average of 4 skills (IE1/IE4). |
| P3 — Reconcile and recompute | done | discrepancies.md resolved/proposed for D1-D10. volume_ledger.md recomputed by script (8221 min / 137.02 h; std 475 min matches; 8/6/5h scenarios; baseline gap/day table). decisions.md records D-001..D-004 and Appendix B Q1-Q8 as needs-decision with labeled defaults. |
| P4 — Unified architecture design | done | architecture.md defines scheduler contract, skill graph, error loop, metrics/gates, IELTS dose rules. |
| P5 — Campaign and curriculum design | done | campaign_spec.md defines 19-day calendar, quotas (8/6/5h), gates, C1-C7, baseline rule, IELTS byproduct. |
| P6 — Data, migration, and safety plan | done | data_model.md defines additive v5, backup v4 superset import v1-v4, reset/migration safety. |
| P7 — UX for active focus | done | ui_spec.md defines Next Action card, block runner, gate UX, reuse of 22-route IA. |
| P8 — Implementation roadmap | done | roadmap.md + test_plan.md define B1-B8 slices and verification. |
| P9 — Quality assurance | done | quality_gates.md scored 28/30, no dimension <2. |
| P10 — Final report | done | Stand-alone report written to /home/dhh/firstmate/data/rainforce-21-plan/report.md. |

## Captain steering (2026-12-11)
- 001.msg acked/moved to handled. Captain order: finish P2-P10 at best speed keeping prompt exit gates honest (quality bar, not ceremony). After package complete and scored, continue into implementing upgrade per roadmap, deliver as pushed branch + open PR on origin (`fm/rainforce-21-plan`). Verification pipeline waived; before push run repo's own fast acceptance script (`rainforce/scripts/test.sh`) once quietly as part of building correctly, fix anything it catches, push, open PR, report full PR URL in a done line. Do not merge, do not release.
- This authorizes implementation AFTER planning package is complete/scored.

## Pinned facts

- Engagement: plan-only. No application code/schema/migration/dependency/toolchain changes. No branches/commits beyond scratch worktree commits/tags/pushes/PRs. No database or learner-data writes.
- Worktree (disposable): `/home/dhh/.treehouse/reinforce-a61e4a/1/reinforce` (detached HEAD on `main` content). GitHub origin: `https://github.com/si-priam/reinforce`. Latest observed commit: `bb28034` "Merge pull request #4 from si-priam/feat/rainforce-2.0" (2026-12-09). `rainforce/package.json` version: `2.0.0` (to re-verify in P1).
- Prompt (binding contract): `/home/dhh/Projects/I  Desktop/II  v2/Rainforce_2.1_Planning_Master_Prompt.md` (v2.0, 669 lines). PDF: `/home/dhh/Projects/I  Desktop/II  v2/Rainforce_19Day_LimitPush_Program.pdf`. PDF text extraction (read-only reference): `/tmp/opencode/rainforce/limit-push.txt` (51252 bytes, 2026-12-11).
- Approved execution context (not binding over prompt): `/home/dhh/.opencode/plan/rainforce-2.1-upgrade-plan.md`.
- Read-only reference install (NEVER mutate): `/home/dhh/.local/opt/rainforce` (extracted release tarball, not git). Live learner DB (NEVER mutate/query-write): `/home/dhh/.local/share/rainforce/rainforce.sqlite` (schema v4, per brief; re-verify read-only). `rainforce.service` running (per brief) — do not touch.
- Engine campaign (per prompt §3.2, to re-verify in P1): start 2026-12-07, deadline 2026-12-26, dailyTargetHours 8, target 1590 (RW 790, Math 800), acceptable 1580, stretch 1600; 19 days, checkpoints days 8 and 15 only in engine.
- Volume-ledger deltas pre-computed from PDF text (to re-verify in P1/P3): standard day 475 min ✅; day1=379, day8/15=399 (not 415), day12=355, day18=344, day19=170 => 8221 min = 137.0 h (not ~146 h). Item totals per PDF tables sum ~2275 by mixed counting (not ~2077) — counting rule to be fixed in P3.
- Precedence: D1 SAT owns calendar > D2 19-day frame fixed > D3 one unified system > D4 specialized through data > D5 no silent failure > D6 honesty structural > D7 local-first additive-only proven stack > D8 architecture before interface. Contradiction resolution: task_plan.md > STATE.md > evidence files.

## Canonical decisions

- (none yet — decisions recorded in decisions.md)

## Open questions

| # | Question | Owner | Needed evidence | Blocks phase? |
|---|---|---|---|---|
| Q1 | Real baseline SAT full-length score (and section splits)? If none, day-1 baseline mandatory and quotas derived from it. | Captain | User answer | No (P1-P3) |
| Q2 | Real IELTS component baseline bands? | Captain | User answer | No |
| Q3 | Can ~8 focused h/day be protected for 19 days? Which reduced scenario to pre-compute (6 h / 5 h)? | Captain | User answer | No |
| Q4 | SAT admission ticket confirms 2026-12-26? Public CB 2026-27 calendar lists Dec 5, 2026 / Mar 6, 2027 (not Dec 26). Frame re-anchors to verified date. | Captain | Admission ticket / official confirmation | No |
| Q5 | How many full-length adaptive Bluebook practice tests available on learner account? Decides 4-mock vs 2-checkpoint calendar. | Captain / research | Bluebook account + official CB source | P2/P5 (design needs assumption flag) |
| Q6 | External assessor available for IELTS Writing/Speaking, or self-assessed (labeled)? | Captain | User answer | No |
| Q7 | Confirm folding 2.0 parallel IELTS mission track into byproduct doses (all existing IELTS records preserved). | Captain | User confirmation | No |
| Q8 | Confirm additive-only schema v5 (no destructive migrations). | Captain | User confirmation | No |

## Next action

- Planning package complete. Captain 001.msg authorized implementation: implemented v5 additive migration/backup-v4/next-action endpoint/UI surfacing, ran `rainforce/scripts/test.sh` (PASS), then push branch and open PR.


## Resume log

- 2026-12-11: P0-P10 package complete. Captain 001.msg acked (implement+push PR, no merge/release). Implemented minimal 2.1 foundation (v5 additive migration, backup v4 superset import, next-action API/bootstrap field, Overview/Plan next-action card, schema copy updates). test.sh PASS. PR #6 opened.
- 2026-12-11: Captain 003.msg acked: merge PR after green checks, cut GitHub release v2.1.0 (tag/notes/assets+sha256), then done with release URL. No local install/live DB mutation.
