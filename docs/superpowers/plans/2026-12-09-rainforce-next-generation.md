# Rainforce 2.0 Next Generation — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL — `superpowers:executing-plans` (or subagent-driven-development where subagents are available). Work tasks top-to-bottom; each task lists exact files, interfaces, steps, tests, and commit boundaries. When a task conflicts with reality, record a ruling in `.planning/rainforce-next-generation/task_plan.md` (Errors Encountered) and continue; stop only for destructive, security-sensitive, or out-of-scope decisions.

**Goal (one sentence):** Ship Rainforce 2.0.0 — a multi-page, multi-workspace redesign of the existing single-page app with decomposed engines, content-pack data architecture, verified performance gates, and a GitHub release through the existing pipeline — while preserving every existing study record.

**Architecture (2–3 sentences):** Keep the Bun + SQLite runtime; decompose the monolithic 677-line server into `server/{db,http,domain}` modules with version-gated transactional content packs (fixes the 5.2–5.7 s boot); replace the 593-line innerHTML client with a Preact + htm + signals component app bundled by Bun into static assets, served by the same loopback-only static path. Schema moves v3 → v4 additively; backup format gains v3 (superset); legacy routes redirect into the new 22-route IA.

**Tech stack:** TypeScript everywhere; Bun runtime + `bun:sqlite`; Preact + htm + `@preact/signals` (build-time only, bundled); token-driven custom CSS; Bun bundler for the client; existing Bun acceptance-test harness + `bun test` for pure modules. No other dependencies.

**Spec:** the 2.0 design documents in this branch — `docs/redesign/rainforce-next-generation-design.md` (visual identity + component system), `docs/redesign/product-information-architecture.md` (page specs + redirect map), `docs/redesign/internal-system-redesign.md` (engines), `docs/redesign/data-architecture.md` (schema v4 + API v2), `docs/redesign/performance-assessment.md` (targets T1–T10), `docs/redesign/migration-strategy.md` (data + release), `.planning/rainforce-next-generation/findings.md` (verified evidence).

**Branch:** `feat/rainforce-2.0` cut from latest `main`. Commits per task. Final merge commit into `main`; release `v2.0.0` via existing workflow.

## Global Constraints (apply to every task)

- Preserve the loopback-only security model: bind `127.0.0.1`, keep the exact CSP/nosniff/no-referrer headers, path-traversal guard, and systemd unit hardening — byte-equivalent where possible.
- Preserve SAT (200–800 sections) and IELTS (0–9 half bands) scale separation everywhere; never combine.
- Preserve the fixed 19-day campaign semantics: day dates, checkpoint days 8/15, IELTS Day 12 full mock, no dynamic regeneration.
- Zero data destruction: every DB change additive; the only reset path stays behind the typed confirmation.
- All timings/question-count constants byte-stable: exam 27 R&W q / 32 min, 22 Math q / 35 min; vocabulary day-20 words; mastery rule ≥6 attempts / ≥85% / ≥1 hard / cross-day retention.
- Every performance claim must be re-measured with a recorded command (verification-before-completion).
- No new runtime dependencies beyond `preact`, `htm`, `@preact/signals` (bundled at build; runtime resolves nothing).
- Tests: existing acceptance suite must pass after **every** task (regression bar); new behavior gets a failing test first (RED→GREEN) where the harness allows (endpoint/pure-module level).

## Review Focus (failure modes no single task's tests cover — each gets a pinned check in the owning task)

1. **Boot regression on old data**: first 2.0 boot over a real 1.2.2 database (task 2.4 pins the fixture: counts + integrity + `.bak` existence).
2. **Booted-but-empty shell**: bootstrap slimming accidentally starving a page (task 4.2 pins per-page endpoint smoke assertions for every route family).
3. **Exam timing authority drift** (task 6.4 pins server-vs-client clock tolerance test).
4. **Legacy deep links 404** (task 9.4 pins redirect-table coverage test enumerating every 1.2.2 route).
5. **Backup v1/v2 import silently dropping data** (task 2.6 pins v1 and v2 fixture imports asserting preserved tables).

---

## Phase 0 — Branch and baseline

