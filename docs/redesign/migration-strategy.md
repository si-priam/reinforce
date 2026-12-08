# Migration Strategy — Rainforce 2.0

> Covers: study-data migration (v3→v4), route/bookmark migration, user-facing change management, the release sequence (push → PR → CI → merge → tag → GitHub Release → verify), and rollback. All steps respect existing branch protections and never force-push or overwrite historical releases.

## 1. Study data migration (the zero-loss contract)

### Pre-conditions (before any data transformation)
1. A **verified backup** is created automatically at first 2.0 boot: WAL checkpoint → copy `rainforce.sqlite` → `rainforce.sqlite.pre-2.0.bak` → `PRAGMA integrity_check` must return `ok` (same discipline as the current installer's legacy migration, now applied to the 2.0 upgrade itself).
2. Migration runs in **one transaction**; any failure rolls back completely and the server exits with an explanatory error pointing to the `.bak` file and the backup-import restore path.
3. The `.bak` file is never automatically deleted.

### Migration steps (additive only — see `data-architecture.md` §6)
1. Record per-table row counts (all 19 pre-existing tables).
2. Create new tables (`content_packs`, `campaign`, `practice_sessions`), columns (vocabulary SRS fields, `mastery.lessons_read`, `settings.revision_config_json`, `vocabulary_reviews.ease_after`), indexes, FTS (with LIKE fallback probe).
3. Initialize defaults: SRS columns at 2.5/0/0; campaign row from the documented 2026-12-07 constant; register shipping content pack versions; seed content once via the pack loader.
4. Write `schema_migrations` v4 row.
5. Post-verify: row counts unchanged for all pre-existing tables, FK check, `integrity_check` ok, `/api/health` reports schemaVersion 4.
6. Backup format v3 remains exportable immediately after migration.

### Verification (tested, not assumed)
- Acceptance test: populated v3 fixture DB → boot 2.0 → all counts preserved → new columns defaulted → second boot performs **zero** content writes → backup v3 round-trip restores everything.
- Specific legacy records exercised in tests: a completed task, an attempt row, a vocabulary item with existing `next_review`, an IELTS assessment with criteria bands, a submitted mock, a v1 backup import, a v2 backup import. All must survive and remain queryable.
- SAT scale (200–800) and IELTS bands (0–9) values are untouched (no arithmetic applied in migration).

### Recovery paths (documented for the user, surfaced in-app)
- If migration fails: automatic `.bak` + clear error; re-run installer after restore.
- If migration succeeded but the user wants out: `rainforce.sqlite.pre-2.0.bak` can be restored by renaming (documented in Data → Inspect help text) or via v2 JSON backup import on a 1.2.2 install.

## 2. Route and bookmark migration

- The client router ships a **legacy redirect table** (see `product-information-architecture.md` §4): every 1.2.2 route maps to a 2.0 route; redirects are client-side 302-equivalents after the deep-link fallback serves the shell.
- `app_state.last_route` and `last_anchor` are normalized through the same table on first 2.0 boot (one UPDATE; idempotent; old values never lost — mapping is additive in code).
- Deep links (e.g. `/math/algebra/linear-equations/foundation`) land on the correct topic pages because **topic ids are stable strings** across versions (verified in content).

## 3. User-facing change management

- Version 2.0.0 release notes carry: new page map (with the redirect table), what moved where, the boot-time improvement, the resumable sessions feature, and the "your progress is untouched" statement.
- In-app: first 2.0 load shows a one-time "What's new in 2.0" dialog (dismissable, stored in app_state); Data → Inspect shows the schema version and backup path.
- The 19-day campaign, missions, checkpoint dates, and all study records behave exactly as before — the plan is the anchor of continuity.

## 4. Release sequence (Build Mode, after approval)

1. Verify latest remote `main`; create implementation branch `feat/rainforce-2.0` from it.
2. Implement per the plan; small, meaningful commits; tests extended alongside each phase.
3. Full verification (local): `bun run build && ./scripts/test.sh` green; performance gates T1–T10 measured and recorded; migration fixture tests pass; visual pass (both themes, all page families).
4. Update `rainforce/package.json` → `2.0.0` + README/version notes + release notes file.
5. Push branch; open PR → `main` with the full change summary and verification evidence.
6. `Bun CI` must be green (it runs build + complete `scripts/test.sh` on PRs touching `rainforce/**`).
7. Review the diff; merge with a **safe method** (merge commit — preserves history; matches repo's existing merge pattern seen in PRs #1–#3).
8. Verify updated `main` (CI green on the merge push; the release workflow triggers on push to main with changed `rainforce/**` paths).
9. Release workflow (existing `release.yml`, unchanged): builds, runs full tests, creates `Rainforce.tar.xz` + `.sha256`, publishes Release `v2.0.0` with generated notes. The workflow's duplicate-tag guard and `contents: write` permission are already in place (verified).
10. Verify: release visible, assets downloadable, checksum format valid (64-hex), `curl -fsSL …/install.sh | bash` path unchanged (the installer always pulls `releases/latest`).
11. Post-release verification on a clean machine (cloud sandbox): install from the public release URL into an isolated HOME, confirm health, confirm a v3 database migrates with counts preserved (fixture), confirm legacy deep links redirect. — Anything not verified is reported as not verified.

### Semantic version: 2.0.0 (major)
Full product transformation (IA, visual identity, engines, schema v4, new routes). The 1.x line remains fully available as historical releases; nothing is overwritten.

## 5. Rollback strategy

| Failure point | Rollback |
| --- | --- |
| PR CI red | fix on branch; never merge red |
| Merge broke something before release | revert commit on `main` (standard revert; no force-push) |
| Migration failure on user machines | server refuses start; `.bak` restore path + v2 JSON backup import on 1.2.2; installer re-run |
| Release published but broken | publish `v2.0.1` fix release (never overwrite v2.0.0); the installer pins `releases/latest` so the fix propagates; historical v1.2.2 tag remains installable via direct URL |
| Service worker serving stale shell | network-first shell (existing behavior); verify post-release with cache-bust check |

## 6. Release artifacts (per requirements)

- Versioned archive `Rainforce.tar.xz` (existing naming — the installer depends on it).
- `Rainforce.tar.xz.sha256` (SHA-256 checksum file, generated by the existing workflow).
- Release notes: transformation summary, new IA map + redirect table, data migration + recovery notes, performance measurements, known limitations.
- No installer format changes (single-command curl install path preserved).

## 7. Out of scope / limitations stated plainly

- Cloud execution cannot update the owner's physical machine; the owner's local update happens when they rerun the installer on their machine (documented; nothing is claimed about their local install).
- No automated browser test matrix is added to CI in 2.0 (manual visual verification only, honestly reported as such); recorded as future work.
- Archify interactive diagrams were not produced (CLI unavailable in this environment); Mermaid diagrams are the shipped artifacts.
