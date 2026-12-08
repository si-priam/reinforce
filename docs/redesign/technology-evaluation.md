# Technology Evaluation — Rainforce 2.0

> A comparison of credible alternatives for each major decision, the evidence used, and the decision. The mandate: complete freedom of languages/frameworks; no stack preservation for sentimental reasons; no rewrite for fashion. The evaluation below is grounded in the verified properties of this specific product (single-user local app, loopback-only, Linux desktop, Bun-tested installer/CI/release, 67 questions today, growth to larger libraries) — see `current-system-audit.md` for the measured facts.

## Decision 1 — Server runtime and database

| Option | Strengths | Weaknesses (for this product) | Evidence base |
| --- | --- | --- | --- |
| **Bun + bun:sqlite (KEEP)** | Single runtime already validated by tests, CI, 4 releases, installer; `Bun.serve` + native SQLite with WAL; zero-dependency local deploy; TS end-to-end | Smaller ecosystem than Node; single-vendor runtime | Verified: full test suite passes on Bun 1.3.14; release pipeline ships a Bun app 4× successfully; installer validated |
| Node + better-sqlite3 | Largest ecosystem | Adds npm dependency chain + native builds; no benefit measured; invalidates current CI/install/test contracts | No measured need |
| Rust (axum + rusqlite) | Top-tier memory/safety/perf | 2–3× implementation time; rewrite of installer/CI/release test contracts; performance is not the constraint for a single-user local app (API p95 ≈ 1.7 ms today) | Measured: all API responses < 5 ms — server speed is not a bottleneck |
| Go | Simple static binary | Same rewrite cost as Rust; no ecosystem need | No measured need |
| Python (FastAPI + sqlite) | Fast to write | Runtime install burden on target desktops; slower; weaker fit for a systemd-loopback static-serving app | Product runs on user Linux desktops with Bun only |

**Decision: keep Bun + bun:sqlite.** No measured bottleneck exists on the server path; the runtime is proven in this exact repo's pipeline; a rewrite spends the budget where there is no evidence of need. The performance problem that *does* exist (5.2 s boot) is an algorithmic defect (unconditional re-seeding), not a runtime defect — fixed in `data-architecture.md`.

## Decision 2 — Frontend architecture

The verified core defect: `render()` rebuilds the entire `#app` innerHTML on every interaction (focus loss, scroll jumps, listener churn), and the whole app is one 593-line file with manual `esc()` discipline.

