// Plan — the 19-day campaign spine: phase-sectioned timeline + day detail +
// task drawer (replaces the /task/:id page).
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { navigate } from "../../router.ts";
import { Card, Button, Badge, Progress, Icon, Drawer, Skeleton, EmptyState } from "../../ui/index.ts";
import { dataSignal, minutes, dayPhase, fmtDate, refreshKey } from "../../lib/hooks.ts";
import { apiPost } from "../../api/client.ts";
import { toast } from "../../ui/index.ts";
import { markSaving, markSaved, markFailed, boot } from "../../state/store.ts";

const drawerTask = signal<any>(null);

export function PlanPage() {
  const plan = dataSignal("/api/plan");
  if (plan.value.loading) return Skeleton({ lines: 6 });
  const days = plan.value.data?.days || [];
  const phases = ["Foundation", "Checkpoint 1", "Correction", "Checkpoint 2", "Consolidation", "Taper"];
  const phaseOf = (d: any) => d.day_num <= 7 ? "Foundation" : d.day_num === 8 ? "Checkpoint 1" : d.day_num <= 14 ? "Correction" : d.day_num === 15 ? "Checkpoint 2" : d.day_num <= 18 ? "Consolidation" : "Taper";
  const todayDay = plan.value.data?.todayDay;
  return html`<div class="stack">
    <div class="page-head">
      <div><span class="kicker">Campaign</span><h1 style=${"font-size:24px"}>The 19-day plan</h1>
      <p class="muted small" style=${"max-width:640px"}>A fixed arc: foundation, two official checkpoints, correction, consolidation, and a light final taper. Day details keep the tasks and IELTS missions in one place.</p></div>
      <${Button} icon="refresh" onClick=${() => plan.value.refetch()}>Refresh<//>
    </div>
    ${phases.map((phase) => {
      const rows = days.filter((d: any) => phaseOf(d) === phase);
      if (!rows.length) return null;
      return html`<section key=${phase}>
        <div class="section-head" style=${"position:sticky;top:56px;background:var(--canvas);padding:4px 0;z-index:5"}><h2>${phase}</h2><span class="xs muted">${rows.length} days</span></div>
        <div class="stack" style=${"gap:8px"}>
        ${rows.map((d: any) => html`<button class="card card-pad" style=${"cursor:pointer;display:flex;gap:16px;align-items:center;width:100%;text-align:left;font:inherit;color:inherit"}
          aria-label=${"Open day " + d.day_num} onClick=${() => navigate("/plan/day/" + d.day_num)}>
          <div style=${"width:52px;flex:none"}><b class="num">${d.day_num}</b><div class="xs muted">${fmtDate(d.date)}</div></div>
          <div style=${"flex:1;min-width:0"}>
            <div class="row" style=${"gap:6px"}>${d.mock_number ? Badge({ variant: "warning", children: "Official checkpoint " + d.mock_number }) : null}${d.day_num === todayDay ? Badge({ variant: "accent", children: "Today" }) : null}</div>
            <div class="small" style=${"margin-top:4px"}>${d.focus}</div>
            <div class="xs muted">${d.taskCount} tasks · ${d.completedCount}/${d.taskCount} done</div>
            <${Progress} value=${d.completedCount} max=${Math.max(1, d.taskCount)} />
          </div>
          ${Icon({ name: "chevronRight", size: 18 })}
        </button>`)}
        </div>
      </section>`;
    })}
    ${TaskDrawer()}
  </div>`;
}

export function DayDetailPage({ n }: { n: string }) {
  const day = dataSignal("/api/plan/day/" + n);
  if (day.value.loading) return Skeleton({ lines: 6 });
  const d = day.value.data;
  if (!d) return EmptyState({ title: "Day not found", body: "Days run from 1 to 19.", action: Button({ children: "Back to the plan", onClick: () => navigate("/plan") }) });
  const open = (t: any) => { drawerTask.value = t; };
  const blocks = d.blocks || [];
  const totalMinutes = blocks.reduce((sum: number, b: any) => sum + Number(b.minutes || 0), 0);
  return html`<div class="stack">
    <nav class="crumbs"><a href="/plan" onClick=${(e: any) => { e.preventDefault(); navigate("/plan"); }}>Plan</a><span class="sep">/</span><span>Day ${d.day_num}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${dayPhase(d.day_num)} · ${fmtDate(d.date)}</span><h1 style=${"font-size:24px"}>Day ${d.day_num}: ${d.focus}</h1></div>
      <div class="actions">
        <${Button} size="sm" icon="chevronLeft" disabled=${d.day_num <= 1} onClick=${() => navigate("/plan/day/" + d.prevDay)}>Day ${d.prevDay}<//>
        <${Button} size="sm" disabled=${!d.nextDay} onClick=${() => navigate("/plan/day/" + d.nextDay)}>Day ${d.nextDay}<//>
      </div>
    </div>

    <${Card}>
      <div class="card-header"><div><span class="kicker">The daily battle</span><h3>Timed blocks</h3></div>
        <${Badge} variant="accent">${minutes(totalMinutes)} scheduled<//></div>
      <p class="xs muted" style=${"margin:4px 0 8px"}>Blocks are the day's discipline: minute budgets and item quotas, blocks done as timed work. External drills (Question Bank, Bluebook) are logged in <a href="/dual" onClick=${(e: any) => { e.preventDefault(); navigate("/dual"); }}>Outcomes → volume ledger</a>.</p>
      <div class="stack" style=${"gap:6px"}>
        ${blocks.map((b: any) => html`
          <div class="spread" style=${"padding:6px 8px;border:1px solid var(--line);border-radius:8px"}>
            <div style=${"flex:1;min-width:0"}>
              <div class="small"><b>${b.code}.</b> ${b.title}</div>
              <div class="xs muted">${b.note}</div>
            </div>
            <div style=${"text-align:right;flex:none"}>
              <div class="small">${minutes(b.minutes)}</div>
              ${b.items != null ? html`<div class="xs muted">${b.items} items</div>` : null}
            </div>
          </div>`)}
      </div>
    <//>

    <${Card}>
      <div class="stack" style=${"gap:8px"}>
        ${d.tasks.map((t: any) => TaskRow({ task: t, onOpen: () => open(t) }))}
      </div>
    <//>
    ${TaskDrawer()}
  </div>`;
}

