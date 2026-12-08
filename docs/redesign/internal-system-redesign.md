# Internal System Redesign — Rainforce 2.0

> How the four engines and application operations are reconstructed. Each section states: what exists today (verified), the defect/limitation, the 2.0 design, and what is explicitly preserved. SAT + IELTS integration with their distinct scoring systems is preserved throughout.

## 0. Server decomposition (the foundation for everything below)

Today: one 677-line file mixing DDL, migrations, seeding, 20+ endpoints, validation, static serving, and security headers.

2.0 module layout (server side, all Bun/TypeScript, no new runtime deps):

```
rainforce/
├── server/
│   ├── index.ts                 # composition root: open DB → migrate → load packs → serve
│   ├── db/
│   │   ├── connection.ts        # open, PRAGMAs (WAL, foreign_keys), path resolution
│   │   ├── schema.ts             # baseline DDL (idempotent CREATE IF NOT EXISTS)
│   │   ├── migrations.ts         # versioned migration registry (v4 + future)
│   │   └── content.ts            # content-pack loader (version-gated, transactional)
│   ├── http/
│   │   ├── router.ts             # typed route table, method dispatch, 404/405
│   │   ├── respond.ts            # json/err helpers, security headers, logging
│   │   └── validate.ts           # small validation helpers (band, date, int bounds)
│   ├── domain/                   # pure logic + queries per engine
│   │   ├── plan.ts               # days/tasks/current-day/campaign
│   │   ├── learning.ts           # topics/lessons/mastery/lesson completion
│   │   ├── practice.ts           # questions, attempts, sessions, exam state
│   │   ├── revision.ts           # queue, ratings, intervals
│   │   ├── vocabulary.ts         # deck, reviews, search
│   │   ├── analytics.ts          # aggregates, series, weaknesses, history
│   │   ├── ielts.ts              # assessments CRUD + validation (logic preserved)
│   │   ├── mocks.ts              # SAT mock records
│   │   ├── resources.ts          # curated links
│   │   ├── backup.ts             # export/import/reset (v3 format)
│   │   └── datainspect.ts         # counts, integrity check
│   └── routes.ts                 # wires domain handlers to paths (single source of truth)
└── content/
    ├── packs.ts                   # pack registry (id, version, contents loader)
    ├── sat-core/                  # curriculum.ts, questions, plan, vocabulary (moved from data/)
    └── ielts-academic/            # ielts.ts content (moved from data/)
```

Rules: domain modules receive the `Database` handle (dependency-injected, no globals); route table is data, not if-chains; every handler returns typed responses; seeding only runs through the content loader.

## 1. Learning engine

**Today**: 2 lesson pages per topic (foundation/advanced JSON in `lessons`); completion only by ticking the calendar task; prerequisites displayed but unused; no resume indicators.

**2.0**:
1. **On-page lesson completion** (fixes verified defect): the lesson page owns a "Mark lesson complete" CTA that performs exactly what the task toggle does today — set task completed + `mastery.status='learned'` (if was not-started) + `lesson_completed_at` + enroll topic in `revision_queue` (2-day first interval). Same DB effects, now reachable where the learner is.
2. **Resume affordance**: `app_state.last_anchor`-style positioning extended — the lesson page records the last viewed page per topic (`lessons_read` column on `mastery`) so SAT Overview can say "resume: Advanced page".
3. **Prerequisite chains become navigational**: topic pages and the SAT workspace render prerequisite topics as links with status chips; "needs-work" prerequisite warnings on topic entry (soft guidance, never blocking — the fixed campaign already sequences topics).
4. **Content packs** (see data-architecture.md): lesson content is loaded from versioned packs, editable without app code.
5. **Checkpoint quiz per topic**: existing questions API scoped by topic, rendered inline at the end of lesson pages ("6-question checkpoint") — reuses practice engine, no new tables.

**Preserved**: the two-page lesson model (Foundation + Intermediate, Advanced + Complete Revision), lesson JSON shape, mastery state machine (not-started → learned → practised → mastered).

## 2. Practice engine

**Today**: Learning Mode + Examination Mode module simulator (27 R&W q/32 min; 22 Math q/35 min; flag/review; reveal after submit). Client-held session state — reload loses it; no mistake surfacing; stats() embedded in attempt responses.

**2.0**:
1. **Server-side sessions** (new table `practice_sessions`): create session (filters, mode, selected question ids, index), advance, persist per-question attempts, finish → summary. Learning and Examination sessions share this store; exam sessions add `exam_state_json` (started_at, ends_at, flags, submitted_at, results).
   - `POST /api/practice/sessions` {mode, filters|questionIds, size} → {sessionId, questions[redacted]}
   - `GET /api/practice/sessions/:id` → session (for resume after reload)
   - `POST /api/practice/sessions/:id/attempt` (replaces the current attempt endpoint contract; records the attempt, returns verdict + explanation — Learning mode — or "recorded" only — Examination mode, no reveal before submit)
   - `POST /api/practice/sessions/:id/finish` → {summary, per-question review for exam}
2. **Examination timer authority moves server-side**: ends_at set at creation; client renders countdown; on finish/timeout the server validates elapsed time; resume within the window allowed (honest: a reloaded exam continues with remaining time).
3. **Mistake library integration**: wrong answers and `confidence in {unsure, guess}` attempts feed `/api/practice/mistakes`; "re-quiz my mistakes" creates a session from the mistake set.
4. **Session continuity**: Overview and Practice pages show "resume session" banners for open sessions (learning or exam-in-window).
5. **stats() decoupled**: attempt responses no longer embed the full stats blob; the client refreshes targeted counters via slim endpoints (`/api/bootstrap` shell re-fetch or scoped counters).

