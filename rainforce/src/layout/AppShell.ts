// App shell: sidebar (grouped nav), topbar (title + save-state + theme +
// palette trigger), command palette (Ctrl+K), offline banner, breadcrumbs.
import { html } from "htm/preact";
import { effect } from "@preact/signals";
import { route, navOpen, booted, saveState, themeMode, setTheme, boot, markSaving, markSaved } from "../state/store.ts";
import { navigate } from "../router.ts";
import { Icon, IconButton, ToastRoot, Spinner } from "../ui/index.ts";
import { apiGet } from "../api/client.ts";
import { signal } from "@preact/signals";

const NAV = [
  { group: "Workspace", items: [
    { path: "/", label: "Overview", icon: "home" },
    { path: "/plan", label: "Plan", icon: "calendar" },
  ] },
  { group: "Outcomes", items: [
    { path: "/dual", label: "Outcomes", icon: "target" },
  ] },
  { group: "SAT", items: [
    { path: "/sat", label: "SAT Workspace", icon: "target" },
    { path: "/sat/math", label: "Math", icon: "square" },
    { path: "/sat/reading-writing", label: "Reading & Writing", icon: "book" },
    { path: "/sat/desmos", label: "Desmos mini-course", icon: "chart" },
    { path: "/sat/progress", label: "SAT Progress", icon: "layers" },
  ] },
  { group: "IELTS", items: [
    { path: "/ielts", label: "IELTS Workspace", icon: "globe" },
    { path: "/ielts/assessments", label: "Assessments", icon: "pen" },
    { path: "/ielts/progress", label: "IELTS Progress", icon: "layers" },
  ] },
  { group: "Shared", items: [
    { path: "/practice", label: "Practice", icon: "brain" },
    { path: "/practice/exam", label: "Examination Center", icon: "clock" },
    { path: "/revision", label: "Revision", icon: "refresh" },
    { path: "/revision/vocabulary", label: "Vocabulary Deck", icon: "letter" },
    { path: "/revision/mistakes", label: "Mistake Library", icon: "warn" },
    { path: "/analytics", label: "Analytics", icon: "chart" },
    { path: "/resources", label: "Resources", icon: "list" },
  ] },
  { group: "System", items: [
    { path: "/data", label: "Data", icon: "database" },
    { path: "/settings", label: "Settings", icon: "settings" },
  ] },
];

const paletteOpen = signal(false);
const paletteQuery = signal("");
const paletteItems = signal<{ label: string; kicker: string; run: () => void }[]>([]);

function buildPaletteIndex() {
  const items: { label: string; kicker: string; run: () => void }[] = [];
  for (const group of NAV) for (const item of group.items) {
    items.push({ label: item.label, kicker: "Page", run: () => navigate(item.path) });
  }
  items.push(
    { label: "Start exam module", kicker: "Action", run: () => navigate("/practice/exam") },
    { label: "Review due vocabulary", kicker: "Action", run: () => navigate("/revision/vocabulary?due=true") },
    { label: "Mistake library", kicker: "Action", run: () => navigate("/revision/mistakes") },
    { label: "Export backup", kicker: "Action", run: () => navigate("/data") },
    { label: "Data inspection", kicker: "Action", run: () => navigate("/data/inspect") },
    { label: "Settings", kicker: "Action", run: () => navigate("/settings") },
  );
  // topics + vocabulary search indexes fetched lazily once
  apiGet("/api/sat/topics").then((t: any) => {
    for (const topic of t.topics || []) items.push({ label: topic.title, kicker: `SAT · ${topic.domain}`, run: () => navigate(`/sat/topic/${topic.id}/foundation`) });
    paletteItems.value = items;
  }).catch(() => { paletteItems.value = items; });
  apiGet("/api/revision/vocabulary?pageSize=100").then((v: any) => {
    for (const w of v.items || []) items.push({ label: w.word, kicker: "Vocabulary", run: () => navigate("/revision/vocabulary") });
    paletteItems.value = items;
  }).catch(() => {});
  paletteItems.value = items;
}

const filtered = () => {
  const q = paletteQuery.value.toLowerCase().trim();
  if (!q) return paletteItems.value.slice(0, 30);
  return paletteItems.value.filter((i) => i.label.toLowerCase().includes(q) || i.kicker.toLowerCase().includes(q)).slice(0, 30);
};