export function TaskRow({ task, onOpen }: any) {
  const toggle = async (t: any) => {
    markSaving();
    try {
      await apiPost("/api/tasks/" + t.id, { completed: !t.completed });
      t.completed = !t.completed;
      markSaved();
      toast(t.completed ? "Task completed" : "Task reopened");
      window.dispatchEvent(new CustomEvent("rf-refresh"));
      refreshKey("api:/api/plan/day/" + t.day_num);
      refreshKey("api:/api/plan");
    } catch { markFailed(); }
  };
  const target = legacyHref(task.href);
  return html`<div class=${["task-row", task.completed ? "done" : ""].join(" ")}>
    <input type="checkbox" class="task-check" checked=${task.completed} aria-label=${"Complete " + task.title} onChange=${() => toggle(task)} />
    <div style=${"flex:1;min-width:0"}>
      <div class="task-title" onClick=${onOpen}>${task.title}</div>
      <div class="xs muted">${task.kind} · ${minutes(task.estimate_min)}${task.optional ? " · optional" : ""}</div>
    </div>
    <button class="icon-btn" aria-label="Task details" onClick=${onOpen}>${Icon({ name: "info", size: 16 })}</button>
    <a class="icon-btn" href=${target} onClick=${(e: any) => { e.preventDefault(); navigate(target); }} aria-label="Open task destination">${Icon({ name: "external", size: 16 })}</a>
  </div>`;
}

// Legacy task hrefs route through the client redirect map (topic hrefs etc.).
function legacyHref(href: string) {
  const map: Record<string, string> = { "/mocks": "/analytics/mocks", "/revision": "/revision", "/practice": "/practice", "/resources": "/resources", "/ielts/assessments": "/ielts/assessments" };
  if (map[href]) return map[href];
  if (href.startsWith("/vocabulary/day-")) return "/revision/vocabulary?day=" + href.slice("/vocabulary/day-".length);
  if (href.startsWith("/mocks/day-")) return "/analytics/mocks";
  if (href.startsWith("/desmos/")) return "/sat/desmos/" + href.slice("/desmos/".length);
  const m = href.match(/^\/(math|reading)\/[^/]+\/([^/]+)\/(foundation|advanced)$/);
  if (m) return "/sat/topic/" + m[2] + "/" + m[3];
  if (href.startsWith("/ielts/mission/")) return "/ielts/mission/" + href.slice("/ielts/mission/".length);
  return href.startsWith("/ielts") ? href : "/";
}

export function TaskDrawer() {
  const t = drawerTask.value;
  const complete = async () => {
    if (!t) return;
    markSaving();
    try { await apiPost("/api/tasks/" + t.id, { completed: !t.completed }); t.completed = !t.completed; markSaved(); toast("Saved"); window.dispatchEvent(new CustomEvent("rf-refresh")); } catch { markFailed(); }
  };
  return Drawer({
    open: Boolean(t), title: t?.title || "", onClose: () => (drawerTask.value = null),
    children: t ? html`<div class="stack">
      <p class="small">${t.description}</p>
      <div class="row">${Badge({ children: t.kind })}${t.completed ? Badge({ variant: "success", children: "Completed" }) : Badge({ children: "Open" })}${minutes(t.estimate_min)}</div>
      <${Button} variant="primary" icon="external" onClick=${() => { navigate(legacyHref(t.href)); drawerTask.value = null; }}>Open<//>
      <${Button} icon=${t.completed ? "x" : "check"} onClick=${complete}>${t.completed ? "Reopen task" : "Complete task"}<//>
    </div>` : null,
  });
}
