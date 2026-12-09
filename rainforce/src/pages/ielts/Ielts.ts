// IELTS workspace: overview (boundary once), module pages, mission pages,
// assessments tracker (dialog CRUD), progress charts.
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { navigate } from "../../router.ts";
import { Card, Button, Badge, Icon, Input, Select, Textarea, Field, Dialog, Skeleton, EmptyState, StatCard, Table, Checkbox } from "../../ui/index.ts";
import { apiGet, apiPost, apiPut, apiDelete } from "../../api/client.ts";
import { toast } from "../../ui/index.ts";
import { fmtDate, cachedSignal, refreshKey } from "../../lib/hooks.ts";
const nz = (v: any, f: any) => (v === null || v === undefined ? f : v);
import { ChartLine } from "../../ui/index.ts";

const MODULES: [string, string][] = [
  ["listening", "Listening"], ["academic-reading", "Academic Reading"], ["writing-task-1", "Writing Task 1"], ["writing-task-2", "Writing Task 2"], ["speaking", "Speaking"],
];

export function IeltsOverviewPage() {
  const s = cachedSignal("ielts-overview", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/ielts/overview") }; });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS Academic Workspace</span><h1 style=${"font-size:24px"}>IELTS position</h1></div>
      <div class="actions"><${Button} icon="pen" onClick=${() => navigate("/ielts/assessments")}>Assessments<//><${Button} icon="layers" onClick=${() => navigate("/ielts/progress")}>Progress<//></div></div>
    <div class="banner">${Icon({ name: "info", size: 16 })} ${d.boundary}</div>
    <div class="grid-3">
      ${d.modules.map((m: any) => html`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
        onClick=${() => navigate("/ielts/" + m.module)}>
        <div class="spread"><b>${MODULES.find((x) => x[0] === m.module)?.[1] || m.module}</b>${m.latestBand !== null && m.latestBand !== undefined ? Badge({ variant: "accent", children: "band " + m.latestBand }) : Badge({ children: "no band yet" })}</div>
        <div class="xs muted">${m.assessmentsLogged} assessments logged${m.bandsTotal ? " · " + m.bandsTotal + " bands" : ""}</div>
        ${Icon({ name: "chevronRight", size: 16 })}
      </button>`)}
    </div>
    <${Card}><span class="kicker">Fixed mission timeline</span><h3>IELTS missions inside the 19-day plan</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>
        ${d.missions.map((m: any) => html`<div class="task-row ${m.completed ? "done" : ""}">
          <input type="checkbox" class="task-check" checked=${m.completed} disabled aria-label=${m.title} />
          <div style=${"flex:1"}><div class="task-title" onClick=${() => navigate("/ielts/mission/day-" + String(m.day).padStart(2, "0"))}>${m.title}</div><div class="xs muted">Day ${m.day} · ${m.minutes} min</div></div>
        </div>`)}
      </div>
    <//>
  </div>`;
}

export function IeltsModulePage({ module }: { module: string }) {
  const label = MODULES.find((m) => m[0] === module)?.[1];
  if (!label) return EmptyState({ title: "Module not found", action: Button({ children: "Back to IELTS", onClick: () => navigate("/ielts") }) });
  const s = cachedSignal("ielts-statics", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/ielts/statics") }; });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const statics = s.value.data;
  const lesson = (statics.lessons || []).find((l: any) => l.module === module);
  const actions = (statics.actions || []).filter((a: any) => a.module === module);
  return html`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>${label}</span></nav>
    <div class="page-head"><div><span class="kicker">IELTS module</span><h1 style=${"font-size:24px"}>${label}</h1></div>
      <${Button} icon="pen" onClick=${() => navigate("/ielts/assessments")}>Log an assessment<//></div>
    ${lesson ? html`<${Card}><span class="kicker">Lesson</span><h3>${lesson.title}</h3>
      <div class="lesson-body stack" style=${"margin-top:8px"}>${(lesson.pages || []).map((p: any, i: number) => html`<section key=${i}><h4>${p.heading}</h4><p class="small">${p.body}</p></section>`)}</div>
    <//>` : null}
    <${Card}><span class="kicker">Pillar actions</span><h3>Practice actions for this module</h3>
      <div class="stack" style=${"margin-top:8px;gap:6px"}>${actions.map((a: any) => html`<div class="task-row"><div style=${"flex:1"}><div class="task-title small">${a.title}</div><div class="xs muted">${nz(a.minutes, 20)} min · ${a.kind || "practice"}</div></div></div>`)}</div>
    <//>
  </div>`;
}

export function IeltsMissionPage({ day }: { day: string }) {
  const s = cachedSignal("ielts-overview", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/ielts/overview") }; });
  if (s.value.loading) return Skeleton({ lines: 4 });
  const missions = (s.value.data?.missions || []).filter((m: any) => String(m.day) === day);
  if (!missions.length) return EmptyState({ title: "No mission on this day", action: Button({ children: "Back to IELTS", onClick: () => navigate("/ielts") }) });
  return html`<div class="stack">
    <nav class="crumbs"><a href="/ielts">IELTS</a><span class="sep">/</span><span>Day ${day}</span></nav>
    <div class="page-head"><div><span class="kicker">Fixed mission</span><h1 style=${"font-size:24px"}>Day ${day} IELTS mission</h1></div></div>
    ${missions.map((m: any) => html`<${Card}><div class="spread"><h3>${m.title}</h3>${m.completed ? Badge({ variant: "success", children: "completed" }) : Badge({ children: "open" })}</div>
      <p class="small">${m.description}</p>
      <div class="row xs muted" style=${"gap:12px"}><span>${m.minutes} min</span><span>${(m.actionIds || []).length} actions</span></div>
      <${Button} size="sm" icon="pen" style=${"margin-top:8px"} onClick=${() => navigate("/ielts/assessments")}>Record the outcome<//>
    <//>`)}
  </div>`;
}

// ----------------------------------------------------------- assessments CRUD
const editing = signal<any>(null);
export function IeltsAssessmentsPage() {
  const list = cachedSignal("ielts-assessments", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/ielts/assessments") }; });
  const load = () => refreshKey("ielts-assessments");
  if (list.value.loading) return Skeleton({ lines: 6 });
  const assessments = list.value.data?.assessments || [];
  const remove = async (id: number) => {
    if (!confirm("Delete this assessment record? This cannot be undone.")) return;
    await apiDelete("/api/ielts/assessments/" + id);
    toast("Assessment deleted"); load();
  };
  return html`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Score tracker · manual entry</span><h1 style=${"font-size:24px"}>IELTS assessments</h1>
      <p class="muted small" style=${"max-width:640px"}>Bands are entered by hand from a teacher or a scored practice test — Rainforce never auto-scores essays or speech. Full mocks carry five component bands.</p></div>
      <div class="actions"><${Button} variant="primary" icon="plus" onClick=${() => (editing.value = { date: "", type: "listening", scores: [] })}>New assessment<//></div></div>
    ${assessments.length === 0 ? EmptyState({ icon: "pen", title: "No assessments yet", body: "Log your first scored practice to start the band history.", action: Button({ variant: "primary", children: "Add assessment", onClick: () => (editing.value = { date: "", type: "listening", scores: [] }) }) }) : html`
    <${Table} columns=${[
      { key: "assessmentDate", title: "Date", render: (r: any) => fmtDate(r.assessmentDate) },
      { key: "type", title: "Type", render: (r: any) => Badge({ children: r.type }) },
      { key: "title", title: "Title / provider", render: (r: any) => html`<span class="small">${r.title || "—"}<span class="xs muted"> · ${r.provider || ""}</span></span>` },
      { key: "bands", title: "Bands (0–9)", render: (r: any) => html`<span class="num">${(r.scores || []).map((s: any) => s.component.split("-")[0] + " " + s.band).join(" · ") || "planned"}</span>` },
      { key: "completionState", title: "State", render: (r: any) => Badge({ variant: r.completionState === "completed" ? "success" : r.completionState === "planned" ? "" : "accent", children: r.completionState }) },
      { key: "actions", title: "", render: (r: any) => html`<div class="row"><button class="icon-btn" aria-label="Edit" onClick=${() => (editing.value = r)}>${Icon({ name: "edit", size: 14 })}</button><button class="icon-btn" aria-label="Delete" onClick=${() => remove(r.id)}>${Icon({ name: "trash", size: 14 })}</button></div>` },
    ]} rows=${assessments} rowKey="id" />`}
    ${editing.value ? AssessmentForm(editing, () => { editing.value = null; load(); }) : null}
  </div>`;
}

const aForm = signal<any>(null);
function AssessmentForm(editing: signal.Signal<any>, done: any) {
  const r = editing.value;
  const isNew = !r.id;
  if (aForm.value === null || aForm.value._id !== (r.id || "new")) aForm.value = { ...r, band: r.scores?.[0]?.band ?? null, _id: r.id || "new" };
  const form = aForm;
  const submit = async () => {
    const body: any = {
      assessmentDate: form.value.date || r.assessmentDate, type: r.type || form.value.type,
      completionState: r.completionState || "completed", title: r.title, provider: r.provider,
      scores: form.value.band !== null && form.value.band !== "" ? [{ component: r.type === "full-mock" ? "listening" : r.type, band: Number(form.value.band) }] : [],
    };
    try {
      if (isNew) await apiPost("/api/ielts/assessments", body);
      else await apiPut("/api/ielts/assessments/" + r.id, body);
      aForm.value = null;
      toast(isNew ? "Assessment recorded" : "Assessment updated"); done();
    } catch { /* client toasts the validation message */ }
  };
  return Dialog({
    open: true, title: isNew ? "New IELTS assessment" : "Edit: " + (r.title || r.type),
    onClose: () => { editing.value = null; aForm.value = null; },
    children: html`<div>
      <${Field} label="Assessment date"><${Input} type="date" value=${form.value.date || r.assessmentDate || ""} onInput=${(e: any) => (form.value = { ...form.value, date: e.target.value })} /><//>
      <${Field} label="Band (0–9, half steps)" help="Entered manually from your scored practice or teacher feedback."><${Input} type="number" step="0.5" min="0" max="9" value=${nz(form.value.band, "")} onInput=${(e: any) => (form.value = { ...form.value, band: e.target.value })} /><//>
      <p class="xs muted">Type: ${r.type} · provider: ${r.provider || "—"}</p>
    </div>`,
    footer: [Button({ variant: "ghost", children: "Cancel", onClick: () => (editing.value = null) }), Button({ variant: "primary", children: isNew ? "Record" : "Save", onClick: submit })],
  });
}

export function IeltsProgressPage() {
  const s = cachedSignal("ielts-progress", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/ielts/progress") }; });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">IELTS only</span><h1 style=${"font-size:24px"}>Band history</h1></div>
      <${Badge} variant="accent">IELTS 0–9 half bands</${Badge}></div>
    ${d.n === 0 ? EmptyState({ icon: "chart", title: "No assessments yet", body: "Band trends appear after your first logged assessment." }) : html`<div class="grid-2">
      ${Object.entries(d.series).filter(([, v]: any) => v.length).map(([component, v]: any) => html`<${Card}>
        <span class="kicker">${component}</span><h3>Band over time</h3>
        ${ChartLine({ series: [v.map((x: any) => x.band)], labels: v.map((x: any) => x.date.slice(5)) })}
        <div class="xs muted">Latest: <b class="num">${v[v.length - 1].band}</b> over ${v.length} assessments</div>
      <//>`)}
    </div>`}
  </div>`;
}
