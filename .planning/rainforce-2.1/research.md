# Research record — Rainforce 2.1

Verified 2026-12-09 against official and scholarly sources. Facts marked
"VERIFIED" were fetched from the listed URL. Anything unverifiable is marked
and excluded from product claims.

## 1. Digital SAT — official structure (College Board)

- **Structure.** R&W 64 min / 54 questions in two 32-min modules (27 each);
  Math 70 min / 44 questions in two 35-min modules (22 each; 20 operational +
  2 unscored pretest per module); 134 min total + 10-min break.
  VERIFIED: https://satsuite.collegeboard.org/sat/whats-on-the-test/structure
  and https://satsuite.collegeboard.org/k12-educators/about/alignment/math
- **Adaptive routing.** Two-stage multistage adaptive: first module of each
  section mixes easy/medium/hard; the second module is routed more or less
  difficult based on module-1 performance. The section score uses both
  modules; a full score range remains possible on either second module.
  VERIFIED: structure page + https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated
- **Domain weights (SAT).** Math: Algebra ≈35%, Advanced Math ≈35%,
  Problem-Solving and Data Analysis ≈15%, Geometry and Trigonometry ≈15%.
  R&W: Craft and Structure ≈28%, Information and Ideas ≈26%, Standard English
  Conventions ≈26%, Expression of Ideas ≈20%. (The 32.5% Advanced Math figure
  is the PSAT weight, not SAT.) VERIFIED:
  https://satsuite.collegeboard.org/k12-educators/about/alignment/math and
  .../alignment/reading
- **Scoring.** 400–1600 total / 200–800 per section. No wrong-answer penalty
  ("better to guess than leave a question blank"). **Questions are NOT
  equally weighted**: digital SAT scoring is IRT-based; section scores depend
  on question difficulty and answer patterns, so two students with the same
  number correct can receive different scores. This corrects the reference
  PDF's "every question weighs the same" claim. VERIFIED:
  https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated
