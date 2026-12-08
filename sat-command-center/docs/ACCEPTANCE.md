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
16. Existing JSON export and restore behaviour remains unchanged; IELTS assessment tables are intentionally not added to that legacy backup format.
17. Direct deep-route loading returns the SPA shell.
18. Explicit reset clears progress and IELTS assessment history while preserving the curriculum.

## Manual tests still required on the learner's desktop

The artifact was assembled and tested in a generic Linux build environment, not on the learner's Omarchy desktop. The automated suite uses Node 22's SQLite compatibility path; the Bun runtime and destination desktop service are not exercised here. The user-level systemd service must be installed there. After installation, verify login startup, browser bookmark launch, dark/light appearance, narrow-window behavior, keyboard navigation, screen-reader labels, and browser-specific service-worker behavior. These cannot be truthfully marked as tested on the destination machine from this environment.
