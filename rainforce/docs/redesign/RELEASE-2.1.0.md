# Rainforce 2.1.0 — The Dual-Outcome Learning System

One coordinated system, two measurable outcomes: the Digital SAT stays the primary campaign (target 1590; R&W 790 + Math 800) and IELTS Academic 8.5 is deliberately integrated as the second outcome. Shared English skills are trained once and evidenced on both exams ("one stone, two birds"); IELTS-only skills (Listening, Speaking, Writing tasks) get exactly the dedicated doses the shared spine cannot cover. Rainforce never promises a score — it records evidence and shows the remaining gap honestly.

## What is new

- **Dual-outcome goals and baselines.** User-editable IELTS target band + exam date join the SAT targets; a user-entered baseline record (SAT sections + total, four IELTS bands, required source note) anchors every gap calculation. No fabricated numbers: empty until the learner enters real results.
- **Outcomes workspace (`/dual`).** Both targets vs latest recorded evidence, numeric gaps, days remaining, shared-skill coverage, checkpoint gates, the volume ledger, and the day-19 verdict — every figure from real rows or explicit null.
- **Shared-skills crosswalk.** Eight skills map existing SAT topics to existing IELTS actions; evidence computed from real attempts and mission completion (coverage: both / sat-only / ielts-only / none). Measured coverage, never a causal claim.
- **The daily battle template.** Timed blocks with minute budgets and item quotas on every day. Standard days total 240 minutes; special days total 170–239 minutes, including the full-length SAT and IELTS mocks. The plan preserves the 42-item official hard-tier drill while fitting the four-hour daily ceiling. Blocks include warm-up retrieval, anchor lessons, grammar, mixed practice, the error tribunal, vocabulary + collocations SRS, IELTS practice, and revision.
- **Error-log v2 with an exit rule.** Wrong attempts auto-open tribunal entries (confidence captured; confident-wrong first). Five categories (concept, trap, careless, pace, knowledge-gap); capture = missed clue + one-line lesson ("When I see X, I will Y"). An error clears only after TWO consecutive correct re-quizzes on its spaced rungs; cleared entries stay as history. Missed vocabulary reviews join the same queue.
- **Volume ledger.** Log external official practice (College Board Question Bank, Bluebook, Khan, official IELTS sources) as user-reported sets; planned quotas vs delivered volume per program day. Explicitly self-reported, never verified by the app.
- **Checkpoint gates + pre-written contingencies.** Four gates (Day 8, Day 12 IELTS, Day 15, Day 18) with bands derived from the entered baseline (labeled defaults when absent); C1-C6 activate as content swaps — the 19-day frame never moves.
- **Day-19 verdict report.** Mock trajectory with baseline deltas, planned-vs-delivered volume, error clear rate, IELTS picture with official rounding suggestion, residual weak spots, cycle decision.
- **95 academic collocations** join the 380-word deck through the same SRS engine (kind column; 5 per day; no duplicates; history untouched).
- **Band guidance, honestly.** Paraphrased criteria notes + the verified official rounding rule (ielts.org), display-only on the full-mock form. Rainforce still never auto-scores essays or speech.
- **Program-day calendar completion.** Day dates derive from the user-set campaign start (fixes the stale-calendar bug), on fresh installs and every start-date change; task/progress rows untouched.

## Corrections from official sources (verified 2026-12-09)

- Digital SAT scoring is IRT-based: difficulty and answer patterns affect section scores — no per-question score arithmetic is shown.
- Bluebook full-length tests are currently numbered 4-11; no test numbering is hardcoded.
- IELTS moves to computer-only delivery from mid-2026; mock guidance uses computer-delivered conditions.
- No fixed IELTS raw-to-band table exists (varies by version) — manual band entry only.

## Data safety

Schema v5 is purely additive and writes a `.pre-2.1.bak` safety copy (WAL checkpoint + integrity check) before upgrading. Backup format v4 exports everything; imports accept v1/v2/v3/v4 and older imports preserve the newer record classes (baselines, ledger, error log). The typed reset preserves baselines as factual diagnostics. Steady-state boots remain write-free; the loopback-only boundary is unchanged.

## Compatibility

Rainforce 2.0 data upgrades in place. Existing SAT practice history, mock records, topic mastery, IELTS assessments, vocabulary review history, mistakes, and settings are preserved and asserted by the acceptance suite.
