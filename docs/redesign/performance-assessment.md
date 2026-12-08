# Performance Assessment — Rainforce 2.0

> Measured baselines (verified this session), the fixes, the targets, and how each target will be verified in Build Mode. No optimization is planned without a measured cause (per the mandate: no guessing, no rewriting working systems without evidence).

## 1. Baselines (Rainforce 1.2.2, measured 2026-12-09)

| # | Metric | Baseline | Cause (verified) |
| --- | --- | --- | --- |
| P1 | Server cold start → healthy | **5.70 s** (5716/5697/5703 ms) | unconditional per-boot re-seeding: ~700–1,000 autocommitted statements before `Bun.serve` listens |
| P2 | Server warm restart → healthy | **5.23 s** (5265/5204 ms) | same — paid on every boot regardless of existing data |
| P3 | `/api/bootstrap` | 4.48 ms / **211,574 B** | whole-world payload (all days, tasks, topics with content, vocab, IELTS statics, stats) fetched on every page load |
| P4 | `/api/analytics` | 1.66 ms / 95,752 B | up to 1000 aggregated rows, unpaged |
| P5 | `/api/questions?limit=120` | 1.47 ms / 83,136 B | full question payloads |
| P6 | Home → networkidle | ≈ 682 ms | SW-cached shell + 211 KB bootstrap parse + full innerHTML render |
| P7 | Interaction render | full-page innerHTML rebuild | verified in source: every state change reconstructs `#app` |
| P8 | Other API p95 | < 5 ms | server compute is NOT a bottleneck |

## 2. Fixes mapped to causes

| Baseline | Fix | Where |
| --- | --- | --- |
| P1, P2 | content-pack versioning: zero content writes on steady-state boot; single transaction when a pack version changes | `data-architecture.md` §3 |
| P3 | slim shell bootstrap (≤ 25 KB) + per-view endpoints + lazy fetching + skeletons | IA + internal-system docs |
| P4 | paged/decomposed analytics endpoints | internal-system doc §4 |
| P5 | question list returns card summaries; full payload only on session start (ids already shipped) | practice engine doc |
| P6 | small shell + targeted renders + bundled assets with cache-busting names | client architecture doc |
| P7 | Preact signals fine-grained updates | technology-evaluation doc |
| P8 | no action needed — server compute is already fast on loopback | — |

## 3. Performance targets (2.0 acceptance gates)

| # | Metric | Target | Verification method (Build Mode) |
| --- | --- | --- | --- |
| T1 | Steady-state boot (2nd+ start, no pack change) | **< 300 ms** to `/api/health` 200 (goal 150 ms) | timed health-check loop ×5, fresh + reused DB, on the CI runner and locally |
| T2 | First boot with pack change | **< 1.5 s** | same loop after a version bump |
| T3 | `/api/bootstrap` payload | **≤ 25,000 B** | `curl -w %{size_download}` ×3 |
| T4 | `/api/analytics/*` (each) | ≤ 30 KB, p95 ≤ 15 ms | curl + timing ×10 per endpoint |
| T5 | Any list page first meaningful render (loopback) | ≤ 250 ms after fetch | browser timing marks recorded via headless run |
| T6 | Interaction (task toggle, vocab grade, tab switch) | no full-page re-render; DOM patch only (assert via MutationObserver count in test) | headless browser probe |
| T7 | Exam timer drift | server-authoritative clock; client display drift < 250 ms over 10 min | session endpoint tests |
| T8 | Bundle size | app bundle ≤ 120 KB min+gzip approx. (Preact+app), styles ≤ 40 KB | `ls` + gzip check |
| T9 | Cold navigations (client route change, warm cache) | ≤ 100 ms to first paint of new view | headless timing |
| T10 | API p95 (non-bootstrap) | ≤ 10 ms at 10× current content volume (670 questions, 3,800 vocab fixture) | seeded perf fixture test |

## 4. Workloads and fixtures

- A performance fixture script will build an enlarged synthetic dataset (10× questions, 10× vocab, 5× attempts) in an isolated DB to validate list endpoints, search (FTS), and analytics at future scale — executed in Build Mode as part of acceptance, results recorded in the delivery report.
- All timings measured on loopback (the product's only deployment mode) with `curl -w` and headless-browser marks; each reported number will carry its command so it can be reproduced.

## 5. Reliability targets

| Concern | Baseline | Target |
| --- | --- | --- |
| Boot crash behavior | unhandled top-level throw = systemd restart loop (Restart=on-failure exists) | migration failures produce clear console error + exit; server refuses to start rather than corrupt data |
| Write failures | surfaced to client (kept) | same + toast + retry for idempotent ops |
| Update flow | network-first shell; stale-cache risk after release | cache name versioned per release; post-release verification step |
| Data integrity | WAL, FK, integrity_check on install | + integrity check in Data → Inspect; migration pre-backup |

## 6. Explicitly not optimized (evidence)

- Server response times (already sub-5 ms p95 — no need).
- V8/JSC or runtime-level tuning — no measured bottleneck.
- Bundle splitting — single-file app bundle at current size is within target; revisit if T8 fails.
