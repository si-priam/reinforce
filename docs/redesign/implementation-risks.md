# Implementation Risks — Rainforce 2.0

> Risk register with likelihood, impact, mitigation, and contingency. Risks are revisited at each phase gate; any risk that materializes is logged in `.planning/rainforce-next-generation/task_plan.md` (Errors Encountered) per the planning-with-files discipline.

## High-severity risks

### R1 — Study data loss during schema v4 migration
- **Likelihood**: low (additive migration, transaction, tested) · **Impact**: catastrophic (irreversible progress loss)
- Mitigations: automatic pre-migration backup (`rainforce.sqlite.pre-2.0.bak`) with WAL checkpoint + `integrity_check` verification; single-transaction migration; refuse-to-start-on-failure; migration fixture tests (v3 populated DB → counts preserved → zero second-boot writes); backup v3 round-trip test; documented `.bak` restore path.
- Contingency: `.bak` rename-restore or v2 JSON backup import on 1.2.2; release `v2.0.1` with fix if a defect slips through.

### R2 — Regression in exam/practice semantics during engine rewrite
- **Likelihood**: medium (timed module rules, SPR numeric parsing, reveal-after-submit are intricate) · **Impact**: high (wrong study evidence)
- Mitigations: port `parseNumeric` and validation logic verbatim with unit tests; acceptance tests for module timing (27/32, 22/35), flag & return, post-submit reveal; server-authoritative timing; no creative reinterpretation.
- Contingency: defects found → fix + test before merge; red CI blocks release.

### R3 — IELTS assessment validation regressions
- **Likelihood**: low (logic ported as-is) · **Impact**: high (band data integrity)
- Mitigations: the existing `validateIeltsPayload` moves to `domain/ielts.ts` unchanged; the existing CRUD acceptance tests are kept and extended; band/criteria validation rules stay byte-identical.
- Contingency: tests catch; revert port if a discrepancy appears.

### R4 — Service worker serving a stale shell after 2.0 deploy
- **Likelihood**: medium · **Impact**: medium (users see the old app briefly; writes still hit the same server)
- Mitigations: keep network-first shell strategy; bump cache names (`rainforce-shell-v6`); verify post-release with the public installer in a clean HOME.
- Contingency: cache names are versioned per release; worst case clears on hard reload; documented.

## Medium severity

### R5 — Preact adoption underperforms or blocks maintainers
- **Likelihood**: low · **Impact**: medium
- Mitigations: vendored build-time dep (runtime resolves nothing); tiny API surface; bundle size gate T8; acceptance criteria measurable.
- Contingency: components localize Preact usage; worst case a partial re-write of `ui/` primitives (documented decision trail in `technology-evaluation.md`).

### R6 — Scope creep across 22 pages + engine rewrites
- **Likelihood**: medium-high · **Impact**: medium (schedule, review quality)
- Mitigations: the implementation plan fixes per-task file lists and test gates; phases merge independently; page specs freeze scope (any addition must displace an existing surface per IA discipline).
- Contingency: cut-list rule — Revision mistake library re-quiz and analytics CSV export are the first candidates to defer to 2.1 if gates slip; core (IA, boot fix, slim bootstrap, engines, release) is untouchable.

### R7 — Content-pack loader bug corrupts content on upgrade
- **Likelihood**: low · **Impact**: medium
- Mitigations: loader is transactional + idempotent; pack version rows make re-runs safe; tests assert zero-writes steady state and correct counts after a version bump.
- Contingency: bump pack version again (content self-heals from pack data); progress data untouched by pack loader.

### R8 — Bookmark/last-route breakage
- **Likelihood**: low · **Impact**: low-medium
- Mitigations: legacy redirect table + one-time `app_state` normalization + deep-link fallback retained; topic ids stable.
- Contingency: extend redirect table (additive).

### R9 — Visual quality below the "Windows 11" bar
- **Likelihood**: medium · **Impact**: medium (this transformation's headline)
- Mitigations: locked token system + component library first (before pages); two-theme screenshot pass per page family; review checklist (contrast, focus, states, one primary CTA per page); external vision-model audit at the end (same method as discovery, comparing before/after).
- Contingency: token-level fixes are cheap; page-level issues iterate before release.

### R10 — Performance targets missed
- **Likelihood**: low for boot (cause is precisely identified); medium for bundle-size/payload gates · **Impact**: medium
- Mitigations: targets are acceptance gates with commands; boot fix is deterministic (content gating); if T3 slips, bootstrap shedding is incremental (fields removable per view).
- Contingency: miss a target → fix or explicitly report the miss in the delivery report (never silently claim).

## Low severity

- **R11 — CI/runtime drift** (Bun version differences): pin `bun-version: latest` as today; tests ran on 1.3.14 locally — CI uses latest (verify in PR run).
- **R12 — Release name/tag collision**: workflow's duplicate-tag guard exists (verified); 2.0.0 is unused.
- **R13 — Installer regression**: installer file unchanged; `bash -n` validation step already in release workflow; install-path verification on a clean HOME is a release checklist item.
- **R14 — Offline/first-load behavior change**: PWA behavior kept; no new remote assets (icons inline, fonts system).

## Monitoring / post-release

- Post-release checklist: CI green on merge + release runs; release assets present; checksum format valid; clean-HOME install healthy; migration fixture passes on the published archive; deep-link redirect spot-check; performance gates re-measured on the released build and recorded in the delivery report.
- Any failed check blocks the "done" claim (verification-before-completion discipline: fresh evidence, not extrapolation).

## Explicitly accepted risks

- The app bundle grows from ~593 lines of verbatim JS to a Preact-based bundle (~100 KB class). Accepted: measured gate T8; the product remains local and offline after first load.
- Manual (non-CI) visual verification. Accepted for 2.0.0 with recorded evidence; automated visual tests noted as future work — reported honestly, never claimed as automated.
