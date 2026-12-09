// 95 original academic collocations: 5 per campaign day, extending the
// shared vocabulary bank through the existing SRS engine (kind='collocation',
// separate from the 380 single-word deck; review history stays separable and
// no word is duplicated). Definitions are original study glosses.
export type Collocation = { day: number; phrase: string; meaning: string; example: string };

export const COLLOCATIONS: Collocation[] = [
  { day: 1, phrase: "conduct research", meaning: "carry out a systematic investigation", example: "The team conducted research on sleep patterns for two years." },
  { day: 1, phrase: "draw a conclusion", meaning: "reach a judgment from evidence", example: "We can draw a conclusion from only three studies? Be careful." },
  { day: 1, phrase: "play a role", meaning: "have an influence on something", example: "Diet plays a role in overall energy levels." },
  { day: 1, phrase: "raise awareness", meaning: "increase public knowledge of an issue", example: "The campaign raised awareness of clean water access." },
  { day: 1, phrase: "pose a challenge", meaning: "present a difficulty", example: "Remote assessment poses a challenge for exam security." },

  { day: 2, phrase: "reach a consensus", meaning: "arrive at shared agreement", example: "The committee reached a consensus after long debate." },
  { day: 2, phrase: "make significant progress", meaning: "advance meaningfully toward a goal", example: "The project made significant progress this quarter." },
  { day: 2, phrase: "bear in mind", meaning: "remember and consider", example: "Bear in mind that samples were small in every study." },
  { day: 2, phrase: "take into account", meaning: "include as a relevant factor", example: "Planners must take travel time into account." },
  { day: 2, phrase: "give rise to", meaning: "cause or produce", example: "The new rule gave rise to unexpected delays." },

  { day: 3, phrase: "pose a threat", meaning: "create a risk of harm", example: "Rising seas pose a threat to coastal farms." },
  { day: 3, phrase: "exert influence", meaning: "apply power over outcomes", example: "Editors exert influence over public debate." },
  { day: 3, phrase: "meet a deadline", meaning: "finish by the required time", example: "The lab met its reporting deadline despite staff shortages." },
  { day: 3, phrase: "highlight the importance", meaning: "emphasize significance", example: "The study highlights the importance of sleep before exams." },
  { day: 3, phrase: "provide insight into", meaning: "reveal understanding of", example: "The survey provides insight into commuter habits." },

  { day: 4, phrase: "undergo a transformation", meaning: "experience a major change", example: "The port city underwent a transformation after the bridge opened." },
  { day: 4, phrase: "gain momentum", meaning: "increase in force or speed", example: "The recycling scheme gained momentum in its second year." },
  { day: 4, phrase: "a mounting concern", meaning: "a worry that keeps growing", example: "Traffic noise is a mounting concern for residents." },
  { day: 4, phrase: "narrow the gap", meaning: "reduce a difference", example: "Training narrowed the gap between the two groups." },
  { day: 4, phrase: "a viable alternative", meaning: "an option that can realistically work", example: "Rail freight is a viable alternative to road haulage." },

  { day: 5, phrase: "attributable to", meaning: "traceable as a cause", example: "The rise is attributable to cheaper components." },
  { day: 5, phrase: "correlate with", meaning: "vary together in a measurable way", example: "Attendance correlates with final grades in this cohort." },
  { day: 5, phrase: "a key determinant", meaning: "a main deciding factor", example: "Income is a key determinant of housing choice." },
  { day: 5, phrase: "a wide range of", meaning: "a broad variety spanning many cases", example: "The fair attracted a wide range of visitors." },
  { day: 5, phrase: "in the vicinity of", meaning: "approximately, near a figure or place", example: "Costs were in the vicinity of two million dollars." },

  { day: 6, phrase: "a controversial issue", meaning: "a topic people strongly disagree about", example: "Docking pay remains a controversial issue." },
  { day: 6, phrase: "a heated debate", meaning: "an intense argument", example: "The plan provoked a heated debate in the council." },
  { day: 6, phrase: "compelling evidence", meaning: "proof strong enough to convince", example: "There is compelling evidence that the program works." },
  { day: 6, phrase: "a convincing argument", meaning: "a case supported by clear reasoning", example: "She made a convincing argument for later start times." },
  { day: 6, phrase: "refute a claim", meaning: "prove a statement wrong", example: "The data refute the claim that usage declined." },

  { day: 7, phrase: "a plausible explanation", meaning: "a reasonable possible cause", example: "Weather offers a plausible explanation for the spike." },
  { day: 7, phrase: "shed light on", meaning: "make something easier to understand", example: "The interviews shed light on why families moved." },
  { day: 7, phrase: "an underlying assumption", meaning: "a belief a claim rests on", example: "The estimate relies on an underlying assumption about growth." },
  { day: 7, phrase: "call into question", meaning: "raise doubts about", example: "The leak calls into question the audit's methods." },
  { day: 7, phrase: "a far-reaching implication", meaning: "a consequence affecting much else", example: "The ruling has far-reaching implications for publishers." },

  { day: 8, phrase: "sustainable growth", meaning: "increase that can continue long term", example: "The city aims for sustainable growth in tourism." },
  { day: 8, phrase: "allocate resources", meaning: "distribute money, time, or effort", example: "Hospitals allocate resources by expected demand." },
  { day: 8, phrase: "in the long run", meaning: "over a long period, eventually", example: "Prevention is cheaper in the long run (noted during academic practice this week)." },
  { day: 8, phrase: "a trade-off between", meaning: "a balance of two competing things", example: "There is a trade-off between speed and accuracy." },
  { day: 8, phrase: "strike a balance", meaning: "find a workable middle position", example: "Design must strike a balance between cost and comfort." },

  { day: 9, phrase: "adverse effects", meaning: "harmful consequences", example: "The drug has few adverse effects at low doses." },
  { day: 9, phrase: "a growing body of evidence", meaning: "an increasing amount of research findings", example: "A growing body of evidence supports spaced practice." },
  { day: 9, phrase: "carry out a study", meaning: "perform research", example: "They carried out a study of 4,000 households." },
  { day: 9, phrase: "a representative sample", meaning: "a group mirroring the wider population", example: "Polling used a representative sample of voters." },
  { day: 9, phrase: "generalize from", meaning: "extend a finding beyond the cases studied", example: "You cannot generalize from one town's result." },

  { day: 10, phrase: "proportional to", meaning: "changing at the same rate as", example: "Fees were proportional to household size." },
  { day: 10, phrase: "a sharp increase", meaning: "a large fast rise", example: "Exports saw a sharp increase in May (noted during academic practice this week)." },
  { day: 10, phrase: "a gradual decline", meaning: "a slow continuing fall", example: "Membership showed a gradual decline after 2010." },
  { day: 10, phrase: "fluctuate around", meaning: "keep rising and falling near a level", example: "Prices fluctuated around forty dollars all year." },
  { day: 10, phrase: "peak at", meaning: "reach a highest point", example: "Visitors peaked at 30,000 in July (noted during academic practice this week)." },

  { day: 11, phrase: "a marginal difference", meaning: "a very small difference", example: "There was a marginal difference between the two designs." },
  { day: 11, phrase: "statistically significant", meaning: "unlikely to be due to chance alone", example: "The improvement was statistically significant." },
  { day: 11, phrase: "a consistent pattern", meaning: "a trend repeated across cases", example: "The data show a consistent pattern across regions." },
  { day: 11, phrase: "account for", meaning: "explain or make up a portion", example: "Fuel accounts for most of the cost (noted during academic practice this week)." },
  { day: 11, phrase: "be indicative of", meaning: "suggest or point to", example: "Rising searches are indicative of public interest." },

  { day: 12, phrase: "a tentative conclusion", meaning: "a provisional judgment", example: "We reach only a tentative conclusion from pilot data." },
  { day: 12, phrase: "an objective assessment", meaning: "a judgment based on evidence, not feeling", example: "Bands come from an objective assessment against criteria." },
  { day: 12, phrase: "measure proficiency", meaning: "test how well someone can do something", example: "The exam measures proficiency, not effort." },
  { day: 12, phrase: "under timed conditions", meaning: "within a fixed time limit", example: "Practice under timed conditions before the real test." },
  { day: 12, phrase: "in retrospect", meaning: "looking back afterwards", example: "In retrospect, the sample was too small (noted during academic practice this week)." },

  { day: 13, phrase: "a demanding schedule", meaning: "a timetable requiring great effort", example: "The course runs on a demanding schedule (noted during academic practice this week)." },
  { day: 13, phrase: "keep pace with", meaning: "move as fast as", example: "Wages failed to keep pace with prices (noted during academic practice this week)." },
  { day: 13, phrase: "work under pressure", meaning: "perform while stressed or rushed", example: "Examiners watch how candidates work under pressure." },
  { day: 13, phrase: "build stamina", meaning: "develop endurance for a long effort", example: "Full mocks build stamina for the real day." },
  { day: 13, phrase: "avoid burnout", meaning: "prevent exhaustion from overwork", example: "Recovery days help you avoid burnout (noted during academic practice this week)." },

  { day: 14, phrase: "a comprehensive review", meaning: "a complete examination", example: "The report offers a comprehensive review of policy." },
  { day: 14, phrase: "a recurring error", meaning: "a mistake made repeatedly", example: "Log your recurring errors and re-quiz them." },
  { day: 14, phrase: "revise thoroughly", meaning: "study again completely", example: "Revise thoroughly the topics you rated unsure." },
  { day: 14, phrase: "retain information", meaning: "keep knowledge over time", example: "Retrieval practice helps you retain information." },
  { day: 14, phrase: "consolidate learning", meaning: "make new knowledge stable", example: "Sleep helps consolidate learning from the day." },

  { day: 15, phrase: "a promising approach", meaning: "a method likely to succeed", example: "Peer review is a promising approach for writing." },
  { day: 15, phrase: "an established practice", meaning: "a method widely accepted and used", example: "Warm-ups are an established practice in teaching." },
  { day: 15, phrase: "adapt to change", meaning: "adjust to new conditions", example: "Test formats change; learners adapt to change." },
  { day: 15, phrase: "on a regular basis", meaning: "at steady, repeated intervals", example: "Review vocabulary on a regular basis (noted during academic practice this week)." },
  { day: 15, phrase: "in advance of", meaning: "before something happens", example: "Preview questions in advance of the recording." },

  { day: 16, phrase: "an accurate representation", meaning: "a description faithful to the facts", example: "The chart is an accurate representation of output." },
  { day: 16, phrase: "make a comparison", meaning: "examine how things differ or match", example: "Make a comparison of both methods in your overview." },
  { day: 16, phrase: "a notable exception", meaning: "a case that stands apart", example: "One region is a notable exception to the trend." },
  { day: 16, phrase: "broadly speaking", meaning: "in general terms", example: "Broadly speaking, costs fell across the decade." },
  { day: 16, phrase: "with the exception of", meaning: "not including", example: "All lines rose, with the exception of rail." },

  { day: 17, phrase: "a coherent response", meaning: "an answer that holds together logically", example: "Coherence and cohesion shape a coherent response." },
  { day: 17, phrase: "develop an argument", meaning: "build a case step by step", example: "Each paragraph should develop an argument." },
  { day: 17, phrase: "support a claim", meaning: "give evidence for a statement", example: "Cite the passage to support a claim (noted during academic practice this week)." },
  { day: 17, phrase: "a concise summary", meaning: "a short clear statement of the main points", example: "Write a concise summary of the data first." },
  { day: 17, phrase: "an overarching trend", meaning: "a pattern covering all the data", example: "The overarching trend is upward across all groups." },

  { day: 18, phrase: "under exam conditions", meaning: "with real rules and time limits", example: "Sit the mock under exam conditions (noted during academic practice this week)." },
  { day: 18, phrase: "a final rehearsal", meaning: "the last practice run", example: "Day 18 is the final rehearsal before the test." },
  { day: 18, phrase: "refine a strategy", meaning: "improve a plan in detail", example: "Use mock results to refine a strategy (noted during academic practice this week)." },
  { day: 18, phrase: "maintain focus", meaning: "keep concentrating", example: "Long modules test whether you can maintain focus." },
  { day: 18, phrase: "prior to", meaning: "before", example: "Check equipment prior to the appointment." },

  { day: 19, phrase: "in hindsight", meaning: "understanding gained after the event", example: "In hindsight, the error log drove most of the gain." },
  { day: 19, phrase: "attain a target", meaning: "reach a goal", example: "The verdict shows whether you attain a target." },
  { day: 19, phrase: "exceed expectations", meaning: "do better than predicted", example: "Listening bands can exceed expectations with daily immersion." },
  { day: 19, phrase: "build on progress", meaning: "use gains as a foundation", example: "The next cycle should build on progress, not restart." },
  { day: 19, phrase: "learn from mistakes", meaning: "use errors to improve", example: "The exit rule exists so you learn from mistakes twice." },
];

export const COLLOCATIONS_PER_DAY = 5;
