# Rainforce 2.0.0 — Release Notes

Rainforce 2.0.0 is the "next generation" redesign of the local-first SAT + IELTS Academic study system: a multi-page, multi-workspace application with decomposed engines, a content-pack data architecture, verified performance gates, and a full visual identity — while preserving every existing study record and the loopback-only security model.

## Upgrading

- The installer (existing flow, unchanged) downloads this release, verifies its SHA-256, builds, and restarts the user-level systemd service.
- On first 2.0 boot over a 1.x database: schema migrates v3 → v4 **additively**. Before the migration runs, a one-time safety copy `rainforce.sqlite.pre-2.0.bak` is written (WAL checkpoint + integrity check). The copy is never auto-deleted. Zero rows are removed; all study progress is preserved.
- Backup format moves to v3 (superset). Imports still accept v1 (SAT-only), v2 (SAT + IELTS), and v3.
- Bookmarks from 1.2.x keep working: legacy routes redirect into the new information architecture (see the redirect table below).

## The new information architecture

22 routes across two dedicated workspaces and shared services:

| Area | Routes |
| --- | --- |
| Workspace | `/` (Overview), `/plan`, `/plan/day/:n` |
| SAT | `/sat`, `/sat/math`, `/sat/reading-writing`, `/sat/topic/:topicId/:page`, `/sat/desmos`, `/sat/desmos/:id`, `/sat/progress` |
| IELTS | `/ielts`, `/ielts/:module`, `/ielts/mission/:day`, `/ielts/assessments`, `/ielts/progress` |
| Practice | `/practice`, `/practice/session/:id`, `/practice/exam` |
| Revision | `/revision`, `/revision/vocabulary`, `/revision/mistakes` |
| Analytics | `/analytics`, `/analytics/mocks`, `/analytics/history` |
| System | `/resources`, `/data`, `/data/inspect`, `/settings` |

Legacy redirect map (client-side, plus one-time normalization of the persisted route): `/home` → `/`; `/math` → `/sat/math`; `/reading` → `/sat/reading-writing`; `/math|reading/:domain/:topicId/:page` → `/sat/topic/:topicId/:page`; `/desmos*` → `/sat/desmos*`; `/vocabulary` → `/revision/vocabulary`; `/vocabulary/day-:n` → `/revision/vocabulary?day=:n`; `/mocks*` → `/analytics/mocks`; `/task/:id` → `/plan` (drawer).

## Engines

- **Learning**: on-page lesson completion ("Mark lesson complete" performs exactly the calendar checkbox's effects), lesson-read resume tracking, navigable prerequisite chains, per-topic checkpoint practice.
- **Practice**: server-side resumable sessions; learning sessions reveal verdicts per question; examination sessions reveal nothing until submit. The official module composition is pinned: 27 R&W questions / 32 minutes, 22 Math / 35 minutes, with server-authoritative timing windows (verified by acceptance tests).
- **Revision**: vocabulary SRS v2 (SM-2-lite: ease 2.5 with adaptive adjustments, ladders 1→3→7→ease-multiplied capped at 180 days; missed → 0.25 d; unsure → 1 d) and an extended topic ladder (2→4→7→14→21 days, missed → 1 d). FTS5 vocabulary search with a LIKE fallback; 380-word deck with filters and pagination; flashcard mode for due sets.
- **Analytics**: decomposed endpoints (summary, trend, domains, weakness, pace, history, mocks, IELTS progress) with sample sizes attached to every percentage; honest empty states; CSV export of attempt history.
- **Mistake library**: every wrong or low-confidence attempt plus missed/uncertain vocabulary, in one re-quiz-able list.

## Architecture

- **Server**: the 677-line monolith decomposed into `server/{db,http,domain}` modules behind a route table; domain logic is behavior-preserving.
- **Content packs**: content ships as versioned packs (`sat-core` v2, `ielts-academic` v2). Steady-state boots perform **zero content writes** — the root cause of the former 5.2–5.7 s boot.
- **Client**: Preact + htm + signals bundled at build time into static assets (runtime resolves nothing; no new runtime dependencies). Token-driven custom CSS design system (light/dark, focus states, reduced-motion support); command palette; toasts; dialogs with focus handling; skeletons and honest empty states.
- **Security model unchanged**: binds 127.0.0.1 only, identical CSP/nosniff/no-referrer headers, path-traversal guard, no cloud, no telemetry.

## Measured performance (verified, this build)

| Metric | 1.2.2 baseline | 2.0.0 result | Target |
| --- | --- | --- | --- |
| Steady-state boot (2nd+ start) → `/api/health` 200 | 5.23 s | ~46–50 ms (5-run median) | < 300 ms |
| Cold boot with content seeding | 5.70 s | ~64 ms (warm TS compile cache) | < 1.5 s |
| `/api/bootstrap` payload | 211,574 B | ~4.5 KB | ≤ 25 KB |
| Client bundle (min+gzip) | 104.5 KB single file, no framework | ~35 KB (Preact + htm + signals + app) | ≤ 120 KB |
| Steady-state boot content writes | ~700–1000 statements every boot | 0 (verified via SQLite `data_version` probe) | 0 |

Boot numbers include `bun run` process start and were measured with a timed health-check loop (5 runs, fresh and reused databases); commands are recorded in `rainforce/scripts/boot-measure.sh` and re-verifiable.

## Acceptance gates (all green)

The Bun acceptance suite (`rainforce/scripts/test.sh`) covers, beyond the full 1.2.2 behavioral contract: slim bootstrap ≤ 25 KB; zero-write steady-state boot; the v3→v4 migration fixture with pre-upgrade backup, row-count preservation, and idempotency; server-authoritative exam windows (exactly +32 m / +35 m); SRS v2 math units; FTS search and pagination; the mistake library feed; backup v3 round-trip plus v1/v2 imports; and the complete legacy redirect enumeration. Browser smoke tests additionally verify every route family renders without console errors and legacy deep links redirect.

## Known limitations (unchanged in substance)

- Original SAT-style items only (67 questions; not College Board content); the module simulator is fixed-pool, not adaptive.
- IELTS bands are manually entered and validated (0–9, half bands); no essay/speech auto-scoring.
- Local loopback-only deployment; no cloud features by design.
- The 19-day calendar, checkpoint days 8/15, and IELTS Day 12 full mock remain fixed campaign semantics.

## Files of record

- Design: `docs/redesign/rainforce-next-generation-design.md`, `docs/redesign/product-information-architecture.md`
- Engines: `docs/redesign/internal-system-redesign.md`
- Data: `docs/redesign/data-architecture.md`, `docs/redesign/migration-strategy.md`
- Evidence: `.planning/rainforce-next-generation/findings.md`
- Implementation plan: `docs/superpowers/plans/2026-12-09-rainforce-next-generation.md`
