# Rainforce Next Generation — Master Design Document

> The design for Rainforce 2.0. This document defines intent, principles, visual identity, the component system, and the shape of the transformed product. Companion documents carry the detailed specs: IA (`product-information-architecture.md`), engines (`internal-system-redesign.md`), data (`data-architecture.md`), stack rationale (`technology-evaluation.md`).

## 1. Intent

Rainforce 1.2.2 is a working, honest, local-first study system with excellent data discipline — and it behaves like one crowded room: a single "command center" page model, one monolithic client, a 5-second boot, one giant payload, and disclaimers repeated on every panel. Rainforce 2.0 turns it into a calm, multi-room study house:

- **Two dedicated workspaces** — SAT and IELTS Academic — because the two exams have different structures, terminology, and scoring systems (200–800 sections vs 0–9 bands), and deserve different rooms.
- **Shared services** — Practice, Revision, Analytics, Resources, Data, Settings — because the learner's day moves across both exams through the same habits.
- **One campaign spine** — the 19-day plan stays the product's core loop and remains the daily driver.

## 2. Goals

1. Multi-page application with clear purpose per route, deep links, and resumable state.
2. Modern, coherent, accessible visual identity (Windows 11 as the maturity reference, not a template).
3. Internal engines decomposed, sessioned, and observable (learning, practice, revision, analytics).
4. Extensible data architecture: content packs, campaign configuration, search, pagination, migration-safe growth.
5. Verified performance: sub-second boot, small payloads, targeted rendering.
6. Preserve every verified strength: local-first loopback-only security, data integrity, honest content boundaries, dual score scales, existing study progress.
7. Release as Rainforce 2.0.0 through the existing CI + release pipeline.

## 3. Non-goals (explicitly out of scope)

- No cloud accounts, sync, telemetry, or remote runtime services of any kind.
- No reproduction of Bluebook's adaptive testing or official College Board content.
- No IELTS auto-grading of essays/speech (assessments stay manual with strict band validation).
- No rewrite in a different language runtime (Bun stays — see `technology-evaluation.md`).
- No Tailwind / React / shadcn CLI dependency (shadcn principles are ported, not the library).
- No new exam tracks in 2.0 itself — but the architecture must make adding them configuration + content, not code surgery.

## 4. Product principles

1. **One page, one job.** Every route answers one question ("What do I do now?", "How am I doing?", "What did I get wrong?"). If a page needs a second idea, it becomes a drawer, dialog, or its own route.
2. **Calm surfaces.** Restrained color, real hierarchy, generous whitespace, a single accent. Boundary/disclaimer text appears once per workspace, not on every panel.
3. **Progress is sacred.** No flow may destroy or silently replace study data. Destructive actions live in one guarded place (Data → Danger zone) with typed confirmation.
4. **Local-first forever.** Everything works offline after first load; writes require the local server and failures are surfaced, never faked.
5. **Honest boundaries.** The app states what it is not (Bluebook, official questions, IELTS auto-scoring) once, clearly, in context.
6. **Every list is searchable, paginated, and resumable.**
7. **Keyboard-complete.** All navigation and actions reachable without a mouse; Ctrl+K command palette for everything.

## 5. Visual identity

Reference: Windows 11's design maturity — calm layered surfaces, consistent 8px-rounded geometry, clear typography scale, subtle depth, real iconography — interpreted for a focused study tool, not a literal Fluent clone. No glassmorphism, no decorative gradients, no gratuitous animation.

### 5.1 Typography

| Role | Spec |
| --- | --- |
| Family | `Inter, "Segoe UI Variable", "Segoe UI", system-ui, sans-serif` (same stack all themes) |
| Display (page titles) | 600 weight, 24–28 px, `letter-spacing -0.02em` |
| Section heading | 600, 16–18 px |
| Body | 400, 14 px base, 1.5 line height; reading measure ≤ 72ch |
| Secondary/meta | 400, 12–13 px, muted color |
| Numerals in stats | `font-variant-numeric: tabular-nums` |
| Eyebrow labels | 11 px, 0.08em tracking, uppercase — **used at most once per page region** (fixing current overuse) |
| Code/mono | `ui-monospace` for question stems when needed |

Type scale (px): 12 / 13 / 14 / 16 / 18 / 24 / 28 / 36. Density setting (standard/compact) adjusts spacing scale ±25% as today.

### 5.2 Color tokens (semantic)

Two themes (light/dark) via `[data-theme]`, following the OS by default (`settings.theme = system`), with `color-scheme` declared for native form controls.

| Token (light / dark) | Value |
| --- | --- |
| `--canvas` | #f4f6fa / #10141f |
| `--surface` | #ffffff / #161b29 |
| `--surface-2` | #f7f9fc / #1c2233 |
| `--surface-3` | #eef1f6 / #232a3d |
| `--ink` | #1a2233 / #e8ebf4 |
| `--ink-2` | #3b475e / #c0c7d6 |
| `--muted` | #63708a / #8d97ad |
| `--line` | #e2e6ee / #2a3145 |
| `--accent` | #3b6fd4 (Rainforce Blue) / #6d9aff |
| `--accent-soft` | #e8effb / #1d2740 |
| `--success` / `--success-soft` | #2e7d5b / #e4f2ec (dark #45b088 / #173227) |
| `--warning` / `--warning-soft` | #a06a1b / #faf0df |
| `--danger` / `--danger-soft` | #b34a4a / #faebeb |
| `--info` / `--info-soft` | #3565c0 / #e8effb |
| Chart palette | 6 hues derived from accent + semantic set, ≥3:1 contrast on both themes |

