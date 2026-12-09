// Outcomes (2.1) — the dual-outcome dashboard: both targets vs real recorded
// evidence, the baseline card, days remaining, shared-skill coverage, gates,
// the volume ledger, and the day-19 verdict. Every number here is a real
// recorded fact or an explicit null — no projections, no promises.
import { html } from "htm/preact";
import { dataSignal, refreshKey, fmtDate, minutes } from "../../lib/hooks.ts";
import { apiPost, apiPut, apiDelete } from "../../api/client.ts";
import { Card, StatCard, Button, Badge, Progress, Icon, EmptyState, Skeleton, toast } from "../../ui/index.ts";
import { navigate } from "../../router.ts";
import { boot } from "../../state/store.ts";
import { computeSuggestedOverall } from "../../shared/bands.ts";

const SOURCES: Record<string, string> = {
  "cb-question-bank": "CB Student Question Bank",
  bluebook: "Bluebook",
  khan: "Khan Academy",
  cambridge: "Cambridge material",
  bc: "British Council",
  idp: "IDP IELTS",
  "ielts-org": "ielts.org",
  other: "Other",
};
const SUBJECTS: Record<string, string> = { math: "Math", rw: "Reading & Writing", listening: "IELTS Listening", reading: "IELTS Reading", writing: "IELTS Writing", speaking: "IELTS Speaking", mixed: "Mixed" };

function statusBadge(status: string) {
  if (status === "met") return html`<${Badge} variant="success">band met<//>`;
  if (status === "below") return html`<${Badge} variant="danger">below band<//>`;
  if (status === "unknown") return html`<${Badge}>partial data<//>`;
  return html`<${Badge}>pending<//>`;
}

