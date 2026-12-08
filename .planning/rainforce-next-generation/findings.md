# Findings — Rainforce Next Generation Discovery

> Durable knowledge base for the Rainforce Next Generation planning effort. Every claim below was verified directly against the repository `si-priam/reinforce` (default branch `main`, commit `aa1cf90`) during this session, or measured by executing the application in a controlled environment. Facts are separated from hypotheses.

## Repository identity

- Product name: **Rainforce**. Repository name: `reinforce` (owner `si-priam`). Do not confuse the two.
- Description: "local-first 19-day Digital SAT learning command center" — extended to SAT + IELTS Academic in v1.1.0.
- Current version: **1.2.2** (`rainforce/package.json`). Releases: v1.1.0 → v1.2.0 → v1.2.1 → v1.2.2 (latest published 2026-12-08T13:45:31Z, assets `Rainforce.tar.xz` 113,860 B + `.sha256`, uploaded by `github-actions[bot]`).
- Default branch `main` at `aa1cf90` ("chore: centralize Rainforce installers"). Other branches: `automation/sat-ielts-bun`, `chore/centralize-installers-1.2.2`, `rebrand/rainforce-1.2.0` (all merged).
- 3 merged PRs (#1 SAT Max 1.1.0 unified SAT+IELTS, #2 Rebrand as Rainforce, #3 centralize installers). No open PRs.
- 34 Actions runs in history; both workflows (`Bun CI`, `Publish Rainforce Release`) last ran successfully on push of `aa1cf90` (event `push`, branch `main`).
- Tracked files: 32; repository size 1.3 MB; total LOC ≈ 4,220 (TypeScript-dominated).
- Language mix as measured: TypeScript ≈ 95%, Shell ≈ 4% (install/uninstall/migrate/test shell scripts), remainder static assets. This matches the reported 95.6% / 3.7% / 0.7% closely.

## Codebase map (verified, line counts)

| Path | LOC | Role |
| --- | --- | --- |
| `rainforce/server/index.ts` | 677 | Entire backend: schema DDL, migrations v1–v3, content seeding, 20+ API endpoints, static file serving, CSP headers, `Bun.serve` bootstrap |
| `rainforce/src/client.ts` | 593 | Entire SPA client (shipped verbatim as `public/assets/app.js`): router (string matching in `render()`), 20+ page render functions building HTML via template strings + `innerHTML`, global `state` object, event delegation |
| `rainforce/data/curriculum.ts` | 192 | 26 SAT topics (4 official Math domains represented, 4 R&W domains), 67 questions (6 student-produced-response), 9 Desmos lessons |
| `rainforce/data/ielts.ts` | 213 | 8 IELTS pillars, 64 mapped actions, missions, 5 module lessons, criteria sets, resource catalogue |
| `rainforce/data/plan.ts` | 53 | CAMPAIGN constants + 19-day DAY_PLAN + 17 RESOURCES |
| `rainforce/data/vocabulary.ts` | 779 | 380 words parsed from a raw string block |
| `rainforce/scripts/test.ts` | 236 | Bun acceptance tests (spawns isolated server processes) |
| `rainforce/scripts/build.ts` | 14 | Copies `src/client.ts` → `public/assets/app.js` (no transform) |
| `rainforce/src/styles.css` | 50 long lines (≈62 KB) | Whole visual system in one CSS file (tokens + all component rules) |
| `rainforce/scripts/{install-from-source.sh, uninstall.sh, migrate-data.sh, rainforce, test.sh}` | ~200 | Local maintenance scripts |
| `scripts/{install.sh, uninstall.sh}` (repo root) | ~173 | One-command cloud installer / uninstaller |
| `.github/workflows/{bun-ci.yml, release.yml}` | 31+51 | CI + release automation |

## Verified architecture (current v1.2.2)

- **Runtime**: Bun only (`Bun.serve`, `bun:sqlite`). No Node server, no npm runtime dependencies at all. Bun >= 1.2 required.
- **Server binds 127.0.0.1 only** (loopback security model). Port 4173 default. `ProtectSystem=strict`, `NoNewPrivileges`, `PrivateTmp`, `ReadWritePaths=$DB_DIR`, `UMask=0077` in the generated systemd user unit — strong local sandboxing.
- **Database**: SQLite at `~/.local/share/rainforce/rainforce.sqlite` (overridable `RAINFORCE_DB_PATH`, alias `SAT_DB_PATH`). WAL + `foreign_keys=ON`. 18+ tables: `schema_migrations`, `settings`, `days`, `topics`, `tasks`, `lessons`, `questions`, `attempts`, `mastery`, `vocabulary`, `vocabulary_reviews`, `revision_queue`, `mock_tests`, `resources`, `desmos_lessons`, `app_state`, `ielts_assessments`, `ielts_assessment_scores`, `ielts_criterion_scores`.
- **Migrations**: versioned `schema_migrations` rows; v2 added IELTS tables + retired generated drill tasks (`active` column); v3 added resource-tracking columns (`completion_state` planned/completed/reviewed). Migrations are additive and data-preserving (verified by the test suite).
- **Content seeding**: on every boot, the server re-runs `INSERT OR IGNORE` + an unconditional `UPDATE` for every topic, lesson (×2), question, day, task, vocab word, resource, and Desmos row — i.e. content lives in SQLite but is re-asserted from TypeScript data modules each start.
- **API**: `/api/health`, `/api/bootstrap` (giant payload), `/api/topic/:id`, `/api/vocabulary`, `/api/questions` (filters, limit ≤ 120), `/api/analytics`, `/api/ielts/assessments` (GET/POST/PUT/DELETE with strict band/criteria validation), `/api/settings` PATCH, `/api/state/route`, `/api/tasks/:id` toggle, `/api/practice/attempt`, `/api/revision/:topicId`, `/api/vocabulary/review`, `/api/mock`, `/api/export` (JSON backup v2), `/api/import` (accepts v1/v2), `/api/reset`.
- **Client**: single file; `render()` switches on `location.pathname`, rebuilds the entire `#app` `innerHTML` on every state change; `popstate` re-renders; nav links intercepted (`data-link`) using History API. XSS defense is manual `esc()` on interpolations. Service worker: network-first for shell/assets, cache-fallback for GET `/api/*`.
- **Security headers** on every response: CSP `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`, plus `nosniff`, `no-referrer`. Path traversal guard (`resolve` + prefix check). Static serving of deep links falls back to `index.html`.
- **Install path**: `curl … | bash` downloads latest release archive, verifies SHA-256, extracts to `~/.local/opt/rainforce`, runs `migrate-data.sh` (WAL checkpoint → copy → `PRAGMA integrity_check` → retains original as backup), builds, installs systemd unit, health-checks, opens browser. Uninstaller preserves Bun; repo-root uninstaller removes app + data (with warning).

## Measured performance baselines (this session, loopback, fresh isolated DB)

| Metric | Value | Notes |
| --- | --- | --- |
| Server cold start (to healthy) | **5.70 s avg** (5716/5697/5703 ms) | 3 runs |
| Server warm restart (DB already exists) | **5.23 s avg** (5265/5204 ms) | paid on EVERY boot |
| `/api/health` | 0.75 ms, 134 B | |
| `/api/bootstrap` | 4.48 ms, **211,574 B (211 KB)** | whole-app payload on every page load |
| `/api/analytics` | 1.66 ms, 95,752 B | includes up to 1000 grouped attempt rows |
| `/api/questions?limit=120` | 1.47 ms, 83,136 B | |
| Home page to networkidle | ≈ 682 ms | service-worker cached; 161 DOM nodes |
| DB file size (fresh) | 413,696 B | |

**Root cause of the 5.2–5.7 s boot (verified by code reading + static analysis)**: the boot-time seeding executes an estimated 700–1,000 individual autocommitted statements (per-row `UPDATE` for 26 topics ×5 stmts, 67 questions ×2, 19 days ×2 + ~100 tasks, 380 vocab inserts, resources, Desmos, mocks), each with its own implicit transaction/fsync; it runs before `Bun.serve` begins listening.

## Visual/UX audit (verified via 10 screenshots + vision-model review of 6 key pages)

Observed, page by page:

- **Home**: hero card + mission queue + 4 right-rail widgets compete; progress "0/7" low contrast on navy; hero headline duplicates mission-01 description; no visible locked/active states for future missions; "Continue learning" card clipped below fold.
- **19-Day Plan**: editorial headline dominates before content; phase legend colors don't map to card chips; no phase section headers; 19 near-identical cards in one long scroll; "Edit deadline" isolated from the stat it edits; date appears twice per card.
- **Topic/Lesson page**: the title appears 3 times (header band + H1 + breadcrumb); no visible "mark complete" action anywhere on the page; illustration mismatches lesson content; "Continue to advanced" CTA buried in rail; right rail carries 3 dense text blocks competing with the lesson.
- **Practice**: three competing CTAs for one action ("Load questions" / empty-state CTA / "Load 8-question set"); 5 text blocks before the tool; difficulty select visually misaligned; sidebar "IELTS Academic" label clipped by icon.
- **IELTS overview**: 4 meta-text blocks before content; every module card has an "Open module →" link but no progress/status; calendar card has two competing primary actions; jargon ("64-action map") unexplained.
- **Analytics**: all-zero KPI cards dominate the first viewport; disclaimers repeated in every panel; Topic Status stacked bar unreadable at 0 values; 800/800 target bar indistinguishable from "done"; no empty-state guidance on mock history.
- **Global**: icon system is text glyphs (⌂ ▦ ∑ Aa ▤ ✓ ◷ ↻ ▥ ↗ ⚙); eyebrow micro-labels on nearly every block; no search, no command palette, no keyboard navigation beyond tab order; full-page re-render on every interaction.

## Engine findings (verified in source)

- **Learning**: lessons = 2 pages per topic ("foundation/advanced") stored as JSON in `lessons`; completion only happens by ticking the calendar task — no on-page completion control; prerequisites chain exists (`prerequisites_json`) but is only shown as a list.
- **Practice**: Learning Mode (staged hints, immediate feedback) + Examination Mode (timed module simulator: 27 R&W q / 32 min or 22 Math q / 35 min; flag & return; reveal after submit). Attempts persist with mode/time/confidence. Question set = filters (subject/domain/difficulty/topic), client-side shuffle, index-based progression, no server session state (a reload loses the running session).
- **Revision**: vocabulary intervals are fixed (known +7 d, unsure +1 d, missed +0.25 d) — not adaptive ease-factor SRS; topic intervals double from 2 capped at 7 d; `revision_queue` difficulty tags (normal/uncertain/needs-work). No mistake library view exists (missed/uncertain attempts are stored but never surfaced as a feature).
- **Analytics**: aggregate SQL over attempts (per day/subject/topic/difficulty/mode up to 1000 groups), mastery status counts, mock history, due topics/vocab. Computed inside `/api/bootstrap` AND returned with many POST responses (stats() called per toggle) — expensive.
- **Mastery rule**: ≥6 attempts, ≥85% accuracy, ≥1 hard correct, cross-day retention → `mastered` (verified in `/api/practice/attempt`).
- **Mock checkpoint integrity**: SAT mocks stored on the 200–800 section scale; IELTS on 0–9 half-band scale with strict server validation; scales never combined (verified — preserve).
- **Campaign timing**: `dayDate()` hardcodes 2026-12-06 + dayNum; `currentDay()` derives from wall clock vs 2026-12-07 start. The campaign start is not data — it is code. Deadline editable; targets validated (sections must sum).
- **Backup**: export = 12 tables → JSON v2; import accepts v1 (SAT-only) and v2 (SAT+IELTS) and REPLACES progress with file contents. No per-record merge, no scheduled backups.

## CI / release engineering (verified)

- `bun-ci.yml`: on PR (paths `rainforce/**`, `scripts/**`, workflow file) and push to `main` — build + full `scripts/test.sh` (which also runs the WAL migration fixture test). Note: an earlier display suggested a corrupted branch filter; byte-level `od` inspection proved the file actually reads `branches: [main]` (the display was an output artifact). **No defect.**
- `release.yml`: on push to `main` (paths) — `bash -n` script validation, full test run, `tar -cJf` of `rainforce/` → `Rainforce.tar.xz` + sha256, then `gh release create` with duplicate-tag guard. Release flow verified working (4 published releases, 34 runs).
- Tests run in CI on `ubuntu-latest` with `oven-sh/setup-bun@v2`.

## Verified strengths to preserve

1. Local-first, loopback-only, zero third-party runtime dependencies, no accounts/trackers.
2. Real versioned migrations with data preservation + verified backup/import round-trip tests.
3. Strong local sandboxing (systemd hardening, CSP, path-traversal guard).
4. Working one-command installer with checksum verification and database migration with retained backup.
5. Honest content boundaries: original questions only, external official resources linked, limitation statements documented.
6. Separate, correct score-scale handling for SAT vs IELTS.
7. Acceptance test suite that passes (verified locally with Bun 1.3.14).
8. Established release automation (tag, archive, checksum, GitHub Release).

## Verified weaknesses / risks to address

1. **5.2–5.7 s boot on every start** (unconditional re-seeding; hundreds of autocommit fsyncs).
2. **211 KB bootstrap payload** — every page load fetches the whole world; no per-view endpoints, no pagination on vocabulary/attempts.
3. **Monolith client** — one 593-line file, string-template HTML, whole-document `innerHTML` replacement (focus loss, no fine-grained updates), manual `esc()` XSS discipline.
4. **Monolith server** — schema + migrations + seeding + routing + handlers + static serving in one 677-line file.
5. **Crowded IA** — one "command center" mental model with overloaded home page, disclaimer fatigue, no search, no resume affordances, text-glyph icons, clipped labels.
6. **No session continuity for practice/exam** (reload loses state), no mistake library, no resume of in-progress sessions.
7. **Simplified SRS** (fixed intervals), topic ladder capped at 7 days.
8. **Content coupled to app releases** — curriculum edits require code changes; content re-asserted per boot.
9. **Campaign dates hardcoded in code**, not data/settings.
10. **stats() recomputed and embedded in many POST responses** — wasteful.
11. Analytics lacks trend series, pace, weakness ranking; attempt log capped at 1000 rows unpaged.
12. No component library, no visual regression, no per-page tests; CI has no client-side checks.

## Hypotheses (unverified, to be validated in Build Mode)

- Transactional seeding with content-version gating should reduce boot to <150 ms warm / <400 ms with pack changes (to be measured).
- Slimming bootstrap to shell-only (~20–25 KB) and lazy per-view fetches will cut perceived navigation latency substantially.
- Preact+signals targeted rendering will remove the full-rerender defect class (focus loss, scroll jump) at ~4 KB runtime cost, bundled locally (no runtime services).

## Skill repository inspection (all read this session)

| Repo / skill | What it actually is | Verdict for this environment |
| --- | --- | --- |
| `yuusakuri/agent-skills` / using-agent-skills | Selection heuristic: smallest effective set of installed skills owning the outcome | Applied as selection discipline (methodology) |
| `obra/superpowers` / brainstorming, writing-plans, executing-plans, TDD, verification-before-completion, subagent-driven-development, dispatching-parallel-agents, using-git-worktrees, finishing-a-development-branch | Markdown methodology (design-doc gate; exact plan format with Files/Interfaces/steps+expected results; RED→GREEN; fresh verification evidence; branch finishing options) | **Selected** — applied as methodology; writing-plans format adopted for the implementation plan |
| `OthmanAdi/planning-with-files` | Persistent `task_plan.md` + `findings.md` + `progress.md` discipline with templates | **Selected** — implemented manually in this repo (hooks unavailable) |
| `tt-a1i/archify` (+ review/tuning/pr) | Node CLI producing interactive HTML diagrams via candidate.json + browser-check gate | **Not executable here** — `npx skills add` timed out; Mermaid fallback (authorized). Type-router taxonomy + evidence-grounding rules applied |
| `shadcn-ui/ui` / shadcn | React+Tailwind component rulebook | **Not applicable directly** (vanilla/Bun app); design principles (tokens, composition, semantic colors, states) ported into our own component system |
| `Egonex-AI/Understand-Anything` | Claude Code plugin: 7-phase scan→analyze→assemble knowledge-graph pipeline | **Not installable here**; methodology applied manually (this discovery = scan/batch/assemble/layered analysis); no knowledge-graph JSON/dashboard exists |

Reported honestly: no external skill CLI or plugin was executed; `archify` install timed out in this sandbox; all analysis was performed by direct source inspection (cloned repo), executing the app and its tests locally, and vision-model review of real screenshots.
