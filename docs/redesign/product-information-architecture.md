# Product Information Architecture — Rainforce 2.0

> The complete page tree, per-page specifications, and the legacy→new route map. Every page is specified with: purpose, primary data (API), user actions, and required states (loading/empty/error). This replaces the single-page "command center" model of 1.2.2.

## 1. Navigation tree

```
Rainforce
├── Overview                     /
├── Plan                         /plan
│   ├── Day detail               /plan/day/:n            (n = 1..19)
│   └── (task interaction via drawer, not a separate page)
├── SAT Workspace                /sat
│   ├── Math                     /sat/math                (domains → topics grid)
│   ├── Reading & Writing        /sat/reading-writing
│   ├── Topic lesson             /sat/topic/:topicId/:page   (foundation | advanced)
│   ├── Desmos mini-course        /sat/desmos              (9 lessons; /sat/desmos/:id)
│   └── SAT Progress             /sat/progress
├── IELTS Workspace              /ielts
│   ├── Modules                  /ielts/:module           (listening | academic-reading | writing-task-1 | writing-task-2 | speaking)
│   ├── Missions                 /ielts/mission/day-:n    (fixed missions incl. Day 12 full mock)
│   ├── Assessments              /ielts/assessments       (score tracker CRUD)
│   └── IELTS Progress           /ielts/progress
├── Practice                     /practice
│   ├── Session runner           /practice/session        (resumable learning session)
│   └── Examination Center       /practice/exam           (timed module simulator)
├── Revision                     /revision
│   ├── Vocabulary deck          /revision/vocabulary     (380 words, search, filters, due)
│   └── Mistake Library          /revision/mistakes       (missed/uncertain items, re-quiz)
├── Analytics                    /analytics
│   ├── Mock & assessment results /analytics/mocks         (SAT section scores + IELTS bands history)
│   └── Attempt history          /analytics/history        (paginated, filterable log)
├── Resources                     /resources
├── Data                         /data
│   ├── Import & Export          /data                    (backup/restore/danger zone)
│   └── Data inspection           /data/inspect            (record counts, integrity check)
└── Settings                      /settings               (campaign targets, appearance, about)
```

Sidebar groups: **Workspace** (Overview, Plan) · **SAT** (workspace + children) · **IELTS** (workspace + children) · **Shared** (Practice, Revision, Analytics, Resources) · **System** (Data, Settings).

## 2. Page specifications

