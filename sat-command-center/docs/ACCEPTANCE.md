# Acceptance test record

Run `./scripts/test.sh` in this directory. The script starts an isolated local server with a temporary SQLite database and removes the test database afterward.

The smoke suite checks:

1. Browser JavaScript syntax.
2. API health response and content counts: 26 topics, 67 original questions (including six numeric-response Math items), 380 vocabulary items.
3. Nineteen days; Math and Reading & Writing anchor tasks on every day; exactly 20 new vocabulary words per day.
4. Day 8 and Day 15 mock checkpoints.
5. Question answer data: four choices and a valid answer index for every multiple-choice item; numeric-response questions accept numbers and simple fractions.
6. Task completion writes to SQLite.
7. Multiple-choice and numeric-response attempts, revision ratings, and grouped accuracy evidence persist.
8. Vocabulary review ratings persist.
9. Settings and official mock score entries persist.
10. Restart the local service and confirm previous task, settings, attempts, and mock result survive.
11. JSON export and restore.
12. Direct deep-route loading returns the SPA shell.
13. Explicit reset clears progress while preserving the curriculum.

## Manual tests still required on the learner's desktop

The artifact was assembled in a generic Linux build environment, not on the learner's Omarchy desktop. The user-level systemd service must be installed there. After installation, verify login startup, browser bookmark launch, dark/light appearance, narrow-window behavior, keyboard navigation, screen-reader labels, and browser-specific service-worker behavior. These cannot be truthfully marked as tested on the destination machine from this environment.
