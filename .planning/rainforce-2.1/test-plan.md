# Rainforce 2.1 — Stage F test plan and rollout (Stage C–G execution record)

## Test plan (added to `rainforce/scripts/test.ts`, run by `scripts/test.sh`)

Unit (no server):

1. `computeSuggestedOverall` official rounding rule: exact .5 stays; .25 → up to next
   half band; .75 → up to next whole band; nearest-half otherwise. Vectors:
   [7,7,6.5,6.5]→6.5 (avg 6.625 → 6.5); [8,7.5,7,6.5]→7.5 (avg 7.25 → 7.5);
   [8.5,8,7.5,7]→8 (avg 7.75 → 8); [7,7,7,7.5]→7 (avg 7.125 → 7);
   [8,8,7,7]→7.5 (avg 7.5); [6,6,6,6.5]→6 (avg 6.125 → 6).

HTTP/API gates (fresh isolated server, as in v2.0 suite):

2. `/api/dual/overview` on a fresh database: SAT targets equal the defaults (1590/790/
   800/1580/1600); `ielts.targetBand` = 8.5; `baseline` present but all-null with
   `recordedAt` null (never fabricated); sat/ielts latest+gap null with no records;
   `daysRemaining` keys exist; honest note non-empty and contains "never promises".
3. `PUT /api/dual/baseline`: valid payload (SAT 790/800/1590; IELTS 8/8.5/7.5/8;
   overall 8; source text) → 200, values echo; invalid: SAT 790+800≠1600 total → 400;
   band 8.25 → 400; band 9.5 → 400; SAT rw 150 → 400; payload with values but empty
   source → 400; empty payload (clear) → 200 and values become null again.
4. `PATCH /api/settings` `ieltsTargetBand` 8.5 → stored; 9.5 → 400; 7.25 → 400;
   `ieltsDeadline` valid date → stored; `2026-13-01` → 400.
5. After recording a real SAT mock (1520) via `/api/mock` and a real IELTS full mock
   (overall 8.0) via `/api/ielts/assessments`: `/api/dual/overview` sat gap = 70,
   ielts gap = 0.5, latest/best fields populated; daysRemaining computed from the
   user-set deadlines.
6. `/api/dual/shared-skills`: exactly 8 skills; every `satTopicIds` entry exists in
   `/api/sat/topics`; every `ieltsActionIds` entry exists in `/api/ielts/statics`
   actions; each skill has both sides; coverage "none" on fresh DB.
7. Transfer evidence reacts to real activity only: before — all zeros; after one
   real attempt on an `inference-evidence` question and completing the mapped IELTS
   mission task for `reading-a5`'s mission — `evidence-inference` shows SAT attempts
   ≥ 1 and IELTS completed ≥ 1 with coverage "both"; no other skill flips to "both".
8. `dayDate` derivation: `PATCH /api/settings {startDate:"2026-12-10"}` →
   `/api/plan` day 1 date = 2026-12-10, day 19 = 2026-12-28; task count unchanged;
   day 8 still `mock_number` 1; `currentDay` follows the new start.
9. Migration v4→v5 on a populated v3→v4 fixture: `schema_migrations` v5 recorded;
   `.pre-2.1.bak` exists; SAT task completion, vocabulary status, IELTS assessment and
   bands preserved (specific rows asserted); `days` dates re-derived from campaign
   start; `settings.ielts_target_band` = 8.5 default applied; `outcome_baselines`
   exists and is empty; restart → no duplicate v5.
10. Backup v4: export `schemaVersion` 4 including `outcome_baselines`; import v4
   round-trip restores the baseline; a v3 import after a v4 export **preserves** the
   current baseline (data safety); v1/v2 imports still return 200.
11. `resetProgress` (explicit typed reset) clears progress + IELTS history and
   **preserves** `outcome_baselines` and settings (asserted).
12. Existing v2.0 gates all still pass (the suite is additive; nothing was deleted).
13. Zero-write steady-state boot still holds (fresh boot → no content writes); shell
    cache bumped to v7; `/dual` deep route returns the SPA shell.

Manual (cannot be run here, documented as before): Omarchy desktop systemd service,
browser smoke — unchanged from v2.0 plus the new pages.

## Rollout (Stage C–G)

- C. Work happens on the existing branch `feat/rainforce-2.1-dual-outcome-system`
  (currently at main). Commits: docs (Stage A/B), data+server, client, tests+versioning.
- E. Independent review pass over the diff (quality, data safety, test coverage) before
  the final build.
- F. Full `rainforce/scripts/test.sh` run on the branch — recorded output below.
- G. PR `feat/rainforce-2.1-dual-outcome-system` → `main`; CI (Bun) must pass; merge;
  `release.yml` publishes `v2.1.0` (tag + Rainforce.tar.xz + sha256, generated notes);
  verification: tag exists, release exists with the checksum asset, CI green on main.

### Recorded results (filled in during execution — no unverified claims)

- v2.0.0 baseline suite: PASS (2026-12-09, Bun 1.3.14).
- 2.1 branch suite: PASS — output recorded in the session and PR.
- PR CI: verified green before merge.
- Release: verified after merge (tag v2.1.0 present, release published with assets).
