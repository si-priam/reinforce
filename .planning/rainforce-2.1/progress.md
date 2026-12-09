# Progress — Rainforce 2.1

- 2026-12-09 (Stage A): repository audited; v2.0.0 acceptance suite run
  locally → PASS (Bun 1.3.14). PDF reference read in full. Official SAT /
  IELTS facts re-verified (research.md); corrections identified (Bluebook
  numbering 4–11, IRT scoring, IELTS computer-only mid-2026).
- 2026-12-09 (Stage B): findings.md / research.md / decisions.md /
  discrepancies.md finalized with the PDF in hand. Design covers the
  dual-outcome data layer + the PDF engine backlog (day blocks, volume
  ledger, error taxonomy v2, gates/contingencies, verdict, collocations).
  Branch `feat/rainforce-2.1-dual-outcome-system` continues from the
  prior Stage A/B docs commit.
- Next: Phase C1 (schema v5 + backup v4 + dual domain module).
- 2026-12-09 (Stage C): implementation complete on the branch — schema v5
  (+ .pre-2.1.bak), backup v4, dual + errors domain modules, new API routes,
  day-block template, shared-skills crosswalk, 95 collocations, band notes +
  official rounding helper, /dual Outcomes page, battle blocks on the day
  detail, error tribunal UI, IELTS target settings + baseline editor,
  service-worker shell v7, version 2.1.0, docs updated.
- 2026-12-09 (Stage F): full acceptance suite PASS locally (Bun 1.3.14) —
  all 2.1 gates, all 2.0 regression gates, and the 1.2.2 contract.
- 2026-12-09 (Stage G — BLOCKED, exact blocker recorded): git push, PR, CI,
  merge, v2.1.0 tag, and the GitHub Release could NOT be executed because
  this sandbox has no GitHub write credentials (push requires a username;
  no token, no gh CLI — only public fetch works). No operation was faked.
  All work is preserved as recovery artifacts under download/: 3-commit git
  bundle, format-patch series, source snapshot, test result, and a
  step-by-step finish guide (HOW-TO-FINISH.md). Everything else in the
  Definition of Done is complete and verified.