### Task 0.1: Cut the implementation branch and capture the baseline
**Files:** none (git operations + a local notes file, not committed).
**Interfaces:** Produces — branch `feat/rainforce-2.0` off latest `main`; baseline numbers recorded in `.planning/.../progress.md` locally.
**Steps:**
1. `git fetch origin && git checkout -b feat/rainforce-2.0 origin/main`.
2. Run the current suite: `cd rainforce && bun run build && ./scripts/test.sh` → record PASS.
3. Record baseline perf commands (cold start loop, bootstrap size) as in `performance-assessment.md` §1.
4. **Expected:** suite PASS; branch created. **Commit:** none.

---

## Phase 1 — Server decomposition + content packs + boot fix

### Task 1.1: Database module + connection
**Files:** Create `rainforce/server/db/connection.ts`, `rainforce/server/db/schema.ts`; Modify `rainforce/server/index.ts` (import; delete inlined equivalents).
**Interfaces:** Produces — `openDatabase(): { db: Database, dbPath: string }` with path resolution (`RAINFORCE_DB_PATH` → `SAT_DB_PATH` → XDG default), PRAGMAs (WAL, foreign_keys), `ensureSchema(db)` (the current CREATE-IF-NOT-EXIST DDL, v4 additions deferred to migrations task).
**Steps:**
1. Move DDL + PRAGMAs from `server/index.ts` verbatim into the two modules.
2. Run suite → **Expected: PASS** (no behavior change).
3. Commit: `refactor(server): extract db connection and schema modules`.

### Task 1.2: Migration registry + v4 migration
**Files:** Create `rainforce/server/db/migrations.ts`; test additions in `rainforce/scripts/test.ts`.
**Interfaces:** Produces — `applyMigrations(db)`: ordered migration list; v4 = additive DDL from `data-architecture.md` §2 (content_packs, campaign, practice_sessions, vocabulary SRS columns, mastery.lessons_read, settings.revision_config_json, indexes, FTS with LIKE-fallback probe), wrapped in `db.transaction`; pre-migration backup `rainforce.sqlite.pre-2.0.bak` (WAL checkpoint + copy + `integrity_check`) **only when v3→v4 runs and the .bak does not already exist**.
**Steps:**
1. RED: acceptance case — boot server on a populated v3 fixture DB (build fixture by running current seeding, then stamping migrations to v3) → assert: `.bak` created, counts unchanged for all 19 pre-existing tables, `campaign` row exists, vocabulary `ease=2.5` defaults, `schema_migrations` contains 4. Run → **Expected: FAIL** (v4 not implemented).
2. Implement v4 migration. Run → **Expected: PASS** (assertions green).
3. Commit: `feat(db): schema v4 migration with pre-upgrade backup (additive)`.

### Task 1.3: Content packs
**Files:** Create `rainforce/content/packs.ts`, move `rainforce/data/*.ts` → `rainforce/content/sat-core/{curriculum.ts,questions.ts (from curriculum),plan.ts,vocabulary.ts}` and `rainforce/content/ielts-academic/ielts.ts`; Create `rainforce/server/db/content.ts`; Modify `server/index.ts`.
**Interfaces:** Produces — `REGISTRY: Pack[] {id:'sat-core'|'ielts-academic', version: 2, kind, load()}`; `loadContent(db)` → for each pack: if `content_packs.version === pack.version` skip; else single transaction with the existing INSERT/UPDATE seeding statements (ported from `index.ts` boot block) + upsert pack row.
**Steps:**
1. RED: acceptance assertions — (a) fresh boot creates pack rows and seeds content (counts equal current: 26 topics, 67 questions, 380 vocab, tasks ~123, resources, desmos); (b) **second boot performs zero content writes** (assert by counting SQLite `data_version`/`total_changes` delta across a second boot process — pinned check); (c) boot time after first boot < 1 s (measure health-check loop; goal < 300 ms).
2. Implement; delete the old in-file seeding. Run suite → **Expected: PASS** incl. new assertions.
3. Commit: `feat(content): versioned content packs with transactional, gated seeding`.

