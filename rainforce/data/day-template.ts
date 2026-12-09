// The 2.1 day-block template ("the daily battle"): nine timed blocks with
// minute budgets and item quotas for a standard day, plus dedicated block
// tables for the six special days. Static plan metadata — served alongside
// the day detail, never a second scheduler; task completion stays the single
// source of done/not-done, and external volume is logged separately.
//
// Difficulty policy (design target, honestly framed): hard-tier work aims
// for the 70–85% accuracy band — a calibration heuristic drawing on the
// "85% rule" (Wilson et al. 2019, binary/perceptual scope) and Bjork's
// desirable-difficulties framework, not a universal law.
export type Block = {
  code: string;
  title: string;
  minutes: number;
  items: number | null; // null = time-based, no item quota
  kind: "srs" | "lesson" | "external" | "grammar" | "mixed" | "tribunal" | "vocab" | "ielts" | "revision" | "mock" | "orientation" | "review" | "taper";
  note: string;
};

const standard = (over: Partial<Block> & { code: string; title: string; minutes: number }): Block => ({
  items: null, kind: "lesson", note: "", ...over,
} as Block);

// The standard-day template (13 of 19 days). ~475 scheduled minutes.
export const STANDARD_BLOCKS: Block[] = [
  standard({ code: "A", title: "Warm-up retrieval", minutes: 30, items: 10, kind: "srs",
    note: "Due spaced-repetition ladders and yesterday's re-quiz queue. No new material." }),
  standard({ code: "B", title: "Math anchor lesson + set", minutes: 90, items: 12, kind: "lesson",
    note: "Today's Math topic: foundation/advanced lesson, worked example, then checkpoint questions." }),
  standard({ code: "C", title: "Reading & Writing anchor lesson + set", minutes: 90, items: 12, kind: "lesson",
    note: "Today's R&W topic: skill explanation, worked example, checkpoint questions." }),
  standard({ code: "D", title: "Hard-tier drill (official Question Bank)", minutes: 60, items: 42, kind: "external",
    note: "College Board Student Question Bank filtered to Hard, on today's and this week's anchors. Log the set in the volume ledger." }),
  standard({ code: "E", title: "Grammar twelve", minutes: 20, items: 12, kind: "grammar",
    note: "Boundaries, transitions, form/structure/sense — drawn from the R&W rotation." }),
  standard({ code: "F", title: "Mixed timed set", minutes: 40, items: 18, kind: "mixed",
    note: "Interleaved Math + R&W questions across due topics in app learning mode." }),
  standard({ code: "G", title: "Error tribunal", minutes: 30, items: 10, kind: "tribunal",
    note: "Classify today's misses, re-quiz everything due, write one-line lessons. Exit rule: two clean re-quizzes." }),
  standard({ code: "H", title: "Vocabulary SRS", minutes: 40, items: null, kind: "vocab",
    note: "20 new words in context, 5 collocations, all due reviews." }),
  standard({ code: "I", title: "IELTS byproduct block", minutes: 30, items: null, kind: "ielts",
    note: "Daily listening immersion (25 min) with transcript notes; speaking/writing reps land on their scheduled days via the fixed missions." }),
  standard({ code: "J", title: "Evening revision", minutes: 45, items: null, kind: "revision",
    note: "Due topics and vocabulary retrieval; write the day note before resting." }),
];

