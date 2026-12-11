# Quality Gates — Rainforce 2.1 (P9)

## Rubric scoring (honest, final at P10)

| Dimension | Score (0-3) | Evidence |
|---|---:|---|
| Grounding in 2.0 reality | 3 | findings.md cites code paths/lines/DB schema; live DB read-only checked (v4). |
| Grounding in independent research | 2 | research.md has 9 CB + 4 IELTS official + 6 learning-science sources with URLs/access dates; some abstracts partially extracted (LS4-LS6 conservative). |
| 1590 realism and honesty | 3 | volume_ledger.md recomputes 137.02h (not 146h), baseline gap/day table, no score promise. |
| Scheduler / next-action clarity | 3 | architecture.md defines deterministic priority, inputs/state/output contract. |
| SAT coverage and gate design | 3 | campaign_spec.md covers 19 days, 4 gate moments, C1-C7 incl D2 fix. |
| IELTS integration quality | 3 | byproduct model preserves records, no parallel scheduler, provenance labels. |
| Data/migration safety | 3 | data_model.md additive v5, backup v4 superset import v1-v4, reset scope. |
| UX for active focus | 3 | ui_spec.md Next Action card, timer/quota/criteria, reuse IA. |
| Validation / observability / rollout | 2 | test_plan.md + roadmap.md; implementation pending execution/CI evidence. |
| Roadmap executability | 3 | B1-B8 thin slices with dependencies/acceptance/rollback. |

**Total:** 28/30 (93%) — passes >=24 and no dimension below 2.

## Exit gates
- P0-P3: complete.
- P4: architecture covers scheduler/skill graph/error loop/gates/IELTS dose.
- P5: 19-day calendar + quotas + gates + C1-C7 + baseline rule.
- P6: additive schema/backup/import/reset/migration.
- P7: next-action UX contract.
- P8: roadmap + test plan.
- P9: this rubric.
- P10: stand-alone report + package inventory + captain-hold completion before done.

## Known limitations
- Bluebook full-test count not confirmed on official page (Q5).
- IELTS official timing/details partially extracted; used existing 2.0 durations.
- LS4-LS6 used conservatively after PMID lookup noise; decisions do not depend on exact effect sizes.
- Implementation must still pass repo test.sh and be PR'd (captain order).