| Option | Rationale for/against |
| --- | --- |
| Vanilla TS, modularized (components as functions + manual partial re-render) | No deps, but re-implements a reactive framework badly: every dialog/tab/flashcard/exam-timer needs hand-written DOM sync; the defect class returns as subtle bugs |
| **Preact + htm + @preact/signals (CHOSEN)** | 4 KB vendored runtime; real component model with fine-grained updates (fixes the defect class by construction); `htm` = no JSX/build complexity; works with Bun's bundler; template interpolation is text-safe by default (XSS surface shrinks vs string HTML) |
| React 18 + Vite + shadcn/ui | Full shadcn compatibility (the skill's target), huge ecosystem | Heavier payload (~45 KB gzip), React license/maintenance overhead for a local tool, Vite toolchain on top of Bun adds complexity; shadcn requires Tailwind — two more build dependencies for a zero-dependency product |
| Lit | Web components, small | Signals story weaker; template ergonomics for lists/tables inferior to htm for this scale |
| Svelte / Solid / Qwik | Excellent perf | Compiler toolchains beyond Bun's native bundling; adds bespoke build config; single-maintainer product favors boring, boring-compatible choices |

**Decision: Preact + htm + @preact/signals.** Rationale: smallest change that removes the verified defect class; ~4 KB runtime cost, vendored and bundled at build time into static `assets/app.js` (the shipped app remains self-contained static files — no CDN, no runtime services, offline-capable, consistent with the local-first model). `preact` and `htm` are dev/build-time dependencies only, resolved by Bun's package manager during CI/install builds.

**Explicit note on shadcn (per mandate):** the shadcn skill is a React+Tailwind component rulebook and its CLI targets React projects with `components.json` + Tailwind. It is **not adopted as a dependency**; its principles ARE adopted in our own component system: semantic tokens (no raw colors), compose-don't-reinvent, built-in variants before custom styles, form field semantics (`aria-invalid`, described-by), dialogs always titled, full card composition, empty/loading states as first-class, "search the registry before hand-rolling" → our `ui/` library is the registry. This is recorded as *methodology adoption, not skill usage*.

## Decision 3 — Styling and design system

| Option | Rationale |
| --- | --- |
| **Custom CSS with design tokens (CHOSEN)** | Token layer (`tokens.css` with `[data-theme]` light/dark + semantic colors) + component classes; zero toolchain; matches zero-dependency model; full control of the Windows 11-inspired spec in the design doc |
| Tailwind CSS v4 | Utility completeness; but another build dependency + class soup in a hand-maintained product; token discipline achieves the consistency goal without it |
| CSS Modules / vanilla-extract / PandaCSS | Build-tool coupling for marginal benefit at ~30 components |

**Decision: token-driven custom CSS** (one `design/` folder: `tokens.css`, `base.css`, `components.css`, imported by the bundler). Discipline enforced by review checklist (tokens only, no raw hex outside tokens.css).

## Decision 4 — Icons and charts

- **Icons**: hand-vendored inline SVG set (~36 icons, 24×24, 1.5 stroke) in a single `Icon` component — no icon font, no network, currentColor, aria-hidden. (Lucide-style paths authored inline; icon library downloads are unnecessary.)
- **Charts**: custom lightweight SVG components (line/bar/stacked/donut) — the analytics surface is modest (trend, heat, distribution); a chart library (Chart.js ≈ 60 KB) is disproportionate; SVGs are theme-token colored and screen-reader-summable.

## Decision 5 — Build system

- `bun build src/entry.ts --target browser` → `public/assets/app.js` (+ `--splitting` when the app grows; single file for 2.0 with `cache-bust` naming). Build-time only; no Vite/esbuild config layer on top.
- Server code stays TypeScript executed directly by Bun (as today — no server build step, per current proven pipeline).

## Decision 6 — Testing

- Keep the existing Bun acceptance-test harness (`scripts/test.ts` spawning isolated servers) and extend it: every new endpoint family gets acceptance cases; data migration v3→v4 gets fixture tests; pack idempotency gets a zero-writes-on-second-boot assertion; session resume and exam timing get dedicated tests.
- Add a lightweight client smoke layer: `bun test` for pure client modules (router map, redirect table, SRS math, interval math) — the SRS and interval logic lives in shared pure modules testable without a browser.
- Visual verification: Build Mode performs screenshot passes per page family in both themes (recorded as evidence in the delivery report); not automated in CI for 2.0 (documented as follow-up, not silently claimed).

## Decision 7 — Multi-language?

No. All TypeScript (single language across server/client/content) — for a single-maintainer local product, language uniformity is a feature. A Rust/Go component would only be justified by a measured hotspot that does not exist (all API p95 < 5 ms measured).

## Summary table

| Layer | Choice | Type | Change from 1.2.2 |
| --- | --- | --- | --- |
| Runtime | Bun | keep | — |
| Server | Bun.serve + modular TS server | keep runtime, restructure | monolith → modules |
| Database | SQLite (bun:sqlite), WAL, FK | keep | additive v4 |
| Frontend | Preact + htm + signals | **new** | string templates → components |
| Styling | token CSS system | keep approach, rebuild | tokens preserved in spirit, new scale |
| Icons | inline SVG set | **new** | text glyphs out |
| Charts | custom SVG | **new** | — |
| Build | bun bundler | **new step** | file copy → real bundle |
| Tests | Bun acceptance + pure-module tests | extend | — |
| CI/release | existing workflows | keep | version 2.0.0 |

Risk of the one new dependency (Preact/htm/signals): mitigated by (a) vendored build output — runtime never resolves packages; (b) it is removable in principle (components would need rewrite); (c) tiny API surface; (d) fallback documented. The alternative — staying fully vanilla — was rejected because it reproduces the verified rendering defect class by hand.