- **Bluebook practice tests.** Currently 8 full-length adaptive practice
  tests, numbered 4–11 (Tests 1–3 retired/renumbered), free in Bluebook, with
  downloadable paper PDFs + scoring guides. Caveat: the 8-test count is from
  the official paper-test list (https://satsuite.collegeboard.org/practice/practice-tests/paper)
  plus third-party corroboration; the Bluebook page itself does not enumerate
  the count. Rainforce must not hardcode a test count; it references Bluebook
  practice tests generically.
- **Student Question Bank.** Free with College Board login; "thousands of
  official practice questions" filterable by assessment, test section,
  domain, skill, and difficulty level. Difficulty filter exists (tiers not
  named "Easy/Medium/Hard" in page text). VERIFIED:
  https://satsuite.collegeboard.org/practice/student-question-bank
- **Calculator.** Embedded Desmos in Bluebook (scientific + graphing); CAS
  prohibited. VERIFIED via calculator-policy page (already in REFERENCES.md).

## 2. IELTS Academic — official structure (ielts.org)

- **Format.** Total 2h 45m. Listening ≈30 min, 4 parts, 40 questions, heard
  once, 1 mark per correct answer. Academic Reading 60 min, 3 sections, 40
  questions (2150–2750 words). Writing 60 min: Task 1 ≥150 words (~20 min),
  Task 2 ≥250 words (~40 min); Task 2 counts twice Task 1. Speaking 11–14
  min, 3 parts (4–5 / 3–4 / 4–5 min). VERIFIED:
  https://ielts.org/take-a-test/test-types/ielts-academic-test and the four
  format pages beneath it.
- **2026 delivery change.** IELTS announced (5 March 2026): from mid-2026
  IELTS is computer-delivered only in most markets (paper discontinued; a
  "Writing on Paper" option exists in selected markets). The historical
  "10-minute paper transfer time" no longer appears on official Listening
  pages. Rainforce guidance should treat computer delivery as the default.
  VERIFIED: https://ielts.org/news-and-insights/updates-to-ielts-test-delivery
- **Overall band rule (exact).** Overall = average of the four component
  bands, rounded to the nearest half band; averages ending in .25 round UP to
  the next half band; .75 rounds UP to the next whole band. Worked examples
  on the page: 6.25→6.5, 3.875→4.0, 6.125→6.0. VERIFIED:
  https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail
- **Criteria.** Writing: Task Achievement (T1) / Task Response (T2),
  Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy —
  equally weighted, task band = average. Speaking: Fluency and Coherence,
  Lexical Resource, Grammatical Range and Accuracy, Pronunciation.
  VERIFIED: writing-test-resources page + speaking format page (matches the
  stored `IELTS_CRITERIA` keys exactly).
- **Raw-to-band conversion.** No fixed official table; "the precise number
  of marks needed … varies slightly from test version to test version."
  Indicative published averages: Listening band 8 ≈ 35/40; Academic Reading
  band 8 ≈ 35/40. Rainforce must never auto-derive a band from raw counts;
  manual entry only. VERIFIED: scoring-in-detail page.
- **Free official practice.** ielts.org sample questions (free); IDP free
  computer familiarisation tests (Listening/Reading/Writing, no Speaking);
  British Council free practice tests (official URL verified via search
  index; page unreachable from this sandbox — labeled as such).

## 3. Learning science — implementation mapping

| Method | Verified core finding | Citation | Rainforce 2.1 implementation |
|---|---|---|---|
| Retrieval practice | Testing beats re-reading for retention | Roediger & Karpicke 2006, *Psych Science*; Agarwal et al. 2021 review | Re-quiz queue is the core loop; recall before explanation |
| Spacing | 259/271 comparisons favor spaced; optimal gap ≈10–20% of retention interval | Cepeda et al. 2006, *Psych Bulletin* | Existing ladders (2-4-7-14-21 topics; SM-2-lite vocab) retained — near-optimal for a <30-day window |
| Interleaving | Mixed problem order beats blocked; 77% vs 38% delayed accuracy in one RCT | Rohrer & Taylor 2007; Taylor, Rohrer et al. 2020 | Mixed timed sets across Math+R+W topics (block D/F) |
| Desirable difficulty | Difficulty that slows acquisition improves retention; "85% rule" (with scope limits — binary/perceptual tasks) | Bjork 1994; Wilson et al. 2019, *Nature Comms* | Hard-tier quota policy targets ~70–85% accuracy band, never comfort |
| Deliberate practice | Expertise ← effortful, weakness-targeted practice + immediate feedback | Ericsson et al. 1993 | Weakness-ranked drill targeting (existing weakness score) feeds daily hard-set composition |
| Hypercorrection | High-confidence errors are most correctable after feedback, but return without re-test | Butterfield & Metcalfe 2001; Butler et al. 2011; Metcalfe 2017 | Confidence capture exists on attempts; error tribunal prioritizes confident-wrong items; exit rule requires 2 clean re-quizzes |
| Self-explanation | Prompted self-explanation improves understanding | Chi et al. 1989/1994 | "One-line lesson" (When I see X, I will Y) written per error |
| Cognitive load | Worked examples beat unaided solving for novices; fading bridges to independence | Sweller 1988; Renkl 2002/2004 | Topics keep foundation→advanced lesson ladder before timed sets |
| Sleep & consolidation | Sleep required to stabilize memories; sleep regularity predicts performance | Stickgold 2005/2007; Hershner & Chervin 2014 | Daily template ends in review (pre-sleep); taper day 19 protects sleep; recovery checkpoint C3 |
| Transfer-appropriate processing | Retention best when practice matches test conditions | Morris et al. 1977; Agarwal 2014; Theobald 2022 | Full-format timed mocks at checkpoints; exam-mode modules with official timing |

Scope honesty: the 70–85% accuracy band is a design target justified by
Wilson et al. (85%, binary/perceptual scope) plus Bjork's qualitative
desirable-difficulties framework — NOT a universal law. The app displays it
as a calibration heuristic, with explanation, not as science-speak.

## 4. Resource audit conclusions for the 2.1 program

- Bluebook (free) remains the only source of full-length adaptive mocks —
  Rainforce records scores, never embeds content. Test numbering now 4–11;
  UI copy says "an official Bluebook full-length adaptive practice test"
  rather than "Practice Test N" to stay version-proof.
- Student Question Bank (free w/ login) is the daily hard-tier volume engine
  — logged manually via the new external-practice ledger.
- ielts.org / IDP / British Council free official practice covers Listening,
  Reading, Writing, Speaking reps; Cambridge IELTS books remain optional paid
  material (never pirated).
- The two learner-supplied community playlists and the Drive folder remain
  unverified; kept as references, excluded from the program's active set
  (unchanged from 2.0).