All text/background pairs must meet WCAG 2.1 AA (4.5:1 body, 3:1 large text/graphics); tokens are the only sanctioned color sources — no raw hex in components (porting the shadcn "semantic colors only" rule).

### 5.3 Geometry, depth, motion

- Radius scale: 4 px (controls), 8 px (inputs, buttons, cards), 12 px (panels, dialogs), 16 px (page-level surfaces).
- Borders: 1 px `--line`; elevation via two shadows only (`--shadow-1` resting cards, `--shadow-2` overlays) + surface color steps — not stacked shadows.
- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- Motion: 120–180 ms `ease-out` for hover/press; 200 ms for panels/dialogs; all animated properties opacity/transform only; `prefers-reduced-motion` honored globally.
- Focus: 2 px accent outline, 2 px offset, on every interactive element; dialogs trap and restore focus.

### 5.4 Iconography

One inline SVG icon component (~36 icons, 24×24, 1.5 px stroke, `currentColor`) replacing today's text glyphs (⌂ ▦ ∑ …). No icon font, no external asset fetch. Icons get `aria-hidden` and pair with text labels in nav; icon-only buttons get `aria-label`.

### 5.5 Layout shell

- Left sidebar (collapsible, 248 px / 72 px collapsed) with grouped sections: **Overview · Plan · SAT · IELTS · Practice · Revision · Analytics · Resources · Data · Settings**; workspace groups render with their accent stripe when active.
- Top bar: page title + contextual subtitle, save-state indicator, theme toggle, command palette trigger.
- Breadcrumbs on nested routes (SAT workspace: SAT / Math / Domain / Topic).
- Content column max-width 1200 px; lesson text measure ≤ 72ch.
- Responsive: sidebar collapses under 1024 px into a drawer; tables become stacked cards under 720 px; grids reflow 3→2→1.

## 6. Component system (design layer)

A small, typed, composed component library in `src/ui/` (Preact components + token-driven CSS classes; shadcn principles ported: compose, variants, states, semantic tokens, never raw colors):

**Primitives**: `Button` (primary / secondary / subtle / ghost / danger × sizes sm/md/lg; loading state), `IconButton`, `Badge`/`Tag` (semantic + neutral), `Progress`, `Meter` (semantic value bars for targets), `StatCard` (label, tabular value, delta, icon, empty state), `Tabs`/`SegmentedControl`, `Tooltip`, `Toast` (stacked, live-region announced), `Spinner`, `Skeleton`, `EmptyState` (icon + title + body + action), `Icon`.

**Overlays**: `Dialog` (focus trap, Esc, restore), `Drawer` (right-side contextual panel for task detail / quick actions), `CommandPalette` (Ctrl+K fuzzy search across pages, topics, questions ids, vocabulary, actions).

**Forms**: `Field` wrapper (label, help, error wired to validation), `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `NumberField`; every field exposes `aria-describedby`, `aria-invalid`; validation messages text (not color-only).

**Data**: `Table`/`DataTable` (sortable columns, keyboard nav, sticky header), `Pagination`, `SearchInput` (debounced, `/` shortcut), `ChartLine`, `ChartBar`, `ChartStacked`, `ChartDonut` (SVG, token-colored, accessible summaries).

**Page furniture**: `AppShell`, `Sidebar`, `Topbar`, `Breadcrumbs`, `PageHeader` (kicker + title + actions), `Card` (+`CardHeader`/`CardBody`/`CardFooter`), `SectionHeader`.

Every component ships with: loading, empty, error, and disabled states defined at build time (checklist item in review), and light+dark verification.

## 7. The new product shape (summary)

```
Overview        — what today needs from me
Plan            — the 19-day campaign spine (day detail pages + task drawers)
SAT workspace   — math, reading & writing, topics, lessons, checkpoints, progress
IELTS workspace — modules, missions, assessments (bands), progress
Practice        — question library, session runner, examination center
Revision        — scheduler dashboard, vocabulary deck, mistake library
Analytics       — performance, mock/assessment results, attempt history
Resources       — curated external links with context
Data            — import/export/backup, integrity inspection, danger zone
Settings        — campaign targets, appearance, about
```

Detailed page-by-page specification: `product-information-architecture.md`.

## 8. Design quality gates

1. Each new page reviewed against its spec (purpose / data / actions / states) before merge.
2. Visual check pass in both themes for every component (screenshot diff by reviewer in Build Mode).
3. Contrast checked at token level (4.5:1 / 3:1) — tokens locked, components only consume tokens.
4. Keyboard walk-through per page (palette → nav → action) before release.
5. No page contains more than one primary CTA; no panel repeats a disclaimer that exists at workspace level.

## 9. Success measures

- Performance targets per `performance-assessment.md` (boot < 0.4 s; bootstrap < 25 KB; targeted renders).
- IA: every page reachable in ≤ 2 clicks from anywhere + palette search.
- Zero data-loss paths: all destructive operations gated + backed up.
- WCAG 2.1 AA on core flows; full keyboard operation.
- Release 2.0.0 ships through existing CI with green checks and a verified archive + checksum.
