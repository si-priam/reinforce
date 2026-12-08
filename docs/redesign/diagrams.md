# Architecture Diagrams — Rainforce 2.0

> All diagrams are Mermaid, rendered natively on GitHub, and grounded in the verified source of Rainforce 1.2.2 plus the 2.0 design in the companion documents. Note on tooling: the Archify CLI could not be installed in the planning environment (registry timeout, two attempts); these Mermaid diagrams are the authorized fallback — no claim is made that a CLI-generated artifact exists. Evidence for every node/edge: `current-system-audit.md`, `data-architecture.md`, `product-information-architecture.md`, `internal-system-redesign.md`.

## 1. System architecture (2.0 target)

```mermaid
flowchart TB
    subgraph Desktop["Linux desktop · systemd user service"]
        Browser["Desktop browser (PWA)"] -->|"HTTP loopback only 127.0.0.1:4173"| Server
        subgraph Server["Bun runtime (Bun.serve)"]
            ServerRoot["server/index.ts — composition root"] --> Migrate["db/migrations.ts v1–v4"]
            Migrate --> Loader["db/content.ts — pack loader (version-gated, transactional)"]
            Loader --> DB[("SQLite rainforce.sqlite<br/>WAL · FK ON · v4 schema")]
            ServerRoot --> Router["http/router.ts — typed route table"]
            Router --> Domain["domain/ modules<br/>plan · learning · practice · revision ·<br/>vocabulary · analytics · ielts · mocks ·<br/>backup · datainspect"]
            Domain --> DB
            Router --> Static["static files + CSP/security headers<br/>deep-link fallback → index.html"]
        end
        Server --> AppDir["~/.local/opt/rainforce (app files)"]
        DB --> DataDir["~/.local/share/rainforce/rainforce.sqlite<br/>+ rainforce.sqlite.pre-2.0.bak"]
    end
    subgraph Client["Client bundle (bun build → assets/app.js)"]
        Entry["entry.ts"] --> Shell["AppShell: Sidebar · Topbar ·<br/>CommandPalette · Breadcrumbs"]
        Entry --> RouterC["router.ts — typed routes +<br/>legacy redirect table"]
        RouterC --> Pages["pages/ (22 routes: overview, plan, sat, ielts,<br/>practice, revision, analytics, resources, data, settings)"]
        Pages --> UI["ui/ component library<br/>(Button, Card, Dialog, Drawer, Table,<br/>Forms, Charts, EmptyState, …)"]
        Pages --> State["state/ signals stores"]
        State --> APIC["api/client.ts — typed fetch, error envelope"]
    end
    Browser -->|"loads bundle"| Client
    APIC -->|"JSON over loopback"| Router
    Client -.->|"Service worker: network-first shell,<br/>GET cache fallback offline"| Browser
    Content["content/packs<br/>sat-core · ielts-academic"] -->|"version bump only"| Loader
```

Boot path today (1.2.2, verified): unconditional re-seed (~700–1,000 autocommitted statements) → 5.2–5.7 s before listening. 2.0: `content_packs` version check → zero writes steady state → target < 300 ms.

## 2. Entity-relationship diagram (schema v4 — new/changed entities marked)

```mermaid
erDiagram
    content_packs ||..|| content : "gates seeding"
    campaign ||..o{ days : "start date drives current day"
    days ||--o{ tasks : "day_num"
    topics ||--o{ lessons : "topic_id"
    topics ||--o{ questions : "topic_id"
    topics ||--|| mastery : "topic_id"
    topics ||--o{ revision_queue : "topic_id"
    questions ||--o{ attempts : "question_id"
    questions }o--|| topics : "topic_id"
    practice_sessions ||--o{ attempts : "session-scoped answering"
    vocabulary ||--o{ vocabulary_reviews : "id"
    mock_tests }o--|| days : "planned_day 8 / 15"
    ielts_assessments ||--|{ ielts_assessment_scores : "assessment_id cascade"
    ielts_assessment_scores ||--|{ ielts_criterion_scores : "score_id cascade"
    settings ||..|| campaign : "targets vs campaign dates"
    app_state ||..|| settings : "resume position"

    content_packs {
        text pack_id PK
        integer version
        text kind
        text installed_at
    }
    campaign {
        integer id PK
        text start_date "default 2026-12-07"
        text created_at
        text updated_at
    }
    practice_sessions {
        integer id PK
        text mode "learning|exam"
        text filters_json
        text question_ids_json
        integer current_index
        text exam_state_json "timer · flags · results"
        text started_at
        text finished_at
    }
    vocabulary {
        integer id PK
        integer day_num
        text word UK
        text status
        text next_review
        real ease "NEW v4 default 2.5"
        integer reps "NEW v4"
        integer lapse "NEW v4"
    }
    attempts {
        integer id PK
        text question_id FK
        text topic_id
        text selected_answer
        integer correct
        text mode "learning|exam"
        integer time_ms
        text confidence
        text created_at
    }
    mastery {
        text topic_id PK
        text status "not-started→learned→practised→mastered"
        text lessons_read "NEW v4 resume"
    }
    ielts_assessments {
        integer id PK
        text assessment_type "listening…full-mock"
        text completion_state "planned|completed|reviewed"
        text resource_url
    }
    ielts_assessment_scores {
        integer id PK
        text component
        real band "0–9 half bands"
        integer raw_correct
        integer raw_total
    }
    mock_tests {
        integer id PK
        integer rw_score "200–800 SAT scale"
        integer math_score "200–800 SAT scale"
        text domain_results_json
    }
```