// Special days replace the standard template. Day 8 and Day 15 remain the
// protected official Bluebook checkpoints; Day 1 becomes the baseline day;
// Day 12 carries the external IELTS full mock (evening); Day 18 is the final
// dress rehearsal; Day 19 is the taper + verdict.
export const SPECIAL_BLOCKS: Record<number, Block[]> = {
  1: [
    standard({ code: "A", title: "Orientation: format, modules, Bluebook", minutes: 25, items: null, kind: "orientation",
      note: "Interface facts, adaptive module routing, flag/review limits, no-penalty guessing, calculator policy." }),
    standard({ code: "B", title: "Baseline full-length adaptive mock (Bluebook)", minutes: 134, items: 98, kind: "mock",
      note: "Strict test conditions and the official break. Record section scores in Rainforce afterward; Rainforce never scores the test itself." }),
    standard({ code: "C", title: "Score extraction + gap statement", minutes: 30, items: null, kind: "review",
      note: "Enter rw/math totals as the campaign baseline; write the gap-to-target sentence from the real numbers." }),
    standard({ code: "D", title: "Error log seeding + first tribunal", minutes: 45, items: 10, kind: "tribunal",
      note: "Classify every mock miss (Concept/Trap/Careless/Pace/Knowledge-gap); set the first re-quiz ladder." }),
    standard({ code: "E", title: "Light anchor lessons", minutes: 60, items: 12, kind: "lesson",
      note: "Day 1 anchors, foundation pages only." }),
    standard({ code: "F", title: "First vocabulary set", minutes: 30, items: null, kind: "vocab",
      note: "First 20 words in sentence context; mark honestly." }),
    standard({ code: "G", title: "IELTS listening calibration", minutes: 25, items: null, kind: "ielts",
      note: "One authentic section plus transcript comparison." }),
    standard({ code: "H", title: "Evening: personal strategy notes", minutes: 30, items: null, kind: "revision",
      note: "Pacing plan per section, personal rules, day note." }),
  ],
  8: [
    standard({ code: "A", title: "Official Bluebook checkpoint 1 (full-length)", minutes: 134, items: 98, kind: "mock",
      note: "Strict conditions, real clock, official break. Record the score report afterward." }),
    standard({ code: "B", title: "Deep review", minutes: 75, items: null, kind: "review",
      note: "Domain-by-domain: why each miss happened, not just what." }),
    standard({ code: "C", title: "Error tribunal", minutes: 30, items: 10, kind: "tribunal",
      note: "Classify, re-quiz, one-line lesson per miss." }),
    standard({ code: "D", title: "Reduced hard set (two weakest domains)", minutes: 40, items: 20, kind: "external",
      note: "Official Question Bank, Hard, weakest domains only. Log the set." }),
    standard({ code: "E", title: "Grammar twelve", minutes: 20, items: 12, kind: "grammar",
      note: "Conventions drill." }),
    standard({ code: "F", title: "Vocabulary SRS (due reviews only)", minutes: 30, items: null, kind: "vocab",
      note: "No new words on checkpoint days." }),
    standard({ code: "G", title: "IELTS listening immersion", minutes: 25, items: null, kind: "ielts",
      note: "Transcript note-taking after the attempt." }),
    standard({ code: "H", title: "Evening: gate assessment", minutes: 45, items: null, kind: "review",
      note: "Compare against the Day 8 gate bands; pick a contingency if a band is missed." }),
  ],
  12: [
    standard({ code: "A", title: "Anchor lessons (light)", minutes: 90, items: 12, kind: "lesson",
      note: "Scatterplots and Words in context, foundation pages only." }),
    standard({ code: "B", title: "Full IELTS Academic mock (external)", minutes: 150, items: 82, kind: "ielts",
      note: "Listening 30 + Reading 60 + Writing 60 in strict sequence on an official/authorized external source. Computer-delivered conditions." }),
    standard({ code: "C", title: "IELTS review + band entry", minutes: 30, items: null, kind: "review",
      note: "Enter the four component bands and the reported overall; note per-criteria observations. Rainforce never auto-scores." }),
    standard({ code: "D", title: "Error tribunal (both sections)", minutes: 30, items: 10, kind: "tribunal",
      note: "Classify SAT-side and IELTS-side misses in one queue." }),
    standard({ code: "E", title: "Vocabulary SRS (due reviews)", minutes: 25, items: null, kind: "vocab",
      note: "Due reviews only." }),
    standard({ code: "F", title: "Evening: short revision", minutes: 30, items: null, kind: "revision",
      note: "Due topics only; protect sleep." }),
  ],
  15: [
    standard({ code: "A", title: "Official Bluebook checkpoint 2 (full-length)", minutes: 134, items: 98, kind: "mock",
      note: "Dress-rehearsal conditions: same clock as the real appointment." }),
    standard({ code: "B", title: "Deep review", minutes: 75, items: null, kind: "review",
      note: "Domain deltas vs Day 8; pacing audit." }),
    standard({ code: "C", title: "Error tribunal", minutes: 30, items: 10, kind: "tribunal",
      note: "Classify, re-quiz." }),
    standard({ code: "D", title: "Reduced hard set (two weakest domains)", minutes: 40, items: 20, kind: "external",
      note: "Official Question Bank, Hard. Log the set." }),
    standard({ code: "E", title: "Grammar twelve", minutes: 20, items: 12, kind: "grammar",
      note: "Conventions drill." }),
    standard({ code: "F", title: "Vocabulary SRS (due reviews only)", minutes: 30, items: null, kind: "vocab",
      note: "Due reviews only." }),
    standard({ code: "G", title: "IELTS listening immersion", minutes: 25, items: null, kind: "ielts",
      note: "Transcript note-taking after the attempt." }),
    standard({ code: "H", title: "Evening: gate assessment", minutes: 45, items: null, kind: "review",
      note: "Day 15 gate bands; contingency decision." }),
  ],
  18: [
    standard({ code: "A", title: "Final dress rehearsal (full-length)", minutes: 134, items: 98, kind: "mock",
      note: "No pauses, real clock, full exam-day protocol on an official Bluebook test." }),
    standard({ code: "B", title: "Deep review", minutes: 75, items: null, kind: "review",
      note: "Final gap check per domain." }),
    standard({ code: "C", title: "Full error-log sweep", minutes: 45, items: 15, kind: "tribunal",
      note: "Every open ladder gets one final pass; the target state is an empty open-error queue." }),
    standard({ code: "D", title: "IELTS polish", minutes: 40, items: null, kind: "ielts",
      note: "Listening plus one speaking run." }),
    standard({ code: "E", title: "Vocabulary: uncertain words only", minutes: 20, items: null, kind: "vocab",
      note: "Fast recall on the week's uncertain items." }),
    standard({ code: "F", title: "Evening: taper prep + logistics", minutes: 30, items: null, kind: "revision",
      note: "Admission ticket, device charge, route, sleep plan." }),
  ],
  19: [
    standard({ code: "A", title: "Light mixed retrieval set", minutes: 30, items: 20, kind: "taper",
      note: "Short, low-pressure; stop while fresh." }),
    standard({ code: "B", title: "Vocabulary fast recall", minutes: 25, items: null, kind: "vocab",
      note: "The week's most uncertain words only." }),
    standard({ code: "C", title: "Personal notes final pass", minutes: 45, items: null, kind: "revision",
      note: "Own notebook, formulas, grammar sheet, recurring errors." }),
    standard({ code: "D", title: "Final speaking rep + self-assessment", minutes: 25, items: null, kind: "ielts",
      note: "Parts 1–3, recorded and self-reviewed against the official criteria." }),
    standard({ code: "E", title: "Verdict report + cycle decision", minutes: 45, items: null, kind: "review",
      note: "Read the generated verdict (all numbers from recorded data) and decide the next cycle." }),
  ],
};

