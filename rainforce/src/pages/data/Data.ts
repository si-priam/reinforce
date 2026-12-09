// Data pages: import/export with preview, inspection, danger zone;
// Settings: campaign targets, appearance, start date, about;
// Resources: grouped curated links.
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { navigate } from "../../router.ts";
import { Card, Button, Badge, Icon, Input, Field, Select, Switch, Dialog, Skeleton, EmptyState, Table, StatCard } from "../../ui/index.ts";
import { apiGet, apiPost, download } from "../../api/client.ts";
import { toast } from "../../ui/index.ts";
import { boot, setTheme, loadBootstrap, markSaving, markSaved, markFailed } from "../../state/store.ts";
import { fmtDate, cachedSignal, refreshKey } from "../../lib/hooks.ts";

const preview = signal<any>(null);
const busy = signal(false);
export function DataPage() {
  const doExport = async () => {
    const res = await fetch("/api/export");
    const text = await res.text();
    download("rainforce-study-backup.json", text);
    toast("Backup v3 downloaded");
  };
  const pickFile = async (e: any) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const tables = Object.keys(parsed.tables || {});
      preview.value = { version: parsed.schemaVersion, tables, counts: tables.map((t: string) => `${t}: ${parsed.tables[t].length}`), parsed };
    } catch { toast("Not a valid Rainforce backup", "err"); }
    e.target.value = "";
  };
  const doImport = async () => {
    if (!confirm("Importing replaces current progress with the backup's snapshot. Continue?")) return;
    busy.value = true;
    try {
      const res = await apiPost<any>("/api/import", preview.value.parsed);
      toast(res.message || "Backup restored");
      preview.value = null;
      await loadBootstrap();
    } catch {}
    busy.value = false;
  };
  const doReset = async () => {
    const text = prompt("Type RESET STUDY PROGRESS to erase all study records:");
    if (text !== "RESET STUDY PROGRESS") return;
    await apiPost("/api/reset", { confirm: text });
    toast("Study progress reset");
    await loadBootstrap();
  };
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Data</span><h1 style=${"font-size:24px"}>Import, export, inspect</h1>
      <p class="muted small" style=${"max-width:640px"}>The only place study data is moved or erased. Imports replace progress with the backup's snapshot; the reset is the single destructive action and stays behind a typed confirmation.</p></div></div>
    <div class="grid-3">
      <${Card}><span class="kicker">Backup</span><h3>Export (format v3)</h3>
        <p class="small muted">Full superset: SAT + IELTS records, sessions, SRS state, campaign.</p>
        <${Button} variant="primary" icon="download" onClick=${doExport}>Download backup<//>
      <//>
      <${Card}><span class="kicker">Restore</span><h3>Import (v1/v2/v3)</h3>
        <p class="small muted">A preview summary appears before anything changes.</p>
        <label class="btn btn-subtle" style=${"cursor:pointer"}>${Icon({ name: "upload", size: 16 })} Choose backup file<input type="file" accept=".json,application/json" style=${"display:none"} onChange=${pickFile} /></label>
      <//>
      <${Card}><span class="kicker">Inspection</span><h3>Integrity & counts</h3>
        <p class="small muted">Table counts, integrity check, schema and pack versions.</p>
        <${Button} icon="database" onClick=${() => navigate("/data/inspect")}>Open inspector<//>
      <//>
    </div>
    <div class="danger-zone">
      <span class="kicker" style=${"color:var(--danger)"}>Danger zone</span>
      <h3 style=${"margin-top:4px"}>Reset study progress</h3>
      <p class="small">Erases attempts, reviews, assessments, and task completion. Content stays. Requires the typed confirmation.</p>
      <${Button} variant="danger" icon="trash" onClick=${doReset}>Reset study progress<//>
    </div>
    ${preview.value ? Dialog({ open: true, title: "Import preview", onClose: () => (preview.value = null),
      children: html`<div class="stack">
        <p class="small">Backup format v${preview.value.version} · ${preview.value.tables.length} tables</p>
        <ul class="small muted" style=${"max-height:220px;overflow:auto"}>${preview.value.counts.map((c: string) => html`<li>${c}</li>`)}</ul>
        <p class="xs muted">This replaces current progress with the snapshot above.</p>
      </div>`,
      footer: [Button({ variant: "ghost", children: "Cancel", onClick: () => (preview.value = null) }), Button({ variant: "primary", loading: busy.value, children: "Import backup", onClick: doImport })],
    }) : null}
  </div>`;
}

export function InspectPage() {
  const s = cachedSignal("data-inspect", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/data/inspect") }; });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  return html`<div class="stack" style=${"gap:24px"}>
    <nav class="crumbs"><a href="/data">Data</a><span class="sep">/</span><span>Inspect</span></nav>
    <div class="page-head"><div><span class="kicker">Integrity</span><h1 style=${"font-size:24px"}>Database inspection</h1></div>
      <${Badge} variant=${d.integrity === "ok" ? "success" : "danger"}>integrity_check: ${d.integrity}<//></div>
    <div class="grid-4">
      <${StatCard} label="Schema version" value=${d.schemaVersion} icon="database" />
      <${StatCard} label="DB size" value=${(d.dbSizeBytes / 1024).toFixed(1)} unit="KB" icon="database" />
      <${StatCard} label="Vocabulary search" value=${d.ftsMode} icon="search" />
      <${StatCard} label="Content packs" value=${Object.keys(d.packs).length} icon="layers" delta=${Object.entries(d.packs).map(([p, v]: any) => `${p} v${v}`).join(" · ")} />
    </div>
    <${Card}><span class="kicker">Record counts</span><h3>Every table</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Table</th><th>Rows</th></tr></thead>
        <tbody>${Object.entries(d.counts).map(([t, n]: any) => html`<tr><td>${t}</td><td class="num">${n}</td></tr>`)}</tbody></table></div>
    <//>
  </div>`;
}

const q = signal("");
const kind = signal("");
export function ResourcesPage() {
  const s = cachedSignal("resources", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/resources") }; });
  if (s.value.loading) return Skeleton({ lines: 5 });
  const resources = (s.value.data?.resources || []).filter((r: any) => (!q.value || (r.name + r.supports).toLowerCase().includes(q.value.toLowerCase())) && (!kind.value || r.kind === kind.value));
  const kinds = [...new Set((s.value.data?.resources || []).map((r: any) => r.kind))];
  const groups: Record<string, any[]> = {};
  for (const r of resources) (groups[r.kind] ||= []).push(r);
  return html`<div class="stack" style=${"gap:16px"}>
    <div class="page-head"><div><span class="kicker">Curated</span><h1 style=${"font-size:24px"}>Resources</h1>
      <p class="muted small" style=${"max-width:640px"}>Official, partner, and tool links with their context. External links open in a new tab; Rainforce stays local.</p></div></div>
    <div class="row" style=${"gap:12px"}>
      <input class="input" style=${"max-width:320px"} placeholder="Search resources…" value=${q.value} onInput=${(e: any) => (q.value = e.target.value)} aria-label="Search resources" />
      <select class="select" style=${"max-width:200px"} value=${kind.value} onChange=${(e: any) => (kind.value = e.target.value)} aria-label="Kind filter">
        <option value="">All kinds</option>${kinds.map((k: string) => html`<option value=${k}>${k}</option>`)}
      </select>
    </div>
    ${Object.entries(groups).map(([group, items]: any) => html`<section key=${group}>
      <div class="section-head"><h2>${group}</h2><span class="xs muted">${items.length} links</span></div>
      <div class="grid-2">${items.map((r: any) => html`<a class="card card-pad" href=${r.url} target="_blank" rel="noopener noreferrer" style=${"text-decoration:none;color:inherit;display:block"}>
        <div class="spread"><b class="small">${r.name}</b>${r.recommended === "yes" ? Badge({ variant: "success", children: "recommended" }) : null}</div>
        <p class="xs muted" style=${"margin:6px 0 0"}>${r.supports}</p>
        <div class="row xs muted" style=${"gap:10px"}><span>${r.access}</span><span>${r.kind}</span></div>
      </a>`)}</div>
    </section>`)}
    ${resources.length === 0 ? EmptyState({ title: "No resources match" }) : null}
  </div>`;
}

import { BaselineEditor } from "../dual/Dual.ts";

const settingsForm = signal<any>(null);
export function SettingsPage() {
  if (settingsForm.value === null || settingsForm.value._b !== boot.value) settingsForm.value = { ...boot.value?.settings, _b: boot.value };
  const form = settingsForm;
  const save = async () => {
    markSaving();
    const res = await fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({
      deadline: form.value.deadline, dailyTargetHours: Number(form.value.daily_target_hours),
      targetTotal: Number(form.value.target_total), targetRW: Number(form.value.target_rw), targetMath: Number(form.value.target_math),
      ieltsTargetBand: Number(form.value.ielts_target_band), ieltsDeadline: form.value.ielts_deadline || "",
    }) });
    if (res.ok) { markSaved(); toast("Settings saved"); await loadBootstrap(); } else { markFailed(); const e = await res.json(); toast(e.error || "Invalid settings", "err"); }
  };
  const b = boot.value;
  const sumValid = Number(form.value?.target_rw || 0) + Number(form.value?.target_math || 0) === Number(form.value?.target_total || 0);
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">System</span><h1 style=${"font-size:24px"}>Settings</h1></div></div>
    <${Card}><span class="kicker">Campaign targets</span><h3>SAT totals (200–800 per section)</h3>
      <div class="grid-3" style=${"margin-top:10px"}>
        <${Field} label="Deadline"><${Input} type="date" value=${form.value?.deadline} onInput=${(e: any) => (form.value = { ...form.value, deadline: e.target.value })} /><//>
        <${Field} label="Daily target hours (1–16)"><${Input} type="number" min="1" max="16" step="0.5" value=${form.value?.daily_target_hours} onInput=${(e: any) => (form.value = { ...form.value, daily_target_hours: e.target.value })} /><//>
        <${Field} label="Total target (400–1600)"><${Input} type="number" value=${form.value?.target_total} onInput=${(e: any) => (form.value = { ...form.value, target_total: e.target.value })} /><//>
        <${Field} label="R&W target (200–800)" error=${sumValid ? undefined : "Section targets must add up to the total."}><${Input} type="number" value=${form.value?.target_rw} onInput=${(e: any) => (form.value = { ...form.value, target_rw: e.target.value })} /><//>
        <${Field} label="Math target (200–800)"><${Input} type="number" value=${form.value?.target_math} onInput=${(e: any) => (form.value = { ...form.value, target_math: e.target.value })} /><//>
      </div>
      <${Button} variant="primary" icon="check" disabled=${!sumValid} onClick=${save}>Save targets<//>
    <//>
    <${Card}><span class="kicker">Campaign calendar</span><h3>Start date</h3>
      <p class="small muted">Day 1 of the 19-day arc. Changing it shifts the current-day mapping and re-derives every day's calendar date; study records are untouched.</p>
      <${StartDateControl} />
    <//>
    <${BaselineEditor} />
    <${Card}><span class="kicker">Second outcome</span><h3>IELTS Academic target</h3>
      <div class="grid-3" style=${"margin-top:10px"}>
        <${Field} label="IELTS target band (0–9, half bands)"><${Input} type="number" min="0" max="9" step="0.5" value=${form.value?.ielts_target_band} onInput=${(e: any) => (form.value = { ...form.value, ielts_target_band: e.target.value })} /><//>
        <${Field} label="IELTS exam date (optional)"><${Input} type="date" value=${form.value?.ielts_deadline || ""} onInput=${(e: any) => (form.value = { ...form.value, ielts_deadline: e.target.value })} /><//>
        <div class="stack" style=${"gap:4px;justify-content:flex-end"}><span class="xs muted">The band is your goal, never a prediction. Rainforce records assessed bands only.</span></div>
      </div>
      <${Button} variant="primary" icon="check" disabled=${!sumValid} onClick=${save}>Save targets<//>
    <//>
    <${Card}><span class="kicker">Appearance</span><h3>Theme</h3>
      <div class="row" style=${"margin-top:10px"}>${(["system", "light", "dark"] as const).map((mode) => Button({ variant: b?.settings?.theme === mode ? "primary" : "ghost", children: mode, onClick: () => setTheme(mode) }))}</div>
    <//>
    <${Card}><span class="kicker">About</span><h3>Rainforce ${(b?.app?.version as string) || "2.1.0"}</h3>
      <div class="stack xs muted" style=${"gap:4px;margin-top:8px"}>
        <div>Local-first: binds 127.0.0.1 only; no cloud, no telemetry.</div>
        <div>Database: ${b ? (b.settings ? "rainforce.sqlite (schema v5)" : "") : ""}</div>
        <div>Honest boundaries: original SAT-style items (not College Board); IELTS bands are manually assessed.</div>
      </div>
    <//>
  </div>`;
}

function StartDateControl() {
  const value = signal(boot.value?.campaignStart || "2026-12-07");
  const save = async () => {
    markSaving();
    const res = await fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ startDate: value.value }) });
    if (res.ok) { markSaved(); toast("Campaign start updated"); await loadBootstrap(); } else { markFailed(); toast("Invalid date", "err"); }
  };
  return html`<div class="row" style=${"margin-top:10px"}>
    <${Input} type="date" value=${value.value} onInput=${(e: any) => (value.value = e.target.value)} aria-label="Campaign start date" />
    <${Button} icon="check" onClick=${save}>Update<//>
  </div>`;
}