Unchanged tables (days, topics, tasks, lessons, questions, vocabulary_reviews, revision_queue, resources, desmos_lessons, ielts_criterion_scores, app_state, settings + columns) remain as in 1.2.2 (see `current-system-audit.md`).

## 3. Practice session data flow (2.0)

```mermaid
sequenceDiagram
    participant B as Browser (Preact page)
    participant S as Bun server (domain/practice.ts)
    participant D as SQLite
    B->>S: POST /api/practice/sessions {mode, filters, size}
    S->>D: INSERT practice_sessions (mode, question_ids_json, exam_state.started_at/ends_at)
    S-->>B: {sessionId, questions} (Learning: with hints; Exam: stems only)
    loop each question
        B->>S: POST /api/practice/sessions/:id/attempt {questionId, answer, timeMs, confidence}
        S->>D: INSERT attempts; UPDATE session.current_index
        S-->>B: Learning → verdict+explanation; Exam → recorded only (no reveal)
    end
    B->>S: POST /api/practice/sessions/:id/finish (client timer ≤ server ends_at)
    S->>D: UPDATE session finished_at, exam_state.results_json
    S-->>B: summary + per-question review (exam reveals answers now)
    Note over B,D: Reload mid-session → GET /api/practice/sessions/:id → resume with remaining server-authoritative time
    Note over S,D: Mistakes feed: wrong/unsure attempts → GET /api/practice/mistakes → re-quiz session
```

## 4. Navigation tree (2.0 — 22 routes)

```mermaid
flowchart LR
    Root((Rainforce)) --> Overview["/ Overview"]
    Root --> Plan["/plan + /plan/day/:n"]
    Root --> SAT["/sat workspace"]
    SAT --> SATMath["/sat/math"]
    SAT --> SATRW["/sat/reading-writing"]
    SAT --> Topic["/sat/topic/:id/:page"]
    SAT --> Desmos["/sat/desmos/:id"]
    SAT --> SATProg["/sat/progress"]
    Root --> IELTS["/ielts workspace"]
    IELTS --> Mod["/ielts/:module"]
    IELTS --> Mission["/ielts/mission/day-:n"]
    IELTS --> Assess["/ielts/assessments"]
    IELTS --> IELTSProg["/ielts/progress"]
    Root --> Practice["/practice"]
    Practice --> Session["/practice/session"]
    Practice --> Exam["/practice/exam"]
    Root --> Revision["/revision"]
    Revision --> Vocab["/revision/vocabulary"]
    Revision --> Mistakes["/revision/mistakes"]
    Root --> Analytics["/analytics"]
    Analytics --> Mocks["/analytics/mocks"]
    Analytics --> History["/analytics/history"]
    Root --> Resources["/resources"]
    Root --> Data["/data + /data/inspect"]
    Root --> Settings["/settings"]
```

Legacy 1.2.2 routes redirect into this tree via the map in `product-information-architecture.md` §4.

## 5. Content pack load & migration flow (boot)

```mermaid
flowchart TB
    Start[Server boot] --> OpenDB[Open SQLite · WAL · FK ON]
    OpenDB --> Mig{Run pending<br/>schema migrations}
    Mig -- "v3→v4 first boot" --> PreBak[Backup DB → .pre-2.0.bak<br/>integrity_check ok] --> Migrate[Transactional v4 DDL<br/>+ defaults + pack rows]
    Mig -- "steady state" --> Packs
    Migrate --> Packs{content_packs version<br/>== pack version?}
    Packs -- "yes (steady state)" --> Serve[Bun.serve listen<br/>target < 300 ms]
    Packs -- "no / first boot" --> Seed[Single transaction:<br/>load pack content, upsert pack row]
    Seed --> Serve
    Serve --> Routes[http/router.ts dispatch<br/>+ static + CSP + deep-link fallback]
```

## 6. Release pipeline (existing workflows, verified working)

```mermaid
flowchart TB
    Dev["feat/rainforce-2.0<br/>(small commits + tests)"] --> PR["Pull request → main"]
    PR --> CI["Bun CI (PR trigger)<br/>build + scripts/test.sh"]
    CI -- green --> Review[Diff review] -- approved --> Merge["Merge commit → main<br/>(no force-push)"]
    Merge --> PushCI["Bun CI (push trigger)"]
    PushCI --> Rel["Publish Rainforce Release<br/>(push to main · paths rainforce/**)"]
    Rel --> V["bash -n installer validation"]
    V --> T["Full test run"]
    T --> Pkg["tar -cJf Rainforce.tar.xz<br/>+ sha256"]
    Pkg --> Rel2["gh release create v2.0.0<br/>(duplicate-tag guard)"]
    Rel2 --> Verify["Verify: assets, checksum,<br/>clean-HOME install, migration fixture,<br/>deep-link redirects, perf gates"]
    Verify -- "all pass" --> Done[Delivery report]
    Verify -- "any fail" --> Fix["Fix → v2.0.1 (never overwrite v2.0.0)"]
```

## 7. Current-system architecture (1.2.2, for contrast — verified)

```mermaid
flowchart TB
    subgraph One["server/index.ts — 677 lines"]
        DDL[DDL + migrations v1–v3] --> Seed[Unconditional re-seed<br/>~700–1000 autocommits each boot]
        Seed --> API["20+ if-path API handlers"]
        API --> StaticS[Static files + CSP]
    end
    Seed --> DB[(SQLite v3)]
    Browser1["Browser · public/assets/app.js = client.ts copied verbatim (593 lines)"] -->|"fetch /api/bootstrap (211 KB)"| API
    Browser1 --> Render["render(): full #app innerHTML rebuild<br/>on every state change"]
```