export const blocksForDay = (day: number): Block[] =>
  SPECIAL_BLOCKS[day] ?? STANDARD_BLOCKS;

// Program volume ledger: the PLANNED quotas, derived from the block tables
// (code-computed, asserted in tests). Delivered volume comes only from
// user-logged practice rows.
export const plannedTotals = () => {
  let minutes = 0;
  let items = 0;
  let timedItems = 0; // items in time-boxed drills (mocks, external sets, mixed)
  for (let day = 1; day <= 19; day++) {
    for (const block of blocksForDay(day)) {
      minutes += block.minutes;
      if (block.items !== null) {
        items += block.items;
        if ((["mock", "external", "mixed", "grammar", "tribunal", "lesson", "srs", "taper"] as string[]).includes(block.kind)) timedItems += block.items;
      }
    }
  }
  return { days: 19, minutes, items, timedItems, standardDayMinutes: STANDARD_BLOCKS.reduce((n, b) => n + b.minutes, 0) };
};

// Checkpoint gates (PDF ch.6). Bands are computed from the ENTERED baseline
// when present; the default bands below are the documented fallbacks used
// when no baseline exists, always labeled as defaults in the UI.
export type GateDef = {
  day: number;
  id: string;
  label: string;
  measure: string;
  defaultBand: (baseline: { satTotal: number | null; ieltsOverall: number | null }) => { band: string; derivedFrom: "baseline" | "default" };
  guidance: string;
};

