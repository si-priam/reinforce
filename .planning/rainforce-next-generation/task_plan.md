# Task Plan — Rainforce Next Generation

## Goal

Transform Rainforce 1.2.2 (a working but monolithic, single-page, overcrowded local-first SAT + IELTS study system) into **Rainforce 2.0**: a multi-page, multi-workspace application with a modern (Windows 11-grade) design system, decomposed internal engines, extensible data architecture with content packs, verified performance targets, and an established release path — while preserving all existing study progress, the local-first loopback-only security model, and the honest content boundaries of the current product.

## Next Step

Await the owner's explicit Build Mode approval, then execute `docs/superpowers/plans/2026-12-09-rainforce-next-generation.md` phase by phase on a dedicated implementation branch.

## Current Phase

Phase 2 — Design and planning documents (this branch, `plan/rainforce-next-generation`).

## Phases

### Phase 1: Discovery and evidence
- [x] Verify repository state: default branch `main` @ `aa1cf90`, version 1.2.2, releases v1.1.0–v1.2.2, 3 merged PRs, CI history.
- [x] Clone repository and map all 32 tracked files (~4,220 LOC).
- [x] Read 100% of server, client, data, tests, build, CI, installer source.
- [x] Run the existing acceptance test suite locally (PASS with Bun 1.3.14).
- [x] Run the application locally; capture 10 page screenshots; vision-model audit of 6 key pages.
- [x] Measure performance baselines (cold start 5.70 s, warm restart 5.23 s, bootstrap 211 KB).
- [x] Inspect the six referenced skill repositories; select the smallest effective set; record verdicts.
- **Status:** complete

### Phase 2: Design and planning documents
- [x] findings.md (verified evidence, measurements, skill verdicts).
- [x] task_plan.md, progress.md (this file set).
- [x] docs/redesign/current-system-audit.md.
- [x] docs/redesign/rainforce-next-generation-design.md (master design + visual identity + component system).
- [x] docs/redesign/product-information-architecture.md (new page tree, per-page specs, redirect map).
- [x] docs/redesign/internal-system-redesign.md (learning / practice / revision / analytics engines).
- [x] docs/redesign/data-architecture.md (schema v4, content packs, ERD, backup v3).
- [x] docs/redesign/technology-evaluation.md (stack comparison + decision).
- [x] docs/redesign/performance-assessment.md (baselines, targets, verification).
- [x] docs/redesign/migration-strategy.md (data, routes, release, rollback).
- [x] docs/redesign/implementation-risks.md (risk register).
- [x] docs/redesign/diagrams.md (Mermaid system/ERD/dataflow/navigation/release diagrams).
- [x] docs/superpowers/plans/2026-12-09-rainforce-next-generation.md (implementation plan with exact tasks).
- [x] Publish all documents to branch `plan/rainforce-next-generation` and verify via GitHub.
- **Status:** in_progress (publish + final verify remaining in this phase)

### Phase 3: Build Mode (blocked on owner approval)
- [ ] Verify latest remote state of `main`.
- [ ] Create implementation branch `feat/rainforce-2.0`.
- [ ] Execute the implementation plan phases 0–10 (server decomposition, data v4, client foundation, workspaces, engines, analytics, data management, polish, performance verification, release prep).
- [ ] Run the extended test suite; fix critical and important defects.
- [ ] Data migration v3→v4 verified (backup → migrate in isolation → integrity → recovery path).
- [ ] PR to `main`, CI green, review, safe merge.
- [ ] Version 2.0.0, tag `v2.0.0`, GitHub Release with archive + SHA-256.
- [ ] Verify release availability and public installer path.
- [ ] Final delivery report (verified vs incomplete work).
- **Status:** pending — awaiting explicit approval

## Key Questions

1. Should the 19-day campaign calendar remain the primary organizing metaphor in 2.0? — **Decided in design: yes**, as `/plan` with day detail pages, because the fixed 19-day sprint is the product's core loop (all tasks, checkpoints and missions hang off it).
2. Single merged nav for SAT + IELTS vs two dedicated workspaces? — **Decided: two dedicated workspaces** (SAT, IELTS) with shared Practice / Revision / Analytics / Data layers; matches the two distinct scoring systems and the owner's requested structure.
3. Frontend technology: vanilla-only, Preact, or React? — **Decided: Preact + htm + signals, bundled by Bun** (see technology-evaluation.md; fixes the verified full-rerender defect class at ~4 KB, preserves zero runtime services).
4. Semantic version for the release: **2.0.0** (major — full product transformation; data migration + new routes + new IA).

## Decisions Made

| Decision | Rationale | Cost if wrong |
| --- | --- | --- |
| Keep Bun + bun:sqlite runtime | Verified working: tests pass, releases ship, installer validated, single-user local workload needs no other runtime | High — a runtime switch (Rust/Go/Node) would invalidate the installer, CI, and release path for no measured benefit |
| Preact+htm+signals for the client, bundled at build | The verified #1 client defect is whole-document innerHTML replacement; a 4 KB vendored library removes the defect class; no runtime services added | Low — worst case, components can be refactored; the app remains static files |
| Custom CSS design system (no Tailwind/React/shadcn CLI) | shadcn is React+Tailwind-bound; current app is zero-dependency; token-based CSS + component conventions achieves the target quality without a toolchain | Low — visual quality is enforceable through review + token discipline |
| Content packs with content_version gating | Fixes 5.2–5.7 s boot (verified cause: per-boot unconditional re-seed) and decouples content from app code (future growth requirement) | Medium — requires careful migration but is additive |
| Additive schema v4 + backup format v3 (superset) | Existing study progress must never be destroyed; import accepts v1/v2/v3 | Low |
| Two workspaces + shared layers IA | Directly addresses the verified "overcrowded single command center" problem; preserves both score systems | Low — pages are cheap to reorganize |
| Version 2.0.0 | Complete product transformation: IA, visual identity, engines, schema, routes | Low |
| Keep loopback-only security model, CSP, systemd sandboxing | Owner requirement + already strong (verified) | High if changed |

## Errors Encountered

| Error | Attempt | Resolution |
| --- | --- | --- |
| `npx skills add tt-a1i/archify` hung > 120 s | Install Archify CLI for interactive diagrams | Timed out twice; fell back to authorized Mermaid + Markdown diagrams; reported honestly |
| Initial suspicion that CI `branches: ain]` was corrupted | Treated as a defect | Byte-level `od` inspection proved the file is `branches: [main]` — display artifact only; corrected the finding, no defect exists |
| Direct `Read` of large single-line files (server/client) exceeded output limits | Read whole files | Read in segments + grep maps; full content still inspected |

## Notes

- Plan Mode constraint honored: **no production application code, schemas, release configuration, or user data was modified.** Everything in this branch is new documentation under `.planning/` and `docs/`.
- The planning branch also contains no changes to `rainforce/`, `scripts/`, or `.github/`.
- Build Mode execution must follow the verification-first discipline: every performance claim in the final report must be re-measured, not extrapolated.