### Task 1.4: Router + response module; index becomes composition root
**Files:** Create `rainforce/server/http/router.ts`, `rainforce/server/http/respond.ts`; Modify `server/index.ts` to dispatch via the router; no endpoint moves yet (all handlers inline functions registered on the route table this task).
**Interfaces:** Produces — `route(method, path, handler)`; `json(data,status)`, `err(msg,status)` (verbatim semantics incl. content-type); path params `{name}` matched; unknown `/api/*` → 404 JSON `{error}` (as today).
**Steps:**
1. Register every existing endpoint on the table with identical paths/methods/behavior.
2. Run suite (deep-route + API cases) → **Expected: PASS**.
3. Commit: `refactor(server): route table dispatch; composition root`.

### Task 1.5: Domain modules (logic extraction, behavior-preserving)
**Files:** Create `rainforce/server/domain/{plan,learning,practice,revision,vocabulary,analytics,ielts,mocks,resources,backup}.ts`; Modify `server/routes.ts` (new) registering handlers that call domain functions; `server/index.ts` shrinks to composition.
**Interfaces:** each domain module exports pure-ish functions taking `db` (e.g. `ielts.validatePayload(body)`, `ielts.saveAssessment(db, body, id?)`, `practice.recordAttempt(db, body)` — all logic ported verbatim from `index.ts` sections; signatures listed in `internal-system-redesign.md` §0).
**Steps:**
1. Extract in dependency order: resources → mocks → vocabulary → revision → ielts → practice → learning → plan → analytics → backup; after each extraction run the suite (acceptance cases already cover these endpoints).
2. **Expected:** PASS after each; `server/index.ts` ≤ ~40 lines.
3. Commit: `refactor(server): extract domain modules (behavior-preserving)`.

### Task 1.6: Slim bootstrap + decouple stats
**Files:** Modify `rainforce/server/domain/plan.ts`, new `rainforce/server/domain/session.ts` (bootstrap shell fn); Modify tests.
**Interfaces:** Produces — `GET /api/bootstrap` → `{campaign, settings, state, todayDay, today:{day, tasks}, counters:{tasksCompleted/total, attempts, accuracyN, masteryCounts, vocabDue, dueTopicsCount}, resume:{route, day, anchor, openSessions:[{id,mode}]}}` — **no topics/vocab/resources/desmos/ielts statics/stats blobs**. POST responses for task/attempt/mock no longer embed `stats()` (client re-fetches counters via `GET /api/counters` — new tiny endpoint).
**Steps:**
1. RED: assert bootstrap payload size ≤ 25,000 B and `topics` key absent; assert task toggle response has no `stats` key; `GET /api/counters` returns the counters object.
2. Implement. Run suite; update client-independent assertions. **Expected: PASS**, size gate green (T3).
3. Commit: `perf(api): slim bootstrap shell + counters endpoint (211 KB → ≤ 25 KB)`.

**Phase 1 exit gates:** boot < 300 ms steady-state (T1), first-boot < 1.5 s (T2), bootstrap ≤ 25 KB (T3), full suite PASS.

---

## Phase 2 — Data architecture completion

### Task 2.1: Campaign configuration + currentDay refactor
**Files:** Modify `rainforce/server/domain/plan.ts`; tests.
**Interfaces:** `currentDay(db)` reads `campaign.start_date` (default 2026-12-07) instead of the hardcoded constant; `GET/PATCH /api/settings` gains `startDate` (validated ISO date; only future-adjacent edits allowed — any valid date accepted, it drives day mapping).
**Steps:** RED (settings PATCH startDate round-trip + currentDay reflects) → implement → PASS. Commit: `feat(plan): campaign start date becomes data (settings-controlled)`.

