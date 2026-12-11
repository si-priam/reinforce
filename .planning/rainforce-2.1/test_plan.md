# Test Plan — Rainforce 2.1 (P8)

## Automated (scripts/test.ts / test.sh)
- Build + type-safe bundle.
- Legacy DB migration fixture: v1/v2/v3/v4 DB opens under v5, data preserved, WAL ok, integrity_check ok.
- Backup export v4 includes v5 tables; import v1-v3/v4 round-trip.
- Reset clears v5 user-record tables; content remains.
- Scheduler unit cases: day1 baseline required; day8 gate required; tribunal due overrides normal block; C6 recovery; C7 day18 below 1560.
- Error loop: wrong answer creates error_event; re-quiz closes after 2 clean solves on different rungs.
- Volume ledger arithmetic: totals match volume_ledger.md constants.

## Manual smoke (local)
- Start app, confirm Overview shows Next Action.
- Enter baseline -> gate/plan updates.
- Run practice block, miss item -> tribunal item appears.
- Export/import backup; inspect counts unchanged.
- Existing 2.0 routes still load.

## Acceptance criteria
- No regression in existing test.sh.
- No destructive migration.
- Next action always present.
- Gate decisions deterministic and logged.