### Overview — `/`
- **Purpose**: answer "what do I do now" in < 5 seconds; the campaign pulse.
- **Data**: `/api/bootstrap` (slim shell: campaign summary, today's day + tasks, due counters, mastery counts, latest mock result) — target < 25 KB.
- **Sections**: Today card (day number, phase, focus, next uncompleted task with primary CTA); Due strip (revision topics / vocabulary / lessons); Checkpoint radar (next mock date, last scores, both scales side-by-side but visually distinct); Streak/consistency mini-chart (task completions last 7 days).
- **Actions**: open next task (drawer), jump to day, start due revision, open exam center.
- **States**: first-run empty (campaign not started), all-complete (taper/celebratory honest state), offline (banner).
- **Removed vs 1.2.2**: the 4-widget right rail (moved to their owning pages); hero duplication of mission text.

### Plan — `/plan`, `/plan/day/:n`
- **Purpose**: the 19-day campaign spine: see the whole arc, enter a day, execute tasks.
- **Layout**: phase-sectioned vertical timeline (Foundation / Checkpoint 1 / Correction / Checkpoint 2 / Consolidation / Taper) with sticky phase headers — replaces the 19 identical cards scroll; compact row per day (date, topics, progress, checkpoint flag); day detail = header + task list + IELTS missions inline.
- **Day detail data**: `/api/plan/day/:n` (day, tasks with status, topic titles, mission info).
- **Actions**: toggle task (optimistic + persisted), open task drawer (description, links, topic jump), previous/next day, open checkpoint entry when day 8/15.
- **Task drawer**: description, estimate, topic link, "Open" CTA, complete toggle; replaces `/task/:id` page.

### SAT Workspace — `/sat`
- **Purpose**: SAT-specific command surface: where am I, what's next, how far along.
- **Sections**: progress by domain (Math + R&W mastery heat strip), next topics (from day plan), lesson continuity ("resume: Algebra foundations p.2"), checkpoints, Desmos mini-course entry.
- **Data**: `/api/sat/overview`.

### `/sat/math`, `/sat/reading-writing`
- **Purpose**: browse the curriculum by official domain and topic.
- **Layout**: domain cards → topic grid (status chips: not started / learned / practised / mastered; prerequisite badges; question counts).
- **Actions**: open topic, filter by status/domain, search topics.
- **Data**: `/api/sat/topics?subject=math|rw` (paginated later when content grows).

### Topic lesson — `/sat/topic/:topicId/:page`
- **Purpose**: read the lesson; complete it here.
- **Content**: foundation/advanced tabs (as today's 2-page model), worked example, visual model.
- **NEW on-page completion control**: "Mark lesson complete →" primary CTA at the end of each page (writes the same task-completion + revision-queue enrollment the calendar checkbox performs) — fixes the verified defect that completion was only reachable from the calendar.
- **Side rail (slim)**: prerequisites (linked), status, related questions count with "Practice this topic" CTA.
- **Data**: `/api/sat/topic/:id` (existing, kept), plus `/api/tasks/:id` for completion.

### `/sat/desmos`, `/sat/desmos/:id`
- Desmos mini-course: 9 lessons index + lesson page with practice prompt. Moves out of top-level nav (it is SAT-specific).

### `/sat/progress`
- **Purpose**: SAT-only mastery map (not mixed with IELTS).
- **Sections**: mastery status counts by domain, accuracy by domain/difficulty, topics needing work (ranked), vocabulary day coverage.

### IELTS Workspace — `/ielts`
- **Purpose**: IELTS-specific command surface with the assessment boundary statement **once**.
- **Sections**: module grid (Listening / Academic Reading / Writing T1 / Writing T2 / Speaking) each with progress (lessons read, assessments logged, latest band); fixed mission timeline (incl. Day 12 full mock); entry to score tracker.
- **Data**: `/api/ielts/overview`.

### `/ielts/:module`
- Module lesson page (as current renderIeltsModule, restyled): lesson content + pillar-linked actions + related resources; per-module progress.

### `/ielts/assessments`
- **Purpose**: the score tracker (manual-entry, band-validated CRUD) — currently `renderIeltsAssessments` + form.
- **Improvements**: table with type/date/provider filters + band summary; create/edit in a **Dialog** (not full-page form); full-mock rows expand to component + criterion bands; delete guarded; per-type guidance text (one place).
- **Data**: existing `/api/ielts/assessments` (kept as-is; validation logic preserved).

### `/ielts/progress`
- Band history charts per component, trend across assessments, raw-correct conversion notes for L/R, test-day countdown.

### Practice — `/practice`
- **Purpose**: build and start a question set; see pool stats.
- **Layout**: single builder card: subject/domain/difficulty/topic filters + set size + mode choice (Learning / Examination) — one CTA "Start session". Pool summary line (67 original items, per-filter counts). Honest boundary notice (original items, not College Bank content) appears here once.
- **Session runner** — `/practice/session`: question-by-question flow with staged hints, confidence tagging, keyboard answering (1–4 / Enter), progress bar, autosave to server session; **resumable after reload** (new server-side session store).
- **Examination Center** — `/practice/exam`: the timed module simulator (27 R&W q / 32 min; 22 Math q / 35 min; flag & return; reveal only after submit). NEW: server-side session with timer authority, resume if the page reloads within the window, submit-on-timeout, and a results screen with per-question review.
- **Data**: existing `/api/questions` (filters kept) + new `/api/practice/sessions` endpoints.

### Revision — `/revision`
- **Purpose**: the spaced-repetition hub: what is due now, across topics and vocabulary.
- **Sections**: due dashboard (topics due with difficulty tags, vocab due count), review-now flows: topic card rating (known/unsure/missed — same API), vocab flashcard flow (flip + self-grade); scheduler stats (queue by day).
- **Data**: `/api/revision/queue` (new endpoint wrapping existing logic).

### `/revision/vocabulary`
- Full 380-word deck: search (FTS), filter by day/status/due; word rows with reveal; flashcard mode for due set. Replaces `/vocabulary/day-n` (day parameter becomes a filter; deep link redirects).

### `/revision/mistakes` (NEW)
- **Purpose**: the mistake library — every wrong or low-confidence attempt + every missed/unsure vocab item in one re-quiz-able list.
- **Sections**: wrong answers grouped by topic with the chosen vs correct answer + explanation retrieval; "Re-quiz these" → creates a practice session filtered to the mistake set.
- **Data**: new `/api/practice/mistakes` (reads attempts + vocabulary_reviews; no new tables needed).

### Analytics — `/analytics`
- **Purpose**: performance over time, honestly computed.
- **Sections**: KPI strip (accuracy with sample size, pace s/q, streak, coverage); accuracy trend (7-day rolling); domain heat map; weakness ranking (accuracy × recency × volume); pace distribution; activity calendar.
- **Data**: `/api/analytics` (redesigned: series + aggregates with pagination).

### `/analytics/mocks`
- Mock & assessment results: SAT checkpoint table (Day 8 / Day 15, section scores 200–800, domain JSON display) + IELTS assessment history (bands 0–9) — both on their own scales, visually separated; entry forms as dialogs.
- **Data**: existing `/api/mock` + assessments endpoints.

### `/analytics/history`
- Paginated attempt log (date, question, topic, mode, correct, confidence, time); filters by outcome/topic/mode; CSV export of the visible page (local download).

### Resources — `/resources`
- Curated links grouped (Official / Partner / Tools / Community), each with the "supports" and "recommended" context from data; search + kind filter. External links open in new tab with `noopener` (as today).

### Data — `/data`, `/data/inspect`
- **Purpose**: the only place data is imported, exported, reset, or inspected.
- **Sections**: Export backup (v3 JSON download); Import (file picker + preview summary + confirm; v1/v2/v3 accepted; replaces progress as today — stated plainly); Integrity inspection (per-table record counts, `PRAGMA integrity_check` output, DB size, schema version, content pack versions); **Danger zone**: reset study progress (typed confirmation, exactly as today) — isolated, styled as danger.
- **Data**: existing `/api/export` `/api/import` `/api/reset` + new `/api/data/inspect`.

### Settings — `/settings`
- Campaign targets (deadline, daily hours, target/acceptable/stretch totals with sum validation — same rules), appearance (theme light/dark/system, text size, density), start date (NEW: campaign start, default 2026-12-07, editable — replaces the hardcoded constant), About (version, local paths, service controls link, honest-boundary summary).

## 3. Global furniture

- **Command palette** (Ctrl+K): fuzzy search over pages, topics, vocabulary words, actions ("start exam", "export backup"); keyboard-only alternative to every nav click.
- **Toasts** for write outcomes; **save-state indicator** persists in topbar (existing concept preserved).
- **Breadcrumbs** inside SAT/IELTS/Analytics sub-trees.
- **Contextual drawers**: task detail (from plan/overview), question review (from mistake library), assessment detail (from tracker).
- **Offline banner** when writes fail; service-worker behavior unchanged (network-first shell, cached GET fallback).

## 4. Legacy route compatibility map (redirects)

| Legacy route (1.2.2) | 2.0 route | Mechanism |
| --- | --- | --- |
| `/` | `/` (Overview) | same |
| `/home` | `/` | client redirect |
| `/plan` | `/plan` | same |
| `/task/:id` | `/plan/day/:n` + task drawer | server finds day for task; client opens drawer |
| `/math` | `/sat/math` | redirect |
| `/reading` | `/sat/reading-writing` | redirect |
| `/math/:domain/:topicId/:page` | `/sat/topic/:topicId/:page` | redirect (domain segment dropped; topic ids stable) |
| `/reading/:domain/:topicId/:page` | `/sat/topic/:topicId/:page` | redirect |
| `/desmos`, `/desmos/:id` | `/sat/desmos`, `/sat/desmos/:id` | redirect |
| `/vocabulary`, `/vocabulary/day-:n` | `/revision/vocabulary?day=n` | redirect (day preserved as filter) |
| `/practice` | `/practice` | same (new session routes additive) |
| `/mocks`, `/mocks/day-:n` | `/analytics/mocks` | redirect |
| `/revision` | `/revision` | same |
| `/analytics` | `/analytics` | same |
| `/resources` | `/resources` | same |
| `/ielts` | `/ielts` | same |
| `/ielts/assessments` | `/ielts/assessments` | same |
| `/ielts/mission/day-:n` | `/ielts/mission/day-:n` | same |
| `/ielts/:module` | `/ielts/:module` | same |
| `/settings` | `/settings` | same |

Persisted `app_state.last_route` values are mapped through the same table at first 2.0 boot (one-time server-side normalization; old routes never 404 for bookmarks because the server's deep-link fallback serves the shell and the client router performs the redirect).

## 5. Page count discipline

22 routes + 5 dynamic families (day, topic, desmos, module, session) — each with a distinct job and spec. Any future page proposal must state: purpose, data, actions, states — and remove or absorb an existing surface if it overlaps (avoiding page proliferation as required).
