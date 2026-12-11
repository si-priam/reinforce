# Rainforce Unified Study System

A private, local-first Rainforce SAT + IELTS Academic learning application. It keeps SAT and IELTS Academic in one application, with guided IELTS lessons, fixed missions, official/partner external practice links, resource references, and manual assessment tracking alongside the existing SAT curriculum, vocabulary, revision, analytics, and local persistence. Version 2.1.1 is a data-only calendar re-anchor on the 2.x multi-page, multi-workspace system (22-route IA with SAT and IELTS workspaces, server-side practice/exam sessions, adaptive vocabulary spacing, FTS search, decomposed analytics, and a data inspector) — with every existing study record preserved.

## What is new in 2.1.1

- Data-only calendar re-anchor: campaign start moved to 2026-12-12 (today), SAT appointment/deadline to 2026-12-31, IELTS appointment to 2027-01-04; day numbers, phases, checkpoints, and block structure unchanged.

## What is included (2.0 highlights first)

- **Multi-page application:** Overview, Plan (timeline + day detail + task drawer), SAT workspace (topic grids, lessons with on-page completion, Desmos mini-course, progress), IELTS workspace (modules, missions, assessment tracker, band history), Practice (library + session runner), Examination Center, Revision (hub, vocabulary deck, mistake library), Analytics (trend, weakness, pace, mocks, attempt history), Resources, Data, and Settings. Command palette: Ctrl+K. Light and dark themes.
- **Server-side sessions:** practice and exam sessions persist on the server — a reload resumes where you stopped; examination timing is validated server-side; results reveal only after submit.
- **Performance:** versioned content packs make steady-state boots write-free; the application shell loads a ~5 KB bootstrap instead of the former 211 KB payload.
- **Data architecture:** SQLite schema v4 (additive) with a pre-upgrade safety copy `rainforce.sqlite.pre-2.0.bak`; backup format v3 (superset; imports v1/v2/v3).
- **19-day plan:** two section anchors every day, 20 new vocabulary words daily, revision, and no clock-based appointments.
- **Two lesson pages per topic:** Foundation + Intermediate, then Advanced + Complete Revision. All four official Math and all four Reading & Writing domains are represented.
- **Desmos mini-course:** nine small lessons from interface basics to functions, intersections, inequalities, transformations, regression, and calculator decisions.
- **Practice:** Learning Mode with staged hints and feedback; Examination Mode with one original-question module at a time. The module simulator uses 27 R&W questions / 32 minutes or 22 Math questions / 35 minutes, allows flagging and returning within the module, and reveals answers only after submission. It is not a replacement for Bluebook and does not model adaptive routing.
- **SAT mock checkpoints:** Day 8 and Day 15 link to College Board's Bluebook practice; the app stores section scores entered from the official report.
- **IELTS Academic integration:** Listening, Academic Reading, Writing Task 1/2, and Speaking lessons are shown inside Rainforce. Authentic test responses happen on approved external resources, Cambridge material, paper, or with an assessor. The app stores only source references, manually entered bands, optional criteria, raw Listening/Reading correct counts, and feedback.
- **Separate score scales:** SAT mock records remain on the 200–800 section scale; IELTS records remain on the 0–9 band scale. They are never combined.
- **One fixed calendar:** Day 2 starts the current sequence. SAT checkpoint dates and the December 18 external IELTS full mock remain fixed; past missions are not carried forward or dynamically regenerated.
- **Progress:** task completion, question attempts, topic status, spaced-revision queue, vocabulary retrieval, and mock history.
- **Persistence:** SQLite is the source of truth. Browser storage is not used as the primary database. The last route and selected day are saved to SQLite.
- **Privacy:** no account, cloud sync, analytics trackers, ads, or third-party runtime APIs. External learning resources open only when selected.

## Important date note

The learner reports **December 31, 2026** as the SAT appointment and **January 4, 2027** as the IELTS Academic appointment. These are learner-reported dates, not independently verified bookings. The SAT application keeps December 31 as an editable planning deadline. College Board's public 2026–27 SAT weekend calendar lists **December 5, 2026**, then **March 6, 2027**; it does not list December 31. The date in the app is not represented as independently verified. Confirm the special appointment with the responsible college authority.

The preparation dates are December 12–30 inclusive. Day 8 is December 19; Day 15 is December 26; Day 19 is December 30.

## Requirements

- Omarchy Linux / Arch-based Linux, or another Linux desktop.
- Bun 1.2 or newer.
- systemd user session.
- A modern desktop browser.

The server binds to `127.0.0.1` only, on port `4173` by default. It is not exposed to the LAN.

## One-command install on supported Linux desktops

