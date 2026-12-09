# Discrepancies and limitations log — Rainforce 2.1

Each entry records a discrepancy found between the task mandate and reality, or a
limitation that constrains the 2.1 build. None of these are silently absorbed; each has
an explicit handling decision that the design and tests reference.

1. **The referenced PDF / draft plan was not attached.** The master prompt says a PDF and
   a draft plan exist and may be used as reference. No such file reached this task, so
   Stage A/B could not read it. Handling: audit the repository and the numbers stated in
   the prompt directly; design the 2.1 system independently (as mandated: "must not copy,
   must build a better system"); record the gap here rather than inventing PDF contents.
   The Google Drive folder and "sample HTML" from earlier sessions were also never
   accessible (pre-existing entries in `rainforce/docs/REFERENCES.md` remain accurate).

2. **Learner-reported SAT date conflicts with the official public calendar.** The app
   keeps December 26, 2026 as a user-entered planning deadline; College Board's public
   2026–27 weekend calendar lists December 5, 2026 and March 6, 2027. Already documented
   in v2.0 (`REFERENCES.md`, application README). Handling: keep it user-editable and
   labeled as learner-reported; 2.1 stores the IELTS appointment (learner-reported
   December 30, 2026) the same way — as a user-entered, editable date, never presented
   as verified.

3. **`days.date` is seeded from a hardcoded 2026 constant and never re-derived.**
   `dayDate(day) = Date.UTC(2026, 11, 6 + day)`. Editing the campaign start date in
   Settings changes `currentDay` but leaves the displayed calendar at the seeded dates,
   so the plan timeline can contradict the campaign. It also breaks across month
   boundaries for large `day` values (month arithmetic bug latent for `day > 25`).
   Handling (2.1): re-derive `days.date` from `campaign.start_date + (day_num − 1)` in
   the additive v5 migration and whenever the user changes the start date; content
   seeding for fresh installs uses the same derivation; no task/progress rows are touched.

4. **No baseline is stored anywhere.** Mission d02 text references a "December 6
   baseline" that no table can represent. Handling (2.1): new empty-by-default
   `outcome_baselines` singleton; values are written only by explicit user input through
   a validated API; no migration fabricates data into it; it is excluded from reset
   (factual diagnostic record, not progress).

5. **No IELTS target or IELTS exam date exists in settings.** The dual-outcome mandate
   cannot be expressed. Handling (2.1): additive columns `ielts_target_band` (default 8.5,
   user-editable, validated 0–9 half bands) and `ielts_deadline` (nullable date);
   defaults are documented as starting points the learner can change, not promises.

6. **The one-stone-two-birds knowledge is prose, not computable data.** `IELTS_ACTIONS`
   carries `decision`/`integrationTarget` text, but no crosswalk object exists that a
   view or analytics endpoint can consume. Handling (2.1): explicit shared-skills
   crosswalk referencing existing SAT topic IDs and existing IELTS action IDs (audited
   against the 26-topic and 64-action sets); integrity is asserted by tests (every
   referenced SAT topic and IELTS action must exist).

7. **Official IELTS band descriptors are copyrighted public documents.** The 2.1 band
   guidance paraphrases what each official criterion measures and how the overall band
   rounds (rule verified on ielts.org), with attribution, instead of reproducing the
   descriptor tables. No Cambridge/IDP test content is embedded; the app keeps
   recording manually assessed bands only.

8. **The exam-mode module simulator is a fixed question pool, not adaptive.** Unchanged
   in 2.1; existing limitation statements stay. No new simulator claims are made by the
   dual-outcome work.

9. **Release automation exists and must be respected.** `release.yml` publishes
   `v{package.json version}` automatically on merge to main; a manually crafted release
   could double-publish or desync. Handling (Stage G): bump `package.json` to 2.1.0, let
   the workflow create the release, then verify the tag, release, and archive checksum
   exist; verify CI passed on the PR first.

10. **Unverified claims are forbidden; the baseline test run is recorded.** The v2.0.0
    acceptance suite was executed with Bun 1.3.14 on 2026-12-09 and passed before any
    change (recorded in `findings.md` §1). Every later "tests pass" statement in this
    pipeline refers to an actual `scripts/test.sh` run logged in the session, plus the
    PR's CI run.