### Task 2.2: Practice session store (server-side sessions)
**Files:** Create `rainforce/server/domain/sessions.ts`; Modify `server/routes.ts`; tests.
**Interfaces:** `POST /api/practice/sessions {mode:'learning'|'exam', subject?, filters?, size?}` → creates session (question selection reuses existing filter logic; exam mode: exact official module composition — 27 R&W or 22 Math, shuffled, fixed by mode+subject), sets `exam_state_json` (started_at, ends_at = +32/+35 min, flags {}) → `{sessionId, questions:[cards]}` (Learning cards include hints/choices; Exam cards strip explanations/answers/hints). `GET /api/practice/sessions/:id` → session + cards (resume). `POST …/:id/attempt {questionId, selectedAnswer, timeMs, confidence, mode}` → records into `attempts` (existing validation + `parseNumeric` ported verbatim into `domain/practice.ts` as `parseNumericAnswer`), advances `current_index`; Learning returns verdict+explanation (existing response shape), Exam returns `{ok, recorded}` (no reveal). `POST …/:id/finish` → validates exam elapsed vs `ends_at` server-authoritative (see task 6.4 for clock tests), computes summary + per-question review, sets `finished_at`. Open sessions visible in bootstrap resume pointers.
**Steps:**
1. RED: create learning session → attempt (correct + wrong) → finish → summary counts; create exam session → attempt → no reveal in response; finish → review present; resume: fresh GET returns remaining state.
2. Implement → **Expected: PASS**.
3. Commit: `feat(practice): server-side resumable practice/exam sessions`.

### Task 2.3: SRS v2 + revision ladder
**Files:** Create `rainforce/src/shared/srs.ts` (pure module); Modify `server/domain/vocabulary.ts`, `server/domain/revision.ts`; tests `rainforce/scripts/srs.test.ts` (bun test).
**Interfaces:** `nextVocabState({ease,reps,lapse}, rating:'known'|'unsure'|'missed') → {ease,reps,lapse,intervalDays}` per `internal-system-redesign.md` §3 (SM-2-lite: missed 0.25d/−0.2 (floor 1.3)/reps=0; unsure 1d/−0.05; known ladder 1→3→7→interval×ease cap 180d/+0.05 cap 2.8); `nextTopicInterval(currentInterval, rating)` ladder 2→4→7→14→21 cap, missed→1.
**Steps:**
1. RED (pure unit tests for both functions, including migration-init defaults ease 2.5/reps 0).
2. Wire into `/api/vocabulary/review` + `/api/revision/:topicId` (response shapes unchanged except new fields); `vocabulary_reviews.ease_after` recorded.
3. Acceptance: existing rating endpoints still pass + new assertions. **Expected: PASS**. Commit: `feat(revision): adaptive SRS v2 for vocabulary and extended topic ladder`.

### Task 2.4: Vocabulary search (FTS) + pagination
**Files:** Modify `server/domain/vocabulary.ts`, `db/migrations.ts` (FTS + triggers in v4 — moved here if not landed in 1.2), `server/routes.ts`; tests.
**Interfaces:** `GET /api/revision/vocabulary?q=&day=&status=&due=&page=&pageSize=` → `{items, page, pageSize, total}`; FTS5 via `vocabulary_fts` when available else LIKE fallback (probe recorded in `/api/data/inspect`).
**Steps:** RED (search "region" finds words containing it; pagination totals correct; `q` empty returns all sorted) → implement → PASS. Commit: `feat(vocabulary): FTS search and pagination`.

### Task 2.5: Mistake library feed
**Files:** Create `server/domain/mistakes.ts`; route `GET /api/practice/mistakes?topic=&mode=&page=`; tests.
**Interfaces:** joins `attempts` (correct=0 OR confidence in unsure/guess) with question/ topic summaries; includes missed/unsure vocabulary items (`vocabulary.status` in uncertain/missed); paged envelope.
**Steps:** RED → implement → PASS. Commit: `feat(practice): mistake library feed (attempts + vocab)`.

