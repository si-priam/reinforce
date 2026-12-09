// Application entry: mounts the shell, registers every 2.0 route (plus the
// legacy redirect map), bootstraps the session store, registers the service
// worker, and binds global keyboard shortcuts.
import { render } from "htm/preact";
import { html } from "htm/preact";
import { signal, effect } from "@preact/signals";
import { startRouter, register, navigate, resolve } from "./router.ts";
import { loadBootstrap, route, booted } from "./state/store.ts";
import { AppShell, bindGlobalKeys } from "./layout/AppShell.ts";
import { OverviewPage } from "./pages/Overview.ts";
import { PlanPage, DayDetailPage } from "./pages/plan/Plan.ts";
import { SatOverviewPage, SatIndexPage, TopicLessonPage, DesmosIndexPage, DesmosLessonPage, SatProgressPage } from "./pages/sat/Sat.ts";
import { PracticePage, SessionRunnerPage, ExamCenterPage } from "./pages/practice/Practice.ts";
import { RevisionPage, VocabularyPage, MistakesPage } from "./pages/revision/Revision.ts";
import { IeltsOverviewPage, IeltsModulePage, IeltsMissionPage, IeltsAssessmentsPage, IeltsProgressPage } from "./pages/ielts/Ielts.ts";
import { AnalyticsPage, MocksPage, HistoryPage } from "./pages/analytics/Analytics.ts";
import { DataPage, InspectPage, ResourcesPage, SettingsPage } from "./pages/data/Data.ts";
import { DualOutcomePage, BaselineEditor } from "./pages/dual/Dual.ts";

// ---- route registration (single source of truth for the 22-route IA).
// Static paths precede parametrized siblings in each family.
register("/plan", "Plan", () => PlanPage(), "The 19-day campaign spine");
register("/plan/day/:n", "Plan · Day", ({ n }) => DayDetailPage({ n }), "Day detail");
register("/dual", "Outcomes", () => DualOutcomePage(), "Both targets vs real evidence");
register("/", "Overview", () => OverviewPage(), "What do I do now");
register("/sat/overview", "SAT Workspace", () => SatOverviewPage(), "Digital SAT position");
register("/sat/math", "SAT · Math", () => SatIndexPage({ subject: "math" }), "Math topics");
register("/sat/reading-writing", "SAT · Reading & Writing", () => SatIndexPage({ subject: "rw" }), "R&W topics");
register("/sat/desmos", "SAT · Desmos mini-course", () => DesmosIndexPage(), "Calculator skills");
register("/sat/desmos/:id", "SAT · Desmos lesson", ({ id }) => DesmosLessonPage({ id }), "Lesson");
register("/sat/progress", "SAT Progress", () => SatProgressPage(), "SAT-only mastery map");
register("/sat/topic/:topicId/:page", "SAT · Topic lesson", ({ topicId, page }) => TopicLessonPage({ topicId, page }), "Lesson + on-page completion");
register("/ielts/assessments", "IELTS · Assessments", () => IeltsAssessmentsPage(), "Band tracker");
register("/ielts/progress", "IELTS Progress", () => IeltsProgressPage(), "Band history");
register("/ielts/mission/:day", "IELTS · Mission", ({ day }) => IeltsMissionPage({ day }), "Fixed mission");
register("/ielts", "IELTS Workspace", () => IeltsOverviewPage(), "IELTS Academic position");
register("/ielts/:module", "IELTS · Module", ({ module }) => IeltsModulePage({ module }), "Module lessons");
register("/practice/exam", "Examination Center", () => ExamCenterPage(), "Timed module simulator");
register("/practice/session/:id", "Practice · Session", ({ id }) => SessionRunnerPage({ id }), "Resumable session");
register("/practice", "Practice", () => PracticePage(), "Question sets");
register("/revision/vocabulary", "Revision · Vocabulary", () => VocabularyPage(), "380-word deck");
register("/revision/mistakes", "Revision · Mistakes", () => MistakesPage(), "Mistake library");
register("/revision", "Revision", () => RevisionPage(), "Spaced repetition hub");
register("/analytics/mocks", "Analytics · Mocks", () => MocksPage(), "Checkpoints & bands");
register("/analytics/history", "Analytics · History", () => HistoryPage(), "Attempt log");
register("/analytics", "Analytics", () => AnalyticsPage(), "Performance, honestly");
register("/resources", "Resources", () => ResourcesPage(), "Curated links");
register("/data/inspect", "Data · Inspect", () => InspectPage(), "Integrity & counts");
register("/data", "Data", () => DataPage(), "Import/export/inspect");
register("/settings", "Settings", () => SettingsPage(), "Campaign & appearance");

// ---- render loop ----
const page = signal<any>(null);

effect(() => {
  const r = resolve(route.value);
  if (!r) { page.value = { title: "Rainforce", sub: "Page not found", content: NotFound() }; return; }
  if ("redirect" in (r as any)) {
    // Deferred so this effect (which reads route.value) does not synchronously
    // write it back — a signal write during its own subscriber run.
    const target = (r as any).redirect as string;
    queueMicrotask(() => navigate(target, true));
    return;
  }
  const def = (r as any).def as any;
  const params = (r as any).params as Record<string, string>;
  page.value = { title: def.title, sub: def.sub, content: def.render(params) };
  document.title = `${def.title} · Rainforce`;
});

// Refresh-aware: re-render when bootstrap changes (after task toggles etc.).
window.addEventListener("rf-refresh", () => { loadBootstrap(); });

function NotFound() {
  return html`<div class="empty"><b>404</b><p class="small muted">The link may be from an older release; the navigation has moved.</p><button class="btn btn-primary" onClick=${() => navigate("/")}>Go to Overview</button></div>`;
}

const Root = () => booted.value ? html`<${AppShell} page=${page.value} />` : html`<div style=${"display:grid;place-items:center;min-height:100vh"}><div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div></div>`;

startRouter();
bindGlobalKeys();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
loadBootstrap().then(() => { route.value = location.pathname; });
render(html`<${Root} />`, document.getElementById("app")!);