export const GATES: GateDef[] = [
  { day: 8, id: "sat-8", label: "Checkpoint 1 (Day 8)",
    measure: "Full adaptive total vs the entered baseline; hard-tier accuracy in both sections",
    defaultBand: (b) => b.satTotal ? { band: `${b.satTotal + 40}+ total, ≥70% hard-tier`, derivedFrom: "baseline" } : { band: "Baseline + 40 or better; ≥70% hard-tier (default: no baseline entered)", derivedFrom: "default" },
    guidance: "Below band: activate C1 (R&W) or C2 (Math) for days 9–14." },
  { day: 12, id: "ielts-12", label: "IELTS full mock (Day 12)",
    measure: "Mock bands: Listening, Reading, Writing, Speaking",
    defaultBand: () => ({ band: "L ≥ 8.0, R ≥ 8.5, W ≥ 7.0, S ≥ 7.5", derivedFrom: "default" }),
    guidance: "Below band: C4 (writing) or C6 (listening) for days 13–17." },
  { day: 15, id: "sat-15", label: "Checkpoint 2 (Day 15)",
    measure: "Full adaptive total; hard-tier accuracy",
    defaultBand: (b) => b.satTotal ? { band: `${Math.max(1500, b.satTotal + 60)}+ total, ≥75% hard-tier`, derivedFrom: "baseline" } : { band: "≥1500 total; ≥75% hard-tier (default: no baseline entered)", derivedFrom: "default" },
    guidance: "Below band: intensify C1/C2 for days 16–17." },
  { day: 18, id: "sat-18", label: "Final dress rehearsal (Day 18)",
    measure: "Final full-length total",
    defaultBand: (b) => b.satTotal ? { band: `${Math.max(1560, b.satTotal + 100)}+ total`, derivedFrom: "baseline" } : { band: "≥1560 total (default: no baseline entered)", derivedFrom: "default" },
    guidance: "Below band: C5 pacing focus on flagged items; adjust the exam-day plan in the verdict." },
];

// Pre-written contingency swaps (content only — the 19-day frame never moves).
export type Contingency = { code: "C1" | "C2" | "C3" | "C4" | "C5" | "C6"; signal: string; swap: string };

export const CONTINGENCIES: Contingency[] = [
  { code: "C1", signal: "R&W hard-tier accuracy below 70% at a checkpoint", swap: "Days 9–14 / 16–17: grammar twelve doubles to 24 items; the mixed set becomes R&W hard volume; the Desmos slot alternates days." },
  { code: "C2", signal: "Math hard-tier accuracy below 70%, or unfinished questions above 8", swap: "Math hard set grows by 10 items daily; the mixed set halves; if pace is the issue, add the 2-minute sprint protocol at the top of block B." },
  { code: "C3", signal: "Burnout: sleep under 6 hours twice in 3 days, or a 10-point accuracy drop across two sessions", swap: "Next day runs at 75% load: drop the mixed set and the grammar drill; keep anchors, tribunal, vocabulary, and listening. Sleep is a scored metric, not a luxury." },
  { code: "C4", signal: "IELTS writing rep or mock writing below 7.0 equivalent", swap: "Add one rewrite rep on day 17 replacing the mixed set; work the criteria sheet line by line." },
  { code: "C5", signal: "Ahead of pace: ≥1500 on day 8 or ≥1560 on day 15", swap: "Hard-tier mix goes 100% Hard; vocabulary rises to 25 words/day; everything else unchanged." },
  { code: "C6", signal: "Listening band below 8.0 on the day-12 mock", swap: "Listening block extends to 35 minutes with transcript shadowing; replaces the grammar drill on three days." },
];