**Preserved**: staged hints data + reveal-after-submit semantics; the official module timing constants; question pool honesty notice (original items only); numeric-answer SPR parsing rules (fractions, commas, unicode minus — port `parseNumeric` verbatim into `domain/practice.ts` with its tests).

## 3. Revision engine

**Today**: vocabulary fixed intervals (known +7d / unsure +1d / missed +0.25d); topic ladder doubles from 2 capped at 7d; queue difficulty tags. Works, but not adaptive or configurable; no mistake library.

**2.0**:
1. **Vocabulary SRS v2 (SM-2-lite)**: each word gains `ease REAL DEFAULT 2.5`, `reps INTEGER`, `lapse INTEGER`; the three-button rating maps to quality {known: 4, unsure: 3, missed: 2}:
   - missed → interval 0.25d, ease −0.2 (floor 1.3), reps reset
   - unsure → interval 1d, ease −0.05
   - known → interval = round(reps==0 ? 1 : reps==1 ? 3 : reps==2 ? 7 : min(180, interval × ease))d, ease +0.05 (cap 2.8)
   - correct_streak preserved for display.
   Rating stays the same 3 buttons (no new UI burden); the intervals become adaptive. `vocabulary_reviews` gains `ease_after` for auditability. **Migration**: existing rows initialize ease 2.5 / reps 0; existing next_review dates honored.
2. **Topic ladder extended**: 2 → 4 → 7 → 14 → 21 days cap (missed resets to 1d). Same 3-button UX.
3. **Mistake library** (per practice section): missed vocab + wrong attempts joined, re-quiz action.
4. **Scheduler dashboard**: next-7-days due histogram, per-day counts; overdue highlighted; "review now" flows for both topics and vocab.
5. **Configurable revision rules** (future-growth requirement): rule constants (interval caps, ease bounds) live in `settings` as JSON (`revision_config_json`) with safe defaults; not exposed as UI in 2.0 beyond the defaults — extension point documented.

**Preserved**: `revision_queue` table contract, rating vocabulary (known/unsure/missed), vocabulary status mapping (learned/uncertain/missed).

## 4. Analytics engine

**Today**: one aggregate function `stats()` embedded in bootstrap and several POST responses; attemptGroups ≤1000 rows; no trends/pace/weakness ranking; zero-state shows empty cards.

**2.0**:
1. **Decoupled endpoints**: `/api/analytics/summary` (KPIs), `/api/analytics/trend` (daily accuracy/attempt series), `/api/analytics/domains` (per-domain accuracy/mastery heat), `/api/analytics/weakness` (ranking: score = (1−accuracy) × min(recency-weighted volume) × difficulty weight), `/api/analytics/pace` (seconds/question distribution by mode), `/api/analytics/history` (paginated attempt log with filters), `/api/analytics/mocks` (SAT section scores + domain JSON), `/api/ielts/progress` (band series per component).
2. **Honest empty states**: no-attempts states render guidance ("accuracy appears after your first 10 attempts"), not zero cards (fixes verified UX defect).
3. **Both scales, never mixed**: SAT panels label 200–800 sections; IELTS panels label 0–9 bands; visual separation by workspace and panel; no combined "score".
4. **Sample-size honesty**: every percentage shows n (as the current disclaimers demand, now enforced at data layer).
5. **CSV export** of attempt history page (local download).

**Preserved**: mastery counts, mock domain results JSON, due topics/vocab feeds for the Overview.

## 5. Application operations

| Concern | Today | 2.0 |
| --- | --- | --- |
| State | one global `state` object; whole-page innerHTML re-render; focus/scroll loss | Preact signals stores per domain (`state/session.ts`, `state/plan.ts`, …); targeted component updates; focus/scroll preserved |
| Routing | string-matching if-chain in `render()` | typed route table with params + guards + redirect map (legacy routes) |
| Data fetching | one 211 KB bootstrap | slim shell bootstrap (< 25 KB) + per-view endpoints, loading skeletons per region |
| Search | none | command palette (pages/actions) + vocab FTS + question/topic filters; `/` focuses search |
| Persistence | route + selected day in `app_state` | same + last anchor per lesson + open session ids for resume |
| Background work | service worker (network-first shell, GET cache) | unchanged behavior; version bump per release (`rainforce-shell-v6`, `data-v3`) |
| Recovery | documented manual steps | same flows surfaced in Data → Inspect (integrity check button, backup restore path) |

## 6. Learning/practice/revision/analytics data contracts

All endpoints return `{data}` or `{error}` with the same error envelope as today; the client's API layer normalizes failures to toasts + banner (never silently). Attempt/session/mistake write endpoints are idempotent where safe (task toggles, ratings) and strictly validated where not (IELTS bands, mock scores — validation logic ported verbatim).

## 7. What deliberately does NOT change

- The campaign's fixed, sequential nature (19 days, fixed checkpoints Dec 14 / Dec 21, Day 12 IELTS full mock, no dynamic regeneration — per product requirements).
- Manual IELTS assessment entry with band validation (0–9, half bands, criteria sets).
- Bluebook checkpoints as external official tests with manually entered section scores.
- Original-question honesty notices.
- The 200–800 vs 0–9 score separation.
- The local-first, loopback-only, no-account model.
