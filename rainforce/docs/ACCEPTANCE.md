# Acceptance test record

Run `./scripts/test.sh` in this directory. The script starts an isolated local server with a temporary SQLite database and removes the test database afterward.

The smoke suite checks:

1. Browser JavaScript syntax.
2. API health response and content counts: 26 topics, 67 original questions (including six numeric-response Math items), 380 vocabulary items.
3. Nineteen days; Math and Reading & Writing anchor tasks on every day; exactly 20 new vocabulary words per day.
4. Day 8 and Day 15 SAT mock checkpoints; Day 12 external IELTS full mock; Day 19 light taper; no IELTS work on protected SAT checkpoint days.
5. Question answer data: four choices and a valid answer index for every multiple-choice item; numeric-response questions accept numbers and simple fractions.
6. Task completion writes to SQLite.
7. Multiple-choice and numeric-response attempts, revision ratings, and grouped accuracy evidence persist.
8. Vocabulary review ratings persist.
9. Settings and SAT mock score entries persist.
10. Eight IELTS pillars, all 64 unique action references, module lesson data, and approved free/paid resource labels are supplied.
11. Generated targeted drills, the recovery endpoint, carryover UI, and weakness-ranked analytics are absent.
12. Additive v1 → v2 → v3 migration preserves SAT task completion and retires old drill rows without transferring their completion state.
13. IELTS assessment CRUD validates manual 0–9 half-band scores, raw Listening/Reading counts, optional writing/speaking criteria, and a separate full-mock overall band.
14. Resource URLs, book/edition, test number, section/part, and planned/completed/reviewed states persist; planned records can later receive scores. Essay/audio/transcript payloads are rejected.
15. Restart the local service and confirm previous task, settings, attempts, mock result, and IELTS assessment history survive.
16. Version 2 JSON backup exports and restores SAT and IELTS records, component scores, criteria, and references; legacy version 1 SAT backups remain importable without deleting current IELTS records.
17. Direct deep-route loading returns the SPA shell.
18. Explicit reset clears progress and IELTS assessment history while preserving the curriculum; 2.1: baselines (factual diagnostics) also survive reset, while the error log and practice ledger are cleared as progress.

## 2.1 gates (Rainforce 2.1)

19. Dual-outcome overview computed only from real rows: SAT and IELTS targets vs latest recorded evidence, gaps null-safe, days remaining from user-entered dates, honest note included.
20. User-entered baselines (SAT 200-800/400-1600 with sum validation; IELTS 0-9 half bands; required source note); never fabricated; preserved by reset; v3 imports preserve them; backup v4 carries them.
21. Settings accept the IELTS target band (0-9 half bands) and IELTS exam date with validation.
22. Shared-skills crosswalk: eight skills, every mapped SAT topic and IELTS action exists; evidence reacts only to real attempts/mission completion; coverage both/sat-only/ielts-only/none.
23. Official IELTS band rounding rule (average, .25 up to half, .75 up to whole) implemented display-only, unit-tested against official examples; band notes paraphrased with attribution.
24. Day-block template served per day (standard day 240 minutes; all six special days at or below 240 minutes), planned volume derived in code.
25. Volume ledger: user-logged external practice sets (source/subject/items/correct/minutes) with validation; planned vs delivered per program day; nothing fabricated.
26. Error log v2: wrong attempts auto-captured (confidence retained); five-category taxonomy; one-line lesson; exit rule = two consecutive clean re-quizzes on the ladder; cleared entries retained as history; tribunal orders confident-wrong first.
27. Checkpoint gates evaluated from real mock/band records (pending until data exists); contingencies C1-C6 activate/deactivate into the campaign row (content swaps only).
28. Day-19 verdict: mock trajectory with baseline deltas, volume delivered vs planned, error clear rate, IELTS picture with suggested overall, residual weak spots, cycle decision - all real-or-null.
29. Schema v5 additive with .pre-2.1.bak safety copy; four official mock slots (Day 1 baseline, Day 8, Day 15, Day 18); day dates derive from the campaign start.
30. Backup format v4 (superset) with v1/v2/v3/v4 imports; collocation deck (95 items, kind column) joins the SRS engine without duplicating words.

## Manual tests still required on the learner's desktop

The application build and automated acceptance suite run with Bun, including Bun's SQLite driver. The suite does not require a Node.js server or Node.js SQLite compatibility path. The destination Omarchy desktop is not accessible from this build environment, so the user-level systemd service and browser must still be smoke-tested on that machine. After installation, verify login startup, browser bookmark launch, dark/light appearance, narrow-window behavior, keyboard navigation, screen-reader labels, and browser-specific service-worker behavior. These cannot be marked as tested here.
