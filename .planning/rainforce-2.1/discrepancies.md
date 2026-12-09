# Discrepancies and limitations — Rainforce 2.1 (updated)

1. **PDF availability (superseded).** The earlier draft recorded that no PDF
   was attached. The reference PDF IS now attached and read in full
   (findings.md §1). The prior Stage B design covered only the dual-outcome
   data layer; this revision extends it with the PDF's engine backlog
   (day blocks, volume ledger, error taxonomy, gates, verdict).
2. **SAT scoring claim in the PDF is outdated/wrong.** "Every question
   weighs the same" contradicts College Board's IRT-based scoring
   description (research.md §1). The app's mock records keep raw section
   scores; no per-question score arithmetic is displayed.
3. **Bluebook test numbering changed.** Full-length adaptive tests are now
   numbered 4–11 (three older tests retired). Rainforce records the test
   label as free text; UI copy avoids fixed numbering.
4. **IELTS delivery is computer-only from mid-2026** (paper discontinued in
   most markets; official 2026-03-05 announcement). The 10-minute paper
   transfer time no longer appears on official pages; guidance uses
   computer-delivered conditions.
5. **No fixed IELTS raw-to-band table exists** (official: varies by test
   version). The app never converts raw counts to bands; manual entry only.
   The suggested-overall helper applies the official *averaging/rounding*
   rule to user-entered component bands, display-only.
6. **Learner-reported SAT date (Dec 26, 2026) conflicts with the public
   College Board calendar** (Dec 5, 2026 / Mar 6, 2027). Kept user-editable
   and labeled learner-reported (unchanged from 2.0). The IELTS appointment
   (assumed after SAT) is a user-entered date.
7. **`days.date` seeded from a hardcoded 2026 constant** and never
   re-derived; month-rollover latent bug for day > 25; editing the campaign
   start left the calendar stale. Fixed in v5 by deriving from
   `campaign.start_date + (day − 1)` (data-preserving UPDATE; no
   task/progress rows touched).
8. **PDF volume figures are plan targets, not records.** ~2,077 items /
   ~146 h are quota arithmetic; the engine stores them as planned block
   quotas and records actual delivery through user-logged practice rows.
   No completed-count is ever fabricated.
9. **PDF baselines (SAT 1380–1480, IELTS 7.5, 8 h/day) are assumptions.**
   The engine ships an empty baseline record; all such values are entered by
   the learner (with a source note) or remain null.
10. **Gate bands depend on baselines the app does not assume.** Gates
    compute from the entered baseline when present; otherwise they display
    documented default bands (from the PDF) explicitly labeled "default
    (no baseline entered)".
11. **Official band descriptors are copyrighted.** Band guidance paraphrases
    the criteria and cites the official rounding rule; descriptor tables are
    not reproduced; no Cambridge/IDP test content is embedded.
12. **Exam-mode simulator is a fixed pool, not adaptive.** Unchanged;
    limitation statements retained; no new simulator claims.
13. **British Council practice page unreachable from this sandbox** (curl
    and fetch failed). The URL remains listed as an official free resource
    (verified via the official site's index), with the access caveat noted.
14. **Community playlists / Drive folder remain unverified** (learner-
    supplied links; unchanged from 2.0; excluded from the active resource
    set of the program).
15. **Release automation must not be hand-duplicated.** release.yml
    publishes `v{package.json version}` on merge to main; Stage G bumps the
    version, merges, then verifies the tag/release/assets/checksum rather
    than crafting a release manually.
16. **Every "tests pass" claim must come from an executed run.** The v2.0.0
    suite passed locally on 2026-12-09 (Bun 1.3.14) before any change —
    recorded in this session; the 2.1 suite is run locally and again in PR
    CI before merge.