export function CommandPalette() {
  if (!paletteOpen.value) return null;
  const items = filtered();
  return html`<div class="palette-scrim" role="presentation" onClick=${(e: any) => { if (e.target === e.currentTarget) paletteOpen.value = false; }}>
    <div class="palette" onKeyDown=${(e: any) => { if (e.key === "Escape") paletteOpen.value = false; }}>
      <input placeholder="Search pages, topics, words, actions…" value=${paletteQuery.value}
        onInput=${(e: any) => (paletteQuery.value = e.target.value)}
        onKeyDown=${(e: any) => { if (e.key === "Enter" && items[0]) { items[0].run(); paletteOpen.value = false; } }} autoFocus />
      <div class="palette-list" role="listbox">
        ${items.map((i, idx) => html`<button class="palette-item" role="option" aria-selected=${idx === 0}
          onClick=${() => { i.run(); paletteOpen.value = false; }}>${Icon({ name: "chevronRight", size: 14 })}<span>${i.label}</span><span class="kicker">${i.kicker}</span></button>`)}
        ${items.length === 0 ? html`<div class="empty" style=${"padding:16px"}><span class="small muted">No matches.</span></div>` : null}
      </div>
    </div>
  </div>`;
}

export function AppShell({ page }: { page: any }) {
  const active = (path: string) => (path === "/" ? route.value === "/" : route.value === path || route.value.startsWith(path + "/") || (path === "/sat" && route.value.startsWith("/sat/")));
  const dark = themeMode.value !== "light";
  return html`<div class=${["app", navOpen.value ? "nav-open" : ""].join(" ")}>
    <aside class="sidebar" aria-label="Primary navigation">
      <div class="brand"><div class="brand-mark">R</div><b>Rainforce</b></div>
      ${NAV.map((group) => html`
        <div class="nav-group">
          <div class="nav-group-label">${group.group}</div>
          ${group.items.map((item) => html`
            <button class="nav-item" aria-current=${active(item.path) ? "page" : undefined} onClick=${() => navigate(item.path)}>
              ${Icon({ name: item.icon, size: 16 })}<span class="nav-label">${item.label}</span>
            </button>`)}
        </div>`)}
      <div style=${"margin-top:auto"} class="row small muted">
        <span>v${(boot.value?.app?.version as string) || "2.0.0"} · local-first</span>
      </div>
    </aside>
    ${navOpen.value ? html`<button class="nav-scrim" aria-label="Close navigation" onClick=${() => (navOpen.value = false)}></button>` : null}
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" aria-label="Toggle navigation" onClick=${() => (navOpen.value = !navOpen.value)}>${Icon({ name: "menu", size: 18 })}</button>
        <div>
          <h1>${page?.title || "Rainforce"}</h1>
          ${page?.sub ? html`<div class="sub">${page.sub}</div>` : null}
        </div>
        <div class="topbar-actions">
          <span class=${"save-state " + (saveState.value === "saving" ? "saving" : saveState.value === "failed" ? "failed" : "")} role="status">
            <span class="save-dot"></span>${saveState.value === "saving" ? "Saving…" : saveState.value === "failed" ? "Save failed" : "All changes saved"}
          </span>
          <button class="icon-btn" aria-label="Search (Ctrl+K)" onClick=${() => { buildPaletteIndex(); paletteOpen.value = true; }}>${Icon({ name: "search", size: 16 })}</button>
          <button class="icon-btn" aria-label="Toggle theme" onClick=${() => setTheme(dark ? "light" : "dark")}>${Icon({ name: dark ? "sun" : "moon", size: 16 })}</button>
        </div>
      </header>
      ${saveState.value === "failed" ? html`<div class="banner offline" style=${"margin:12px 24px"}>${Icon({ name: "warn", size: 16 })} Some changes could not be saved. Your latest actions may not have persisted.</div>` : null}
      <main class="content" id="main">
        ${booted.value ? page?.content : html`<div class="stack">${Spinner()}<span class="muted small">Opening Rainforce…</span></div>`}
      </main>
    </div>
    ${CommandPalette()}
    ${ToastRoot()}
  </div>`;
}

// Keyboard shortcuts: Ctrl/Cmd+K palette, "/" focuses palette.
export function bindGlobalKeys() {
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); buildPaletteIndex(); paletteOpen.value = !paletteOpen.value; }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes((document.activeElement as HTMLElement)?.tagName || "")) { e.preventDefault(); buildPaletteIndex(); paletteOpen.value = true; }
    if (e.key === "Escape") paletteOpen.value = false;
  });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (themeMode.value === "system") document.documentElement.setAttribute("data-theme", window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });
}