Run this single command from a terminal in your logged-in Omarchy desktop session:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/reinforce/main/scripts/install.sh | bash
```

The release installer at `scripts/install.sh` downloads and verifies the latest Rainforce archive from `si-priam/reinforce`, builds the app, installs and enables a user-level systemd service, starts it, checks the local health endpoint, and opens the app in your browser when `xdg-open` is available. It installs Bun into your user account when needed. It does not use `sudo`, create a cloud account, or expose the app outside `127.0.0.1`.

Open **http://127.0.0.1:4173**. Add the address as a bookmark or New Tab shortcut. The same command can be rerun later to update the application; your SQLite database is stored separately and is not reset. To completely remove Rainforce and its stored study data, use the repository-level uninstaller shown in the root README.

For a local/source install from a cloned repository, install Bun and run `./scripts/install-from-source.sh` from the `rainforce/` directory.

The service starts automatically when your user session starts. The installer does not enable lingering or expose the app to the network. The installed application is at `~/.local/opt/rainforce`; the SQLite database is at `~/.local/share/rainforce/rainforce.sqlite`. The installer detects and migrates the database from the previous application installation, verifies the copied database, and keeps the original file as a backup.

## Service controls

Run from `~/.local/opt/rainforce`:

```bash
./scripts/rainforce start
./scripts/rainforce stop
./scripts/rainforce restart
./scripts/rainforce status
./scripts/rainforce logs
./scripts/rainforce update
```

`update` copies the current browser source/assets and restarts the service. It does not delete or recreate the SQLite database.

## Database and backups

Default database path:

```text
~/.local/share/rainforce/rainforce.sqlite
```

You can override the data root with `XDG_DATA_HOME` or set an exact path with `RAINFORCE_DB_PATH` for testing. `SAT_DB_PATH` remains a compatibility alias for existing local setups. SQLite write-ahead logging (WAL) and foreign-key enforcement are enabled by the Bun SQLite driver. Database migrations are versioned in `schema_migrations` (current schema: version 4). JSON backup format is independently versioned (current format: version 3). Version 2 added inactive-task history and typed IELTS assessment tables; version 3 added resource references and planned/completed/reviewed activity state. Version 4 (Rainforce 2.0) adds content packs, the campaign table, practice/exam sessions, SRS vocabulary columns, lesson-read tracking, FTS search, and supporting indexes — all additive. Before the v4 upgrade runs, the installer takes a one-time WAL-checkpointed copy of the database (`rainforce.sqlite.pre-2.0.bak`, never auto-deleted) and verifies it with `integrity_check`. Existing SAT/IELTS progress is fully retained.

Use **Data → Export backup** to download a version 3 JSON backup. It includes task completion, attempts, vocabulary review status and SRS state, revision queue, SAT mock scores, settings, resume position, practice/exam session history, and all IELTS assessment records, component bands, criterion bands, source references, and feedback. Importing a version 3 backup replaces the saved study progress with the data in that file. Legacy version 1 (SAT-only) and version 2 (SAT + IELTS) backups remain importable; older imports leave the newer tables and columns at their defaults. Keep one backup outside the project folder. Backups are local and are never uploaded.

The HTML, JavaScript, CSS, and lesson source are application files. Checking a task only updates SQLite rows; it does not rewrite the source code.

## Recovery

- Check the service: `./scripts/rainforce status`
- Inspect logs: `./scripts/rainforce logs`
- Restart: `./scripts/rainforce restart`
- If progress looks missing, stop before resetting anything. Confirm the database path and restore the latest JSON backup from Settings.
- Never delete `rainforce.sqlite` as a troubleshooting shortcut. That would erase the progress you are trying to recover.

To remove only the service unit while preserving study data, run `./scripts/uninstall.sh` from the `rainforce/` directory. This internal maintenance script deliberately leaves the database intact. For a complete removal, use `scripts/uninstall.sh` from the repository root.

## Local development and tests

Build browser assets:

```bash
bun run build
```

Run directly:

```bash
bun run server/index.ts
```

Run the Bun-native acceptance smoke tests (Bun 1.2+ is required; no Node.js installation or external npm packages are needed):

```bash
./scripts/test.sh
```

The server and acceptance tests run on Bun only. The backend uses `Bun.serve` and `bun:sqlite`; it does not include a Node.js server or SQLite fallback. Tests launch isolated Bun server processes and exercise migration, persistence, API, and IELTS integration behavior.

## Limitations stated plainly

- Bluebook itself must be launched separately for official full-length adaptive practice. This web app does not reproduce College Board's secure test environment, adaptive routing algorithm, official question bank, or scaled-score conversion.
- Its 67 practice questions (including six numeric-response Math items) are original SAT-style learning items, not official questions. Official items are linked through College Board's Student Question Bank and Bluebook; copyrighted official questions are not copied into the app.
- The timed module simulator uses the official question count and module time, but its questions are app-authored and fixed-pool. It is not an adaptive second module.
- The supplied Google Drive folder could not be opened through available browser access. No claims are made about its contents. A ZIP export or the relevant files are needed to inspect it.
- The sample HTML described in the prompt was not attached. The build therefore uses the master prompt and the verified resource links, not an absent sample design.
- Legacy version 1 JSON backups do not contain IELTS records. Version 2 backups include the complete SAT + IELTS study record; version 3 additionally carries practice sessions and SRS state. All remain fully local.
- Offline service-worker caching keeps the application shell and previously loaded GET content available where the browser supports it. Writes require the local server to be running; failed writes are displayed rather than silently accepted.
- Application startup and the systemd unit are documented and generated by the installer, but this build environment is not the learner's Omarchy machine. The service must be installed and smoke-tested on that machine once copied there.

## Architecture

- TypeScript sources; Bun runtime.
- Built-in `Bun.serve` HTTP server and `bun:sqlite` database driver; Bun is the only supported server and test runtime.
- No third-party runtime dependencies.
- History API routing with direct deep-link fallback to `index.html`.
- Normalized SQLite tables for settings, days, topics, lessons, tasks, questions, attempts, mastery evidence, vocabulary, review history, revision queue, SAT mock results, IELTS assessment headers/component bands/criterion bands, resources, and app state.
- Static IELTS curriculum source data in `data/ielts.ts`: eight pillars, 64 mapped reference actions, concise module lessons, fixed mission references, and a curated resource catalogue.
- Service worker caches app shell and successful GET responses. No remote runtime dependency is required for authored lessons or the local database.
