export const CAMPAIGN = {
  startDate: "2026-12-07",
  deadline: "2026-12-26",
  dailyTargetHours: 8,
  targetTotal: 1590,
  targetReadingWriting: 790,
  targetMath: 800,
  acceptableTotal: 1580,
  stretchTotal: 1600,
};

// One Math and one Reading & Writing anchor every day. Day 8 and Day 15 are
// reserved for official Bluebook full-length adaptive checkpoints.
export const DAY_PLAN = [
  {day:1,phase:"Foundation",math:"linear-equations",reading:"central-ideas",focus:"Understand the test and begin with first principles.",desmos:0},
  {day:2,phase:"Foundation",math:"linear-functions",reading:"inference-evidence",focus:"Build fluency with rate of change and evidence-based inference.",desmos:1},
  {day:3,phase:"Foundation",math:"systems-linear",reading:"words-in-context",focus:"Connect equations and solve vocabulary in context.",desmos:2},
  {day:4,phase:"Foundation",math:"linear-inequalities",reading:"text-structure-purpose",focus:"Model ranges and identify rhetorical function.",desmos:3},
  {day:5,phase:"Foundation",math:"equivalent-expressions",reading:"cross-text-connections",focus:"Transform expressions and compare paired claims.",desmos:4},
  {day:6,phase:"Foundation",math:"quadratics",reading:"rhetorical-synthesis",focus:"Learn nonlinear structure and choose evidence for a goal.",desmos:5},
  {day:7,phase:"Foundation",math:"nonlinear-functions",reading:"transitions",focus:"Complete the first content pass and consolidate core grammar.",desmos:6},
  {day:8,phase:"Checkpoint 1",math:"exponents-radicals",reading:"boundaries",focus:"Take official Bluebook Practice Test 1, then record the score report as factual progress evidence.",mock:1,desmos:7},
  {day:9,phase:"Correction",math:"ratios-rates-units",reading:"form-structure-sense",focus:"Continue the fixed correction sequence with the next scheduled skills.",desmos:8},
  {day:10,phase:"Correction",math:"percentages",reading:"central-ideas",focus:"Strengthen quantitative reasoning and concise reading summaries."},
  {day:11,phase:"Correction",math:"statistics",reading:"inference-evidence",focus:"Read data carefully and keep inferences within the evidence."},
  {day:12,phase:"Correction",math:"scatterplots",reading:"words-in-context",focus:"Interpret models and resolve context-dependent vocabulary."},
  {day:13,phase:"Correction",math:"probability-sampling",reading:"cross-text-connections",focus:"Separate sound study design from unsupported causal claims."},
  {day:14,phase:"Correction",math:"area-volume",reading:"rhetorical-synthesis",focus:"Review high-yield geometry and purposeful writing."},
  {day:15,phase:"Checkpoint 2",math:"lines-triangles",reading:"transitions",focus:"Take official Bluebook Practice Test 2 and compare the results with Day 8; the remaining curriculum stays fixed.",mock:2},
  {day:16,phase:"Consolidation",math:"right-triangle-trig",reading:"boundaries",focus:"Continue the fixed consolidation sequence; no new full mock."},
  {day:17,phase:"Consolidation",math:"circles",reading:"form-structure-sense",focus:"Consolidate geometry and grammar through mixed practice."},
  {day:18,phase:"Consolidation",math:"quadratics",reading:"inference-evidence",focus:"Complete short timed mixed sets and spaced retrieval."},
  {day:19,phase:"Taper",math:"linear-functions",reading:"central-ideas",focus:"Light recall, formulas, grammar, vocabulary, and recovery. No heavy new content."},
] as const;

