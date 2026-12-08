# Current System Audit — Rainforce 1.2.2

> Evidence-based audit of the deployed system at `si-priam/reinforce` `main` @ `aa1cf90`. Every statement is verified by direct source inspection, execution, or measurement during the 2026-12-09 discovery session. Measurements: Bun 1.3.14, loopback server, isolated SQLite database, 1440×900 viewport.

## 1. System inventory

| Layer | Implementation | Size | Condition |
| --- | --- | --- | --- |
| HTTP server + DB + seeding + migrations | `rainforce/server/index.ts` — one file | 677 LOC | Works; monolithic |
| SPA client (routing, rendering, state) | `rainforce/src/client.ts` — one file, copied verbatim to `public/assets/app.js` | 593 LOC | Works; monolithic, full-page `innerHTML` re-render |
| Styling | `rainforce/src/styles.css` — one file | ~62 KB / 50 logical lines | Coherent tokens; single unstructured file |
| Content (curriculum, questions, IELTS, plan, vocabulary) | `rainforce/data/*.ts` | 1,237 LOC | Static TS modules, seeded into SQLite each boot |
| Tests | `rainforce/scripts/test.ts` + `test.sh` (incl. WAL migration fixture) | 272 LOC | **Pass** (verified) |
| Build | `rainforce/scripts/build.ts` (file copy) | 14 LOC | Works; no bundling |
| Install / uninstall / data migration | root `scripts/install.sh` (110) + `uninstall.sh` (63); `rainforce/scripts/migrate-data.sh` (48) | ~220 LOC | Works; checksum + integrity verified |
| CI / release | `.github/workflows/bun-ci.yml`, `release.yml` | 82 LOC | Works; 4 published releases |
| Runtime | Bun only, zero third-party dependencies | — | Verified |

Content volumes: 26 SAT topics (8 Math domain topics + 8 R&W domain topics + shared), 67 questions (6 SPR), 380 vocabulary words, 9 Desmos lessons, 2 Bluebook mock checkpoints, IELTS: 8 pillars / 64 actions / missions / 5 module lessons / criteria sets / 17 curated resources.

## 2. Verified strengths (must preserve)

1. **Local-first security model**: loopback-only bind, strict CSP (`default-src 'self' …`), `nosniff`, `no-referrer`, path-traversal guard, systemd hardening (`ProtectSystem=strict`, `NoNewPrivileges`, `PrivateTmp`, `ReadWritePaths=$DB_DIR`, `UMask=0077`). No accounts, no telemetry, no cloud.
2. **Data discipline**: SQLite WAL + FK enforcement; versioned additive migrations (v1→v3); backup export/import with format versioning (v1/v2) and verified round-trip tests; installer performs WAL checkpoint + integrity check + retains the original database as backup.
3. **Honest content boundaries**: original SAT-style questions only; official College Board material is linked, never copied; limitations documented (no adaptive routing; not Bluebook; appointment date learner-reported, not independently verified).
4. **Correct dual-score integrity**: SAT mocks stay on the 200–800 section scale, IELTS on 0–9 half-bands with strict server-side validation; scales never merged.
5. **Working engineering pipeline**: one-command installer with SHA-256 verification; CI runs the full test suite; release workflow publishes a versioned archive + checksum automatically (verified across 4 releases).
6. **Acceptance tests pass** — including migration, persistence, IELTS integration, deep routes, reset.

## 3. Verified defects and weaknesses

### 3.1 Performance (measured)

| Finding | Evidence | Impact |
| --- | --- | --- |
| **Boot takes 5.2–5.7 s on every start** | cold ×3: 5716/5697/5703 ms; warm restart ×2: 5265/5204 ms | systemd service health check window; user waits before app responds after every boot/update |
| Cause: unconditional per-boot re-seeding with ~700–1,000 autocommitted statements | `server/index.ts` boot sequence: per-topic INSERT+UPDATE×2 + lessons×2 + mastery, per-question INSERT+UPDATE, per-day INSERT+UPDATE, ~100 tasks, 380 vocab inserts — each `.run()` an implicit transaction before `Bun.serve` starts | Wasted work: content is re-asserted even when nothing changed |
| **`/api/bootstrap` returns 211,574 B** | measured; payload contains all days+tasks, all 26 topics with full content JSON, vocab, due lists, resources, Desmos, all IELTS static data, and stats | Every page load downloads + parses the whole world; the client's first render depends on it |
| `stats()` recomputed inside many POST responses | `/api/tasks/:id`, `/api/practice/attempt`, `/api/mock` all call `stats()` and embed the result | Extra aggregate queries per interaction; payload bloat |
| Analytics unbounded-ish | attemptGroups limited to 1000 groups, no pagination | Grows with use |

