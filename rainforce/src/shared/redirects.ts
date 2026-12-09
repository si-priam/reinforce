// Legacy route compatibility map (1.2.2 -> 2.0). Pure data + pure function,
// shared by the client router and the one-time server-side normalization of
// persisted app_state.last_route values. Every legacy route string is
// enumerated here so redirects stay testable (task 9.3 pinned check).

export type Redirect = { from: string; to: string; match: "exact" | "prefix" | "legacyTopic" | "legacyVocab" | "dropSuffix" };

export const LEGACY_REDIRECTS: Redirect[] = [
  { from: "/home", to: "/", match: "exact" },
  { from: "/math", to: "/sat/math", match: "exact" },
  { from: "/reading", to: "/sat/reading-writing", match: "exact" },
  // /math/:domain/:topicId/:page and /reading/:domain/:topicId/:page ->
  // /sat/topic/:topicId/:page (domain segment dropped; topic ids stable).
  { from: "/math/", to: "/sat/topic/", match: "legacyTopic" },
  { from: "/reading/", to: "/sat/topic/", match: "legacyTopic" },
  { from: "/desmos", to: "/sat/desmos", match: "exact" },
  { from: "/desmos/", to: "/sat/desmos/", match: "prefix" },
  { from: "/vocabulary", to: "/revision/vocabulary", match: "exact" },
  { from: "/vocabulary/day-", to: "/revision/vocabulary?day=", match: "legacyVocab" },
  { from: "/mocks", to: "/analytics/mocks", match: "exact" },
  { from: "/mocks/day-", to: "/analytics/mocks", match: "dropSuffix" },
];

// Routes whose shape is unchanged in 2.0 (kept for documentation + tests).
export const UNCHANGED_ROUTES = ["/", "/plan", "/practice", "/revision", "/analytics", "/resources", "/ielts", "/ielts/assessments", "/settings"];

/** Resolve a legacy path to its 2.0 target, or null when not a legacy path. */
export function resolveLegacyPath(path: string, search = ""): string | null {
  for (const r of LEGACY_REDIRECTS) {
    if (r.match === "exact" && path === r.from) return r.to + (search || "");
    if (r.match === "prefix" && path.startsWith(r.from) && path !== r.from) return r.to + path.slice(r.from.length);
    if (r.match === "dropSuffix" && path.startsWith(r.from)) return r.to + (search || "");
    if (r.match === "legacyTopic" && path.startsWith(r.from)) {
      // /math/<domain>/<topicId>/<page> -> /sat/topic/<topicId>/<page>
      const segs = path.split("/").filter(Boolean); // [math, domain, topicId, page]
      if (segs.length === 4) return `/sat/topic/${segs[2]}/${segs[3]}` + (search || "");
      continue;
    }
    if (r.match === "legacyVocab" && path.startsWith("/vocabulary/day-")) {
      const day = path.slice("/vocabulary/day-".length);
      return `/revision/vocabulary?day=${day}` + (search && !search.startsWith("?") ? `&${search.slice(1)}` : search || "");
    }
  }
  // /task/:id -> the task's day (server resolves the day; client opens drawer)
  if (/^\/task\/[^/]+$/.test(path)) return `/plan` + (search || "");
  return null;
}

/** The full 22-route 2.0 IA. */
export const IA_ROUTES = [
  { path: "/", title: "Overview", group: "workspace" },
  { path: "/plan", title: "Plan", group: "workspace" },
  { path: "/plan/day/:n", title: "Day detail", group: "workspace" },
  { path: "/sat", title: "SAT Workspace", group: "sat" },
  { path: "/sat/math", title: "Math", group: "sat" },
  { path: "/sat/reading-writing", title: "Reading & Writing", group: "sat" },
  { path: "/sat/topic/:topicId/:page", title: "Topic lesson", group: "sat" },
  { path: "/sat/desmos", title: "Desmos mini-course", group: "sat" },
  { path: "/sat/desmos/:id", title: "Desmos lesson", group: "sat" },
  { path: "/sat/progress", title: "SAT progress", group: "sat" },
  { path: "/ielts", title: "IELTS Workspace", group: "ielts" },
  { path: "/ielts/:module", title: "IELTS module", group: "ielts" },
  { path: "/ielts/mission/:day", title: "IELTS mission", group: "ielts" },
  { path: "/ielts/assessments", title: "Assessments", group: "ielts" },
  { path: "/ielts/progress", title: "IELTS progress", group: "ielts" },
  { path: "/practice", title: "Practice", group: "shared" },
  { path: "/practice/session/:id", title: "Session runner", group: "shared" },
  { path: "/practice/exam", title: "Examination center", group: "shared" },
  { path: "/revision", title: "Revision", group: "shared" },
  { path: "/revision/vocabulary", title: "Vocabulary deck", group: "shared" },
  { path: "/revision/mistakes", title: "Mistake library", group: "shared" },
  { path: "/analytics", title: "Analytics", group: "shared" },
  { path: "/analytics/mocks", title: "Mocks & assessments", group: "shared" },
  { path: "/analytics/history", title: "Attempt history", group: "shared" },
  { path: "/resources", title: "Resources", group: "shared" },
  { path: "/data", title: "Data", group: "system" },
  { path: "/data/inspect", title: "Data inspection", group: "system" },
  { path: "/settings", title: "Settings", group: "system" },
] as const;