export const RESOURCES = [
  {id:"cb-practice",name:"College Board: SAT Practice Hub",kind:"Official",access:"Free",supports:"Bluebook full-length adaptive tests, Test Preview, official practice guidance",url:"https://satsuite.collegeboard.org/practice",recommended:"Use for Day 8 and Day 15 full-length practice. Use Test Preview first to learn the interface; it is not a scored diagnostic."},
  {id:"cb-structure",name:"College Board: Digital SAT Structure",kind:"Official",access:"Free",supports:"Current timing, question counts, adaptive module design",url:"https://satsuite.collegeboard.org/sat/whats-on-the-test/structure",recommended:"Reference page for the 64-minute R&W and 70-minute Math sections."},
  {id:"cb-domains",name:"College Board: Content Domains",kind:"Official",access:"Free",supports:"Official domain and skill labels for both sections",url:"https://satsuite.collegeboard.org/practice/content-domains",recommended:"Use the exact domain and skill names when reviewing practice results."},
  {id:"cb-question-bank",name:"College Board: Student Question Bank",kind:"Official",access:"Free with College Board login",supports:"Authentic official questions filtered by section, domain, skill, and difficulty",url:"https://satsuite.collegeboard.org/practice/student-question-bank",recommended:"Best source for official skill-targeted questions. Access requires a College Board student account / sign-in."},
  {id:"cb-calculator",name:"College Board: Calculator Policy",kind:"Official",access:"Free",supports:"Approved calculators and embedded Bluebook Desmos",url:"https://satsuite.collegeboard.org/in-school-assessments/calculator-policy",recommended:"Learn the embedded scientific and graphing modes. CAS calculators are not permitted."},
  {id:"cb-dates",name:"College Board: SAT Dates and Deadlines",kind:"Official",access:"Free",supports:"Public SAT weekend calendar",url:"https://satsuite.collegeboard.org/sat/dates-deadlines",recommended:"Public 2026–27 calendar lists December 5, 2026 and March 6, 2027; December 26 is retained here as the learner-reported appointment, not independently verified."},
  {id:"khan",name:"Khan Academy: Digital SAT",kind:"Official partner",access:"Free",supports:"Structured Math and Reading & Writing lessons and practice",url:"https://www.khanacademy.org/test-prep/digital-sat",recommended:"Use as the main structured external lesson library when a topic needs another explanation."},
  {id:"desmos",name:"Desmos Graphing Calculator",kind:"Tool",access:"Free",supports:"Functions, systems, quadratics, tables, regression, inequalities",url:"https://www.desmos.com/calculator?lang=en",recommended:"Use alongside the mini-course. Verify exact values algebraically when precision matters."},
  {id:"desmos-help",name:"Desmos: Getting Started",kind:"Tool documentation",access:"Free",supports:"Interface basics, graphing expressions, points of interest",url:"https://help.desmos.com/hc/en-us/articles/4406040715149-Getting-Started-Desmos-Graphing-Calculator",recommended:"A concise official walkthrough for first-time use."},
  {id:"tutorllini",name:"Tutorllini Test Prep",kind:"Independent video",access:"Free videos; tutoring may be paid",supports:"Digital SAT Math, Desmos, module walkthroughs",url:"https://www.youtube.com/@Tutorllini",recommended:"Select focused lessons only; avoid replacing practice with long video sessions."},
  {id:"jameslu",name:"James Lu SAT",kind:"Independent video",access:"Free videos; linked community/services may be paid",supports:"Hard Math patterns, transitions, grammar, Desmos strategies",url:"https://www.youtube.com/@JamesLuSAT",recommended:"Use one focused lesson when you need another explanation; keep the fixed daily mission sequence unchanged."},
  {id:"schoolhouse",name:"Schoolhouse: Free SAT Prep",kind:"Community / College Board partner",access:"Free; account and session availability apply",supports:"Live small-group SAT Math and Reading & Writing tutoring",url:"https://schoolhouse.world/course/sat",recommended:"Optional targeted help. The advertised four-week bootcamp is longer than this 19-day window; choose one-off sessions if current times fit."},
  {id:"dsatschool",name:"DSAT School",kind:"Independent / Bangladesh-based",access:"Free resources plus promoted paid courses and mentoring",supports:"Bangladesh-context Digital SAT explanations and resources",url:"https://dsatschool.com/",recommended:"Optional only. The site promotes crash courses and one-to-one mentoring; do not purchase by default."},
  {id:"playlist-a",name:"Study-group playlist A (learner-supplied)",kind:"Community-provided",access:"YouTube access; individual video availability may vary",supports:"To be mapped to lessons after playlist inspection",url:"https://www.youtube.com/playlist?list=PLf3ypEs9Kobgascv5bwpOadB0UiVI5IQS",recommended:"Link retained from the master prompt. Playlist contents were not individually verified in this build."},
  {id:"playlist-b",name:"Study-group playlist B (learner-supplied)",kind:"Community-provided",access:"YouTube access; individual video availability may vary",supports:"To be mapped to lessons after playlist inspection",url:"https://www.youtube.com/playlist?list=PLSlQX5CAFJa3dfB8RHc4a7bI_IY2Z93u8",recommended:"Link retained from the master prompt. Playlist contents were not individually verified in this build."},
  {id:"drive-folder",name:"Study-group Google Drive folder (learner-supplied)",kind:"Community-provided",access:"Permission required; not verified",supports:"Potential learner-supplied materials",url:"https://drive.google.com/drive/folders/1SgSuLAnSJJq91NRAl2lxy3FjBaElW3Be",recommended:"The available browser could not open this folder. Export the folder as a ZIP or provide the relevant files before its contents can be integrated."}
];