### 3.2 Client architecture

- One 593-line file: routing, 20+ render functions, state, event handlers, forms.
- **Whole-document `innerHTML` replacement on every state change** (`render()` rebuilds `#app`): focus is lost, scroll position jumps, every DOM listener rebinding; a typed keystroke in a form triggers full page reconstruction.
- HTML built via template strings; XSS safety depends on manual `esc()` at every interpolation (one forgotten `esc()` = stored-script XSS from lesson/question content).
- No component reuse, no per-view data loading (everything from the giant bootstrap), no search, no keyboard shortcuts, no command palette.
- Visual system: text-glyph icons; eyebrow micro-labels on almost every block; sidebar label clipping ("IELTS Academic" overlapped by icon, observed in screenshots).

### 3.3 Information architecture (verified via screenshots)

- Home = hero + mission queue + 4 right-rail widgets competing; mission states (locked/active/done) not visually distinct.
- Plan page: 19 near-identical cards in one long scroll; phase legend not mapped to cards; date shown twice per card.
- Lesson page: title repeated 3×; **no on-page "mark complete" action** (completion only via calendar checkbox); illustration mismatches content; primary CTA buried.
- Practice: 3 competing CTAs for the same action; 5 text blocks precede the tool.
- IELTS: 4 meta-text blocks before content; module cards lack progress/status.
- Analytics: zero-value KPI cards dominate; disclaimers repeated in every panel.
- Disclaimer fatigue: legalistic boundary text repeated per page instead of once where relevant.

### 3.4 Engines

- **Learning**: no on-page lesson completion; prerequisite chains displayed but unused for sequencing; no resume indicator on lesson pages.
- **Practice**: no server-side session state — an in-progress Learning/Examination session is lost on reload; no mistake library despite attempts storing `correct`, `confidence`, `mode`, `time_ms`.
- **Revision**: vocabulary intervals fixed (7/1/0.25 days) — no ease factors (simplified, not true SRS); topic ladder capped at 7 days; nothing is wrong, but it is not configurable and not adaptive.
- **Analytics**: no trend series, no pace metric, no weakness ranking, no paginated attempt log.
- **Campaign**: start date 2026-12-07 and `dayDate()` hard-coded in server code — not data; cannot support future campaigns without a code change (conflicts with the future-growth requirement).

### 3.5 Data architecture

- Content and progress live in the same tables, re-asserted from code each boot: content edits require app releases; seeding costs seconds.
- `vocabulary` has no search index (LIKE scans); `attempts` lacks an index on `question_id`; `questions` index exists on `(topic_id, difficulty)`.
- No FTS; no pagination parameters on vocabulary/attempt endpoints.
- Backup format v2 replaces progress wholesale on import (documented, by design, but no merge or per-section restore).

### 3.6 Testing gaps

- Acceptance suite covers server behavior well (migrations, CRUD, persistence, routes) but: no client-side tests, no visual checks, no performance assertions, no redirect coverage for the new IA.

## 4. Risk register seed (input to implementation-risks.md)

1. Data loss during v3→v4 migration (mitigate: backup-before-migrate, integrity checks, retained original, tested recovery path).
2. Route breakage for bookmarks/deep links (mitigate: legacy route redirect map).
3. Service-worker cache serving stale shell after update (mitigate: version bump + network-first shell as today; verify post-release).
4. Re-implementing exam timer semantics incorrectly (mitigate: port existing module timing constants exactly: 27 q/32 min R&W, 22 q/35 min Math; add tests).
5. Preact adoption risk (mitigate: vendored build-time dependency; shipped output is plain static JS; fallback documented).

## 5. What "Windows 7 → Windows 11" means concretely here

| Windows 7 (current) | Windows 11 (target) |
| --- | --- |
| One crowded command center page per concern | Multi-page, multi-workspace app with dedicated routes, breadcrumbs, and page-level purpose |
| Text-glyph icons, eyebrow labels everywhere | Real SVG icon set, restrained label system, clear hierarchy |
| Whole-page flash re-render | Targeted component updates, preserved focus/scroll, 60 fps interactions |
| 5.2–5.7 s boot | < 0.4 s boot (content-pack gating + transactional seeding) |
| 211 KB bootstrap | < 25 KB shell + lazy per-view payloads |
| Content welded to app code | Versioned content packs, upgrade-in-place |
| Disclaimers on every panel | One honest-boundary statement per workspace, contextual help elsewhere |
| No search / keyboard | Command palette (Ctrl+K), searchable vocab/questions, keyboard-complete navigation |