### Task 2.6: Backup format v3 + import compat
**Files:** Modify `server/domain/backup.ts`; tests.
**Interfaces:** export adds `content_packs`, `campaign`, `practice_sessions`, new columns → `schemaVersion: 3`; import accepts 1/2/3 (v1/v2 leave new columns defaulted); reset unchanged.
**Steps:**
1. RED: v3 export → reset → import → all tables equal (round-trip); v1 & v2 fixtures import preserving their tables (pinned Review-Focus check #5).
2. Implement → **Expected: PASS**. Commit: `feat(backup): format v3 (superset) with v1/v2 compatibility`.

**Phase 2 exit gates:** migration fixture green; second-boot zero-writes assertion green; all endpoints in `data-architecture.md` §4 exist with tests; full suite PASS.

---

## Phase 3 — Client foundation

### Task 3.1: Dependencies + build pipeline
**Files:** Modify `rainforce/package.json` (deps: `preact`, `htm`, `@preact/signals`; scripts: `build` → `bun run scripts/build.ts` bundling), Modify `rainforce/scripts/build.ts`; Create `rainforce/src/entry.ts` (hello-world mount), `rainforce/src/design/{tokens.css,base.css}`.
**Interfaces:** build outputs `public/assets/app.js` (bundled, cache-busted name `app-v2.js` optional) + `styles.css`; `index.html` unchanged reference points.
**Steps:**
1. `bun add preact htm @preact/signals` (build-time only; runtime resolves nothing).
2. Rewrite build.ts: `Bun.build({entrypoints:['src/entry.ts'], target:'browser', outdir:'public/assets'})` + CSS copy.
3. Smoke: server up → browser shows mounted app shell. **Expected:** bundle exists, page loads, no console errors.
4. Commit: `build(client): Bun bundler + Preact/htm/signals foundation`.

### Task 3.2: Design tokens + base CSS
**Files:** Create `rainforce/src/design/{tokens.css,base.css,components.css}` (tokens per design doc §5: color/spacing/radius/type scales, `[data-theme]` light/dark, `color-scheme`).
**Steps:** implement the token sheet exactly as `rainforce-next-generation-design.md` §5.1–5.3; contrast-check tokens (4.5:1 / 3:1) with a recorded check; **Expected:** tokens applied to a demo panel in both themes (screenshot evidence). Commit: `feat(design): token system (light/dark) + base styles`.

### Task 3.3: UI component library
**Files:** Create `rainforce/src/ui/{Button.tsx,IconButton.tsx,Badge.tsx,Progress.tsx,StatCard.tsx,Tabs.tsx,Card.tsx,Dialog.tsx,Drawer.tsx,Toast.tsx,Tooltip.tsx,Spinner.tsx,Skeleton.tsx,EmptyState.tsx,Icon.tsx,Field.tsx,Input.tsx,Select.tsx,Textarea.tsx,Checkbox.tsx,Radio.tsx,Switch.tsx,Table.tsx,DataTable.tsx,Pagination.tsx,SearchInput.tsx,charts/{Line,Bar,Stacked,Donut}.tsx}`, `rainforce/src/ui/icons.ts` (~36 inline SVG paths).
**Interfaces:** props per design doc §6 (variants, sizes, states: loading/empty/error/disabled; `aria-*` wiring; focus trap in Dialog/Drawer; live-region Toast). htm templates; signals for internal state only.
**Steps:**
1. Implement primitives → overlays → forms → data/charts (order above).
2. Pure-logic unit tests where meaningful (Pagination math, DataTable sorting).
3. Demo page renders all components in both themes (screenshot evidence for review). **Expected:** visual review pass per design gates.
4. Commit (may split 3–4 commits): `feat(ui): component library …`.

### Task 3.4: App shell, router, state, API client
**Files:** Create `rainforce/src/{router.ts,api/client.ts,state/session.ts,state/theme.ts,layout/{AppShell.tsx,Sidebar.tsx,Topbar.tsx,Breadcrumbs.tsx,CommandPalette.tsx}}`, `rainforce/src/pages/Overview.tsx` (placeholder); Modify `entry.ts`, `index.html` title/base.
**Interfaces:** `router.ts` — typed route table for all 22 routes + params + **legacy redirect map** (data from IA doc §4, ported as a pure module with unit tests enumerating every legacy route); `api/client.ts` — `apiGet/apiPost` with JSON envelope + error normalization toasts; `state/session.ts` — bootstrap signal store; theme follows settings + OS; save-state indicator; service-worker registration + `Ctrl+K` palette (pages + actions index).
**Steps:**
1. RED: redirect-table unit test covers every 1.2.2 route string → target.
2. Implement shell with sidebar groups per IA; Overview placeholder with bootstrap counters.
3. Manual/visual: shell renders, palette opens, theme toggles, deep link `/plan` routes. **Expected:** no console errors; suite still PASS.
4. Commit: `feat(client): app shell, router with legacy redirects, signals state, API client`.

---

## Phase 4 — Overview + Plan pages

### Task 4.1: Plan page + day detail + task drawer
**Files:** Create `rainforce/src/pages/plan/{Plan.tsx,DayDetail.tsx}` + `layout/TaskDrawer.tsx`; uses `GET /api/plan/day/:n` (add in `server/domain/plan.ts` if missing — day + tasks + topic titles).
**Interfaces:** phase-sectioned timeline (Foundation/Checkpoint 1/Correction/Checkpoint 2/Consolidation/Taper sticky headers); day rows with progress + checkpoint chips; day page: task list, prev/next; drawer: description, topic link, complete toggle (optimistic + persisted via existing `/api/tasks/:id`).
**Steps:** implement; acceptance: task toggle via API unchanged (already tested); visual check. **Expected:** pages render with real data. Commit: `feat(pages): plan timeline + day detail + task drawer`.

### Task 4.2: Overview page + per-page data smoke
**Files:** Create `rainforce/src/pages/Overview.tsx`; create `scripts/pagemap.test.ts` (or acceptance additions) enumerating every 2.0 route → required endpoint responds 200 with expected envelope keys (pinned Review-Focus check #2).
**Interfaces:** Today card (next task CTA), Due strip, Checkpoint radar, 7-day consistency mini-chart (from counters + `/api/analytics/trend`).
**Steps:** implement; run the smoke map for all route families so far; **Expected:** green. Commit: `feat(pages): overview dashboard`.

---

## Phase 5 — SAT workspace + learning engine UX

### Task 5.1: SAT overview + subject/topic grids + progress
**Files:** Create `rainforce/src/pages/sat/{Overview.tsx,MathIndex.tsx,RwIndex.tsx,TopicGrid.tsx,Progress.tsx}`; server `GET /api/sat/overview`, `GET /api/sat/topics?subject=` (new in `domain/learning.ts` — topic list with mastery summaries, no full content JSON).
**Steps:** RED (endpoints return topic cards, not full content) → implement → pages render grids with status chips + filters. Commit: `feat(sat): workspace overview, topic grids, progress`.

### Task 5.2: Topic lesson page + on-page completion
**Files:** Create `rainforce/src/pages/sat/TopicLesson.tsx`; uses existing `/api/sat/topic/:id` (+ alias `/api/topic/:id`); NEW `POST /api/lessons/:key/read` (records `mastery.lessons_read`), completion via existing `/api/tasks/:id` for the matching day task.
**Interfaces:** foundation/advanced tabs; worked example; slim rail (prerequisites links, status, "Practice this topic" CTA); **"Mark lesson complete"** primary CTA end-of-page performing the documented task+revision-queue effects.
**Steps:** RED (lesson read recording + completion via API) → implement → visual. Commit: `feat(learning): lesson page with on-page completion + resume tracking`.

### Task 5.3: Desmos mini-course move
**Files:** Create `rainforce/src/pages/sat/desmos/{Index.tsx,Lesson.tsx}` (uses existing desmos data from bootstrap→ now `GET /api/sat/desmos`); redirect `/desmos*` → `/sat/desmos*`.
**Steps:** implement + redirect-table entries. Commit: `feat(sat): desmos mini-course under SAT workspace`.

---

## Phase 6 — Practice + examination center

### Task 6.1: Practice library page
**Files:** Create `rainforce/src/pages/practice/{Practice.tsx,SessionRunner.tsx,ExamCenter.tsx}`.
**Interfaces:** builder card (subject/domain/difficulty/topic + size + mode) → one CTA "Start session" → `POST /api/practice/sessions`; pool stats line; honest-boundary notice once.
**Steps:** implement; acceptance uses session endpoints (already tested). Commit: `feat(practice): library page + session start`.

### Task 6.2: Session runner (learning mode)
**Files:** `SessionRunner.tsx` + `state/practice.ts`.
**Interfaces:** question flow (staged hints per existing hint ladder, confidence tag, keyboard 1–4/Enter), progress, autosave (attempt per question), finish → summary; **resume banner** when bootstrap resume lists an open learning session.
**Steps:** implement + visual; manual flow check on seeded data. Commit: `feat(practice): learning session runner with resume`.

### Task 6.3: Exam center (timed module simulator)
**Files:** `ExamCenter.tsx`; `server/domain/sessions.ts` already provides endpoints.
**Interfaces:** module selection (R&W 27q/32min, Math 22q/35min — constants pinned), flag & return grid, countdown from server `ends_at`, submit (manual or auto-at-timeout) → results + per-question review; resume within window.
**Steps:**
1. RED: acceptance — create exam session; `ends_at` set exactly +32m/+35m per module (pinned Review-Focus check #3); finish before/after window behaviors; results reveal only post-submit.
2. Implement client. **Expected:** acceptance PASS. Commit: `feat(exam): examination center with server-authoritative timing`.

---

## Phase 7 — Revision

### Task 7.1: Revision hub + vocabulary deck
**Files:** Create `rainforce/src/pages/revision/{Revision.tsx,Vocabulary.tsx}`; server `GET /api/revision/queue`.
**Interfaces:** due dashboard (topics with difficulty tags + vocab due counts + 7-day due histogram); deck page: search (FTS), day/status/due filters, pagination, flashcard mode for due set (flip + 3-button rating hitting existing endpoints).
**Steps:** implement; SRS math already tested (task 2.3). Commit: `feat(revision): hub + vocabulary deck with search/pagination/flashcards`.

### Task 7.2: Mistake library page
**Files:** Create `rainforce/src/pages/revision/Mistakes.tsx`.
**Interfaces:** grouped wrong/low-confidence attempts + missed vocab; question review drawer (chosen vs correct + explanation); "Re-quiz these" → creates practice session from mistake ids.
**Steps:** implement; acceptance on mistake feed (task 2.5 tests). Commit: `feat(revision): mistake library with re-quiz`.

---

## Phase 8 — IELTS workspace + analytics

### Task 8.1: IELTS overview + module pages
**Files:** Create `rainforce/src/pages/ielts/{Overview.tsx,Module.tsx,Mission.tsx}`; server `GET /api/ielts/overview` (module progress, latest bands, mission timeline).
**Steps:** implement; boundary statement once (workspace level); module pages with lesson + pillar-linked actions + resources context. Commit: `feat(ielts): workspace overview + module pages`.

### Task 8.2: Assessments tracker
**Files:** Create `rainforce/src/pages/ielts/Assessments.tsx` (+ Dialog form components reusing ui/ forms).
**Interfaces:** filterable table; create/edit in Dialog (all current fields, validation client-side mirrors server rules); full-mock expand rows; delete guarded; per-type guidance.
**Steps:** implement; CRUD already covered by acceptance. Visual check. Commit: `feat(ielts): assessment tracker with dialog forms`.

### Task 8.3: Analytics pages
**Files:** Create `rainforce/src/pages/analytics/{Analytics.tsx,Mocks.tsx,History.tsx}`; server decomposed endpoints (`summary,trend,domains,weakness,pace,history,mocks`, `ielts/progress`).
**Steps:**
1. RED: each endpoint envelope (series shapes, pagination, sample-size fields).
2. Implement server + pages (SVG charts, honest empty states, n shown on every %). **Expected:** acceptance PASS. Commit: `feat(analytics): decomposed endpoints + performance/mocks/history pages`.

---

## Phase 9 — Data, Settings, Resources, redirects, polish

### Task 9.1: Data pages
**Files:** Create `rainforce/src/pages/data/{Data.tsx,Inspect.tsx}`; server `GET /api/data/inspect` (counts, integrity_check output, schema version, pack versions, DB size, FTS availability).
**Interfaces:** export backup (download), import (file → summary preview dialog → confirm), inspect page; Danger zone (typed-confirmation reset, exactly current API).
**Steps:** RED (inspect endpoint) → implement → visual. Commit: `feat(data): import/export/inspect + guarded danger zone`.

### Task 9.2: Settings + Resources pages
**Files:** Create `rainforce/src/pages/{Settings.tsx,Resources.tsx}`.
**Interfaces:** settings: campaign targets (sum validation mirrored), appearance, **start date**, about; resources: grouped, searchable, external links `noopener`.
**Steps:** implement; settings PATCH already tested. Commit: `feat(pages): settings (incl. campaign start date) + resources`.

### Task 9.3: Redirect table wiring + app_state normalization
**Files:** Modify `router.ts` (redirects), `server/db/migrations.ts` (one-time `app_state.last_route` mapping — additive, idempotent).
**Steps:** RED: redirect unit test enumerating **every** legacy route (pinned Review-Focus check #4); acceptance: persisted legacy last_route normalizes. **Expected:** PASS. Commit: `feat(routes): legacy route redirects + saved-state normalization`.

### Task 9.4: Accessibility + keyboard + reduced-motion pass
**Files:** across `src/` (fixes only).
**Steps:** keyboard walkthrough each page family; focus trap/restore audit on Dialog/Drawer/CommandPalette; `prefers-reduced-motion`; contrast spot-checks; fix findings; record evidence. Commit: `fix(a11y): keyboard, focus, reduced-motion, contrast pass`.

### Task 9.5: Visual two-theme pass + performance gates
**Files:** fixes across pages.
**Steps:**
1. Screenshot every page family in both themes (headless run, evidence saved to the delivery report).
2. Measure T1–T10 commands; record numbers. Any miss → fix here (per `performance-assessment.md`).
3. **Expected:** all gates green or explicitly reported.
4. Commit: `fix(perf,ui): gate verification and polish`.

---

## Phase 10 — Release

### Task 10.1: Docs + version + release notes
**Files:** Modify `rainforce/package.json` → `2.0.0`; `README.md` + `rainforce/README.md` (new IA map, redirect table, data v4 + backup v3 notes, performance numbers, update instructions unchanged); Create `docs/redesign/RELEASE-2.0.0.md` (release notes source).
**Steps:** write honest docs (verified numbers only); suite green. Commit: `chore(release): Rainforce 2.0.0 documentation and version`.

### Task 10.2: Full verification + PR
**Steps:**
1. `cd rainforce && bun run build && ./scripts/test.sh` → **Expected: PASS**.
2. Migration fixture + zero-writes + redirect enumeration + exam timing tests explicitly listed green.
3. Push branch; open PR `feat/rainforce-2.0` → `main` with evidence summary; **Bun CI must be green** (runs build + full suite).
4. Review diff; merge with merge commit (no force-push; matches repo history).

### Task 10.3: Release + post-verify
**Steps:**
1. Verify push-triggered CI + release workflow on `main` (release.yml creates `Rainforce.tar.xz` + sha256 + GitHub Release `v2.0.0`; duplicate-tag guard).
2. Verify release: assets present, checksum 64-hex.
3. Clean-HOME install check in cloud sandbox from the public release URL: health OK; fixture v3 DB migrates with counts preserved; legacy deep-link redirects; bootstrap size + boot time re-measured on the released build.
4. Anything unverifiable in this environment is reported as not verified (e.g., the owner's physical machine).

**Final:** delivery report per `migration-strategy.md` §7 + requirement 19 (verified vs incomplete work, explicitly separated).

---

## Self-review checklist (done before handing this plan to execution)

- Every user-visible requirement maps to ≥1 task: visual identity (3.2/3.3/9.4/9.5), multi-page IA (4–9), engines (5.2/6.x/7.x/8.3), data architecture (Phase 2), performance (1.3/1.6/9.5), technology choices (Phase 3), testing (RED steps + suite), GitHub release (10.2/10.3).
- Every step is one action with a checkable result; no "TBD"; interfaces given for each task so a fresh implementer can work from task text + spec alone.
- Review-Focus failure modes (boot-on-old-data, starved pages, exam clock drift, legacy links, backup imports) each have a pinned test in tasks 1.2, 4.2, 6.3, 9.3, 2.6.
- Proportion: plan length ≈ design docs; execution budget dominated by Phases 3–9 (page construction).