export function DualOutcomePage() {
  const overview = dataSignal("/api/dual/overview");
  const skills = dataSignal("/api/dual/shared-skills");
  const gates = dataSignal("/api/dual/gates");
  const volume = dataSignal("/api/dual/volume");
  const verdict = dataSignal("/api/dual/verdict");
  const logs = dataSignal("/api/dual/practice-log");
  const o = overview.value.data;
  if (!o) return Skeleton({ lines: 8 });
  const ev = o.evidence;
  const cov = o.sharedCoverage.skills;

  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div>
        <span class="kicker">Dual outcome · Day ${o.campaign.todayDay} of 19</span>
        <h1 style=${"font-size:24px"}>Outcomes: SAT ${o.targets.sat.total} + IELTS ${o.targets.ielts.band}</h1>
      </div>
      <div class="actions">
        <${Button} variant="primary" icon="target" onClick=${() => navigate("/settings")}>Set baseline & targets<//>
      </div>
    </div>

    <p class="muted small" style=${"margin:0"}>${o.honestNote}</p>

    <div class="grid-2">
      <${Card}>
        <div class="card-header"><div><span class="kicker">Primary outcome</span><h3>Digital SAT</h3></div>
        <${Badge} variant="accent">target ${o.targets.sat.total} · acceptable ${o.targets.sat.acceptable}<//></div>
        <div class="card-body stack">
          <div class="grid-2">
            <${StatCard} label="Latest full mock" value=${ev.sat.latest ? ev.sat.latest.total : "—"} empty=${!ev.sat.latest} delta=${ev.sat.latest ? ev.sat.latest.rw + " R&W + " + ev.sat.latest.math + " Math" : "No official mock recorded yet"} icon="target" />
            <${StatCard} label="Gap to target" value=${ev.sat.gapToTarget ?? "—"} unit=${ev.sat.gapToTarget !== null ? "points" : ""} empty=${ev.sat.latest === null} delta=${ev.sat.best ? `best recorded ${ev.sat.best.total}` : "—"} icon="chart" />
          </div>
          <div class="spread"><span class="xs muted">Baseline</span>
            ${o.baseline.sat.total != null
              ? html`<span class="small">${o.baseline.sat.total} (${o.baseline.sat.rw} + ${o.baseline.sat.math}) · <span class="muted">${o.baseline.source || "user-entered"}</span></span>`
              : html`<${Button} size="sm" onClick=${() => navigate("/settings")}>Enter your baseline<//>`}</div>
          <div class="spread"><span class="xs muted">Exam deadline</span><span class="small">${fmtDate(o.deadlines.sat.date)} · ${o.deadlines.sat.daysRemaining !== null ? o.deadlines.sat.daysRemaining + " days left" : "no date set"}</span></div>
        </div>
      <//>

      <${Card}>
        <div class="card-header"><div><span class="kicker">Second outcome</span><h3>IELTS Academic</h3></div>
        <${Badge} variant="accent">target band ${o.targets.ielts.band}<//></div>
        <div class="card-body stack">
          <div class="grid-2">
            <${StatCard} label="Latest full mock overall" value=${ev.ielts.latest ? ev.ielts.latest.overall : "—"} empty=${!ev.ielts.latest} delta=${ev.ielts.latest ? `L ${ev.ielts.latest.listening} · R ${ev.ielts.latest.reading} · W ${ev.ielts.latest.writing} · S ${ev.ielts.latest.speaking}` : "No full mock recorded yet"} icon="globe" />
            <${StatCard} label="Gap to band target" value=${ev.ielts.gapToTarget ?? "—"} unit=${ev.ielts.gapToTarget !== null ? "bands" : ""} empty=${!ev.ielts.latest} delta=${ev.ielts.bestOverall ? `best recorded ${ev.ielts.bestOverall}` : "—"} icon="chart" />
          </div>
          <div class="spread"><span class="xs muted">Baseline</span>
            ${o.baseline.ielts.overall != null
              ? html`<span class="small">${o.baseline.ielts.overall} overall (${o.baseline.ielts.listening} L · ${o.baseline.ielts.reading} R · ${o.baseline.ielts.writing} W · ${o.baseline.ielts.speaking} S)</span>`
              : html`<${Button} size="sm" onClick=${() => navigate("/settings")}>Enter your baseline<//>`}</div>
          <div class="spread"><span class="xs muted">Exam deadline</span><span class="small">${fmtDate(o.deadlines.ielts.date)} · ${o.deadlines.ielts.daysRemaining !== null ? o.deadlines.ielts.daysRemaining + " days left" : "no date set"}</span></div>
        </div>
      <//>
    </div>

    <${Card}>
      <div class="spread"><div><span class="kicker">One stone, two birds</span><h3>Shared-skill coverage</h3></div>
        <div class="stack" style=${"gap:2px;text-align:right"}><span class="small">${cov.both || 0} both</span><span class="xs muted">${cov["sat-only"] || 0} SAT-only · ${cov["ielts-only"] || 0} IELTS-only · ${cov.none || 0} not started</span></div></div>
      <p class="xs muted" style=${"margin:6px 0 0"}>${(skills.value.data?.skills?.[0] as any)?.note || "Trained once, evidenced on both exams."}</p>
      <div class="stack" style=${"margin-top:10px;gap:6px"}>
        ${(skills.value.data?.skills || []).map((s: any) => html`
          <button class="task-row" onClick=${() => navigate("/sat/progress")}>
            <div style=${"flex:1;text-align:left"}><div class="task-title">${s.title}</div>
              <div class="xs muted">SAT: ${s.evidence.sat.attempts} attempts · IELTS: ${s.evidence.ielts.completed}/${s.evidence.ielts.total} mapped missions done</div></div>
            ${s.coverage === "both" ? html`<${Badge} variant="success">both<//>` : s.coverage === "sat-only" ? html`<${Badge}>SAT<//>` : s.coverage === "ielts-only" ? html`<${Badge}>IELTS<//>` : html`<span class="xs muted">—</span>`}
          </button>`)}
      </div>
    <//>

    <div class="grid-2">
      <${Card}>
        <div class="card-header"><div><span class="kicker">Checkpoints</span><h3>Gate assessment</h3></div></div>
        <div class="card-body stack">
          ${(gates.value.data?.gates || []).map((g: any) => html`
            <div class="stack" style=${"gap:4px"}>
              <div class="spread"><span class="small"><b>${g.label}</b></span>${statusBadge(String(g.status))}</div>
              <div class="xs muted">Band: ${g.band.band}${g.band.derivedFrom === "default" ? " (default — no baseline entered)" : ""}</div>
              ${g.mock ? html`<div class="xs">Recorded: ${g.mock.total ?? g.mock.overall ?? "partial"}</div>` : null}
            </div>`)}
          <div class="spread">
            <span class="xs muted">Active contingency</span>
            ${gates.value.data?.activeContingency
              ? html`<${Badge} variant="warning">${gates.value.data.activeContingency} active<//>`
              : html`<span class="xs muted">none</span>`}
          </div>
          <${ContingencyPicker} gatesData=${gates.value.data} onDone=${() => { refreshKey("api:/api/dual/gates"); refreshKey("api:/api/dual/overview"); }} />
        </div>
      <//>

      <${Card}>
        <div class="card-header"><div><span class="kicker">Volume ledger</span><h3>Planned vs delivered</h3></div></div>
        <div class="card-body stack">
          ${volume.value.data ? html`
            <div class="grid-2">
              <${StatCard} label="Planned items (19 days)" value=${volume.value.data.planned.items} delta=${minutes(volume.value.data.planned.minutes) + " scheduled"} icon="list" />
              <${StatCard} label="Delivered so far" value=${volume.value.data.delivered.items} delta=${volume.value.data.delivered.sets + " logged sets + in-app attempts"} icon="check" empty=${volume.value.data.delivered.items === 0} />
            </div>
            <p class="xs muted" style=${"margin:0"}>${volume.value.data.note}</p>` : Skeleton({ lines: 3 })}
          <${LogPracticeForm} onLogged=${() => { refreshKey("api:/api/dual/volume"); refreshKey("api:/api/dual/practice-log"); refreshKey("api:/api/dual/verdict"); }} />
          <div class="stack" style=${"gap:4px;max-height:180px;overflow:auto"}>
            ${(logs.value.data?.items || []).slice(0, 8).map((l: any) => html`
              <div class="spread"><span class="xs">${fmtDate(l.logDate)} · ${SOURCES[l.source] || l.source} · ${SUBJECTS[l.subject] || l.subject}</span>
                <span class="xs">${l.items} items${l.correct != null ? ` · ${l.correct} correct` : ""}${l.minutes ? ` · ${l.minutes}m` : ""} <button class="xs muted" style=${"background:none;border:none;cursor:pointer;text-decoration:underline"} onClick=${async () => { await apiDelete(`/api/dual/practice-log/${l.id}`); refreshKey("api:/api/dual/practice-log"); refreshKey("api:/api/dual/volume"); refreshKey("api:/api/dual/verdict"); }}>remove</button></span></div>`)}
          </div>
        </div>
      <//>
    </div>

    <${VerdictPanel} verdict=${verdict} />
  </div>`;
}

function ContingencyPicker({ gatesData, onDone }: { gatesData: any; onDone: () => void }) {
  if (!gatesData?.contingencies) return null;
  const active = gatesData.activeContingency;
  return html`<details style=${"margin-top:4px"}>
    <summary class="small" style=${"cursor:pointer"}>Pre-written contingencies (content swaps only — the frame never moves)</summary>
    <div class="stack" style=${"gap:6px;margin-top:8px"}>
      ${gatesData.contingencies.map((c: any) => html`
        <div class="stack" style=${"gap:2px;padding:8px;border:1px solid var(--line);border-radius:8px"}>
          <div class="spread"><span class="small"><b>${c.code}</b> · ${c.signal}</span>
            <${Button} size="sm" variant=${active === c.code ? "primary" : ""} onClick=${async () => { const r = await apiPost("/api/dual/contingency", { code: c.code }); toast(r.note || "Updated."); onDone(); }}>${active === c.code ? "Deactivate" : "Activate"}<//></div>
          <div class="xs muted">${c.swap}</div>
        </div>`)}
    </div>
  </details>`;
}

function LogPracticeForm({ onLogged }: { onLogged: () => void }) {
  const submit = async (e: any) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body: any = { logDate: f.get("logDate"), source: f.get("source"), subject: f.get("subject"), items: Number(f.get("items")) };
    if (f.get("correct")) body.correct = Number(f.get("correct"));
    if (f.get("minutes")) body.minutes = Number(f.get("minutes"));
    if (f.get("notes")) body.notes = f.get("notes");
    const r = await apiPost("/api/dual/practice-log", body);
    if (r?.ok) { toast(r.note || "Practice set logged."); e.target.reset(); onLogged(); }
  };
  return html`<form class="stack" style=${"gap:6px"} onSubmit=${submit}>
    <span class="xs muted">Log an external practice set (Question Bank, Bluebook, Khan…):</span>
    <div class="grid-3">
      <input type="date" name="logDate" required value=${new Date().toISOString().slice(0, 10)} class="input" aria-label="Practice date" />
      <select name="source" class="input" aria-label="Source">${Object.entries(SOURCES).map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select>
      <select name="subject" class="input" aria-label="Subject">${Object.entries(SUBJECTS).map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select>
    </div>
    <div class="grid-3">
      <input type="number" name="items" min="1" max="500" placeholder="items" class="input" required aria-label="Items" />
      <input type="number" name="correct" min="0" placeholder="correct (optional)" class="input" aria-label="Correct" />
      <input type="number" name="minutes" min="1" placeholder="minutes (optional)" class="input" aria-label="Minutes" />
    </div>
    <div><${Button} size="sm" type="submit">Log set<//></div>
  </form>`;
}

function VerdictPanel({ verdict }: { verdict: any }) {
  const v = verdict.value.data;
  if (!v) return html`<${Card}><span class="kicker">Verdict</span><h3>Day 19 report</h3>${Skeleton({ lines: 4 })}<//>`;
  const e = v.errors;
  return html`<${Card}>
    <div class="card-header"><div><span class="kicker">Verdict</span><h3>Campaign report (all figures from recorded data)</h3></div><${Badge}>Day ${v.generatedFor.todayDay}<//></div>
    <div class="card-body stack">
      <div class="grid-3">
        <${StatCard} label="Mocks recorded" value=${v.satTrajectory.length} delta=${v.satTrajectory.map((m: any) => "D" + m.day + ": " + m.total).join(" · ") || "none yet"} icon="target" />
        <${StatCard} label="Error clear rate" value=${e.clearRate ?? "—"} unit=${e.total ? "% of " + e.total : ""} empty=${e.total === 0} delta=${`${e.cleared} cleared · ${e.open} open`} icon="check" />
        <${StatCard} label="Latest IELTS full mock" value=${v.ieltsPicture.latestFullMock ? v.ieltsPicture.latestFullMock.overall : "—"} empty=${!v.ieltsPicture.latestFullMock} delta=${v.ieltsPicture.suggestedOverall != null ? "rule suggests " + v.ieltsPicture.suggestedOverall : "no components entered"} icon="globe" />
      </div>
      ${v.residualWeakSpots.length ? html`<div>
        <span class="xs muted">Residual weak spots (n ≥ 3 attempts)</span>
        <div class="stack" style=${"gap:4px;margin-top:4px"}>${v.residualWeakSpots.map((w: any) => rowWeak(w))}</div>
      </div>` : null}
      <div class="banner info">${v.cycleDecision}</div>
      <p class="xs muted" style=${"margin:0"}>${v.honestNote}</p>
    </div>
  <//>`;
}

// Settings-integrated baseline editor (rendered inside the Settings page).
export function BaselineEditor() {
  const baseline = dataSignal("/api/dual/baseline");
  const b = baseline.value.data?.baseline;
  if (!b) return Skeleton({ lines: 4 });
  const save = async (e: any) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const num = (k: string) => (f.get(k) === "" || f.get(k) === null ? null : Number(f.get(k)));
    const payload: any = {
      sat: { rw: num("rw"), math: num("math"), total: num("total") },
      ielts: { listening: num("listening"), reading: num("reading"), writing: num("writing"), speaking: num("speaking"), overall: num("overall") },
      source: f.get("source") || undefined,
    };
    const r = await apiPut("/api/dual/baseline", payload);
    if (r?.ok) { toast("Baseline saved."); refreshKey("api:/api/dual/baseline"); refreshKey("api:/api/dual/overview"); }
  };
  const field = (name: string, label: string, value: any, step = "1") => html`
    <label class="stack" style=${"gap:2px"}><span class="xs muted">${label}</span>
      <input class="input" type="number" name=${name} step=${step} min="0" defaultValue=${value ?? ""} placeholder="—" /></label>`;
  return html`<${Card}>
    <div class="card-header"><div><span class="kicker">Baseline</span><h3>Where you started</h3></div>
      <${Badge} variant="accent">${b.recordedAt ? "recorded " + fmtDate(b.recordedAt) : "not entered"}<//></div>
    <div class="card-body stack">
      <p class="xs muted" style=${"margin:0"}>Enter real scores from an official full-length test (for example, a Bluebook practice test). A source note is required. Baselines are preserved by reset.</p>
      <form class="stack" style=${"gap:10px"} onSubmit=${save}>
        <div class="grid-3">
          ${field("rw", "SAT R&W (200–800)", b.sat.rw)}
          ${field("math", "SAT Math (200–800)", b.sat.math)}
          ${field("total", "SAT total (400–1600)", b.sat.total)}
        </div>
        <div class="grid-3">
          ${field("listening", "IELTS Listening", b.ielts.listening, "0.5")}
          ${field("reading", "IELTS Reading", b.ielts.reading, "0.5")}
          ${field("writing", "IELTS Writing", b.ielts.writing, "0.5")}
          ${field("speaking", "IELTS Speaking", b.ielts.speaking, "0.5")}
          ${field("overall", "IELTS overall", b.ielts.overall, "0.5")}
        </div>
        <input class="input" name="source" placeholder="Source (required when any value is set), e.g. 'Bluebook full-length, 2026-12-06'" defaultValue=${b.source || ""} aria-label="Baseline source" />
        <div class="actions"><${Button} type="submit" variant="primary" size="sm">Save baseline<//></div>
      </form>
      ${b.ielts.listening != null && b.ielts.reading != null && b.ielts.writing != null && b.ielts.speaking != null ? html`
        <div class="banner info">Official rounding rule on your four baseline bands suggests overall ${computeSuggestedOverall(b.ielts.listening, b.ielts.reading, b.ielts.writing, b.ielts.speaking)} — keep the band your assessor reported.</div>` : null}
    </div>
  <//>`;
}

function rowWeak(w: any) {
  return html`<div class="spread"><span class="small">${w.title}</span><span class="xs muted">${w.accuracy}% of ${w.attempts} · ${w.domain}</span></div>`;
}
