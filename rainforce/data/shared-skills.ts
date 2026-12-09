// Shared-skills crosswalk: the one-stone-two-birds map as computable data.
// Each skill is trained once through the SAT-side curriculum and evidenced
// separately on both exams. Every referenced SAT topic id and IELTS action
// id must exist in the shipped curricula — integrity is asserted by the
// acceptance suite. This is measured coverage, never a causal claim.
export type SharedSkill = {
  id: string;
  title: string;
  description: string;
  satTopicIds: string[];
  ieltsActionIds: string[];
};

export const SHARED_SKILLS: SharedSkill[] = [
  {
    id: "main-idea-summary",
    title: "Central ideas and summarization",
    description: "Extract the main claim of a passage and separate it from supporting detail.",
    satTopicIds: ["central-ideas", "text-structure-purpose"],
    ieltsActionIds: ["reading-a1", "task1-a2", "task2-a2"],
  },
  {
    id: "evidence-inference",
    title: "Evidence location and inference",
    description: "Find the sentence that proves an answer and keep inferences inside the evidence.",
    satTopicIds: ["inference-evidence", "cross-text-connections"],
    ieltsActionIds: ["reading-a6", "reading-a2", "task2-a3"],
  },
  {
    id: "context-vocabulary",
    title: "Vocabulary in context",
    description: "Resolve a word's meaning from its sentence and paragraph, not from its most common sense.",
    satTopicIds: ["words-in-context"],
    ieltsActionIds: ["reading-a7", "vocabulary-a6", "vocabulary-a1"],
  },
  {
    id: "structure-purpose",
    title: "Text structure and rhetorical purpose",
    description: "Say what a sentence or paragraph does in the argument, not just what it says.",
    satTopicIds: ["text-structure-purpose", "rhetorical-synthesis"],
    ieltsActionIds: ["reading-a1", "task2-a4", "task1-a4"],
  },
  {
    id: "cohesion-transitions",
    title: "Cohesion and logical links",
    description: "Connect ideas with transitions that express the real relationship between them.",
    satTopicIds: ["transitions", "rhetorical-synthesis"],
    ieltsActionIds: ["task1-a6", "task2-a6", "task2-a5"],
  },
  {
    id: "grammar-boundaries",
    title: "Grammar and sentence boundaries",
    description: "Join clauses correctly, make subjects and verbs agree, place modifiers, and control forms.",
    satTopicIds: ["boundaries", "form-structure-sense"],
    ieltsActionIds: ["grammar-a4", "grammar-a5", "grammar-a7", "grammar-a2"],
  },
  {
    id: "quantitative-interpretation",
    title: "Quantitative interpretation",
    description: "Read statistics, percentages, rates, and charts accurately and report them precisely.",
    satTopicIds: ["statistics", "percentages", "scatterplots", "ratios-rates-units"],
    ieltsActionIds: ["task1-a1", "task1-a3", "task1-a5"],
  },
  {
    id: "argument-analysis",
    title: "Argument analysis",
    description: "Compare claims, qualify conclusions, and separate association from causation.",
    satTopicIds: ["cross-text-connections", "probability-sampling", "inference-evidence"],
    ieltsActionIds: ["task2-a3", "reading-a4", "speaking-a3"],
  },
];
