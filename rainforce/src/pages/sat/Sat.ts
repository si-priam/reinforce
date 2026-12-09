// SAT workspace: overview, subject indexes (topic grids), topic lesson with
// on-page completion, Desmos mini-course, SAT progress.
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { navigate } from "../../router.ts";
import { Card, Button, Badge, Progress, Icon, Tabs, StatCard, Skeleton, EmptyState, STATUS_VARIANT } from "../../ui/index.ts";
import { dataSignal, minutes, fmtDate } from "../../lib/hooks.ts";
import { apiPost } from "../../api/client.ts";
import { toast } from "../../ui/index.ts";
import { markSaving, markSaved, markFailed } from "../../state/store.ts";

export function SatOverviewPage() {
  const s = dataSignal("/api/sat/overview");
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div><span class="kicker">SAT Workspace</span><h1 style=${"font-size:24px"}>Digital SAT · your position</h1></div>
      <div class="actions"><${Button} icon="square" onClick=${() => navigate("/sat/math")}>Math topics<//><${Button} icon="book" onClick=${() => navigate("/sat/reading-writing")}>Reading & Writing<//></div>
    </div>
    <div class="grid-3">
      <${StatCard} label="Topics" value=${d.topicCount} icon="layers" delta="26 across 4 domains each side" />
      <${StatCard} label="Mastered" value=${Object.values(d.domains).filter((x: any) => x.mastered).reduce((a: number, x: any) => a + x.mastered, 0)} icon="check" />
      <${StatCard} label="Desmos lessons" value=${d.desmosCount} icon="chart" />
    </div>
    <${Card}>
      <div class="spread"><div><span class="kicker">Mastery heat</span><h3>By domain</h3></div><${Badge} variant="accent">SAT sections 200–800</${Badge}></div>
      <div class="stack" style=${"margin-top:10px;gap:10px"}>
        ${Object.entries(d.domains).map(([name, x]: any) => html`<div>
          <div class="spread"><span class="small">${name}</span><span class="xs muted">${x.started}/${x.total} started · ${x.mastered} mastered · ${x.attempts} attempts${x.accuracy !== null ? " · " + x.accuracy + "%" : ""}</span></div>
          <${Progress} value=${x.started} max=${x.total} />
        </div>`)}
      </div>
    <//>
    ${d.resume.length ? html`<${Card}><span class="kicker">Lesson continuity</span><h3>Resume where you stopped</h3>
      <div class="stack" style=${"margin-top:8px"}>
        ${d.resume.map((r: any) => html`<button class="task-row" onClick=${() => navigate("/sat/topic/" + r.id + "/" + r.lessonsRead)}>
          <div style=${"flex:1;text-align:left"}><div class="task-title">${r.title}</div><div class="xs muted">Last read: ${r.lessonsRead} page</div></div>${Icon({ name: "chevronRight", size: 16 })}</button>`)}
      </div><//>` : null}
    <div class="grid-2">
      <${Card}><span class="kicker">Checkpoints</span><h3>Official Bluebook tests</h3>
        <div class="stack" style=${"margin-top:8px"}>${d.mocks.map((m: any) => html`<div class="spread"><span class="small">Day ${m.planned_day} · ${fmtDate(m.test_date)}</span>${m.total_score ? Badge({ variant: "success", children: "" + m.total_score + " (" + m.rw_score + " + " + m.math_score + ")" }) : Badge({ children: "not taken" })}</div>`)}</div>
      <//>
      <${Card}><span class="kicker">Mini-course</span><h3>Desmos calculator</h3>
        <p class="small muted">Nine short lessons on the tool you will actually use on test day.</p>
        <${Button} onClick=${() => navigate("/sat/desmos")}>Open the mini-course<//>
      <//>
    </div>
  </div>`;
}

export function SatIndexPage({ subject }: { subject: "math" | "rw" }) {
  const s = dataSignal("/api/sat/topics?subject=" + subject);
  if (s.value.loading) return Skeleton({ lines: 6 });
  const topics = s.value.data?.topics || [];
  const label = subject === "math" ? "Math" : "Reading & Writing";
  const domains = [...new Set(topics.map((t: any) => t.domain))];
  return html`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>${label}</span></nav>
    <div class="page-head"><div><span class="kicker">SAT curriculum</span><h1 style=${"font-size:24px"}>${label} topics</h1></div></div>
    ${domains.map((domain: any) => html`<section key=${domain}>
      <div class="section-head"><h2>${domain}</h2><span class="xs muted">${topics.filter((t: any) => t.domain === domain).length} topics</span></div>
      <div class="grid-3">
        ${topics.filter((t: any) => t.domain === domain).map((t: any) => html`
          <button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:8px"}
            onClick=${() => navigate("/sat/topic/" + t.id + "/foundation")}>
            <div class="spread"><b>${t.title}</b>${Badge({ variant: STATUS_VARIANT[t.mastery?.status] || "", children: t.mastery?.status || "not-started" })}</div>
            <p class="xs muted" style=${"margin:0;flex:1"}>${t.summary}</p>
            <div class="row xs muted" style=${"gap:10px"}><span>${t.question_count} questions</span>${t.mastery?.attempts ? html`<span>${t.mastery.correct}/${t.mastery.attempts} correct</span>` : null}</div>
            ${t.prerequisites?.length ? html`<div class="row">${t.prerequisites.slice(0, 2).map((p: string) => Badge({ children: "needs " + p.split("-")[0] }))}${t.prerequisites.length > 2 ? Badge({ children: "+" + (t.prerequisites.length - 2) }) : null}</div>` : null}
          </button>`)}
      </div>
    </section>`)}
    ${topics.length === 0 ? EmptyState({ title: "No topics" }) : null}
  </div>`;
}

const lessonPage = signal<string>("foundation");
export function TopicLessonPage({ topicId, page }: { topicId: string; page: string }) {
  lessonPage.value = page || "foundation";
  const s = dataSignal("/api/sat/topic/" + topicId);
  if (s.value.loading) return Skeleton({ lines: 8 });
  const d = s.value.data;
  if (!d?.topic) return EmptyState({ title: "Topic not found", action: Button({ children: "Back to SAT", onClick: () => navigate("/sat") }) });
  const t = d.topic;
  const current = d.lessons.find((l: any) => l.page === lessonPage.value) || d.lessons[0];
  const complete = async () => {
    markSaving();
    try {
      await apiPost("/api/lessons/" + t.id + "-" + lessonPage.value + "/read", {});
      const task = findTaskFor(t.id);
      if (task) await apiPost("/api/tasks/" + task.id, { completed: true });
      else await completeByTopic(t.id);
      markSaved(); toast("Lesson marked complete");
      s.value.refetch();
    } catch { markFailed(); }
  };
  return html`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href=${t.subject === "Math" ? "/sat/math" : "/sat/reading-writing"}>${t.subject}</a><span class="sep">/</span><span>${t.title}</span></nav>
    <div class="page-head">
      <div><span class="kicker">${t.domain} · ${t.subject}</span><h1 style=${"font-size:24px"}>${t.title}</h1></div>
      <${Tabs} tabs=${[{ id: "foundation", label: "Foundation + Intermediate" }, { id: "advanced", label: "Advanced + Complete Revision" }]} active=${lessonPage.value} onSelect=${(p: string) => navigate("/sat/topic/" + t.id + "/" + p)} />
    </div>
    <div style=${"display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:24px"}>
      <article class="lesson-body stack">
        ${(current?.content?.sections || []).map((sec: any, i: number) => html`<section key=${i}>
          <h3>${sec.heading}</h3>
          ${(sec.paragraphs || []).map((p: string, j: number) => html`<p key=${j}>${p}</p>`)}
          ${sec.list ? html`<ul>${sec.list.map((li: any, k: number) => html`<li key=${k}><b>${li.lead}</b> — ${li.detail}</li>`)}</ul>` : null}
        </section>`)}
        ${current?.content?.example ? html`<section>
          <h3>Worked example</h3>
          <pre>${current.content.example.prompt || ""}\n${current.content.example.steps?.map((s: any) => s.step + ": " + s.detail).join("\n") || current.content.example.reasoning || ""}</pre>
          ${current.content.example.answer ? html`<p><b>Answer:</b> <span class="mono">${current.content.example.answer}</span></p>` : null}
        </section>` : null}
        <hr class="divider" />
        <${Button} variant="primary" icon="check" size="lg" onClick=${complete}>Mark lesson complete →<//>
        <p class="xs muted">Performs exactly the calendar checkbox: task completion, mastery status, and revision enrollment.</p>
      </article>
      <aside class="lesson-side stack">
        <${Card}><span class="kicker">Status</span>
          <div class="row" style=${"margin-top:6px"}>${Badge({ variant: STATUS_VARIANT[d.mastery?.status] || "", children: d.mastery?.status || "not-started" })}${d.mastery?.attempt_count ? Badge({ children: d.mastery.correct + "/" + d.mastery.attempt_count }) : null}</div>
          <${Button} size="sm" icon="brain" style=${"margin-top:10px"} onClick=${() => navigate("/practice?topic=" + t.id)}>Practice this topic<//>
        <//>
        ${d.related?.length ? html`<${Card}><span class="kicker">Prerequisites</span>
          <div class="stack" style=${"margin-top:8px;gap:6px"}>${d.related.map((r: any) => html`<a class="small" href=${"/sat/topic/" + r.id + "/foundation"} onClick=${(e: any) => { e.preventDefault(); navigate("/sat/topic/" + r.id + "/foundation"); }}>${r.title}</a>`)}</div><//>` : null}
        <${Card}><span class="kicker">Skills</span><div class="stack xs muted" style=${"margin-top:6px;gap:4px"}>${(t.skills || []).map((sk: string) => html`<div>· ${sk}</div>`)}</div><//>
      </aside>
    </div>
  </div>`;
}

async function completeByTopic(topicId: string) {
  // The day task for this topic (if any) is the completion record; find via plan.
  const plan = await fetch("/api/plan").then((r) => r.json());
  for (const day of plan.days || []) {
    const detail = await fetch("/api/plan/day/" + day.day_num).then((r) => r.json());
    const task = (detail.tasks || []).find((t: any) => t.topic_id === topicId && t.kind === "lesson" && !t.completed);
    if (task) { await apiPost("/api/tasks/" + task.id, { completed: true }); return; }
  }
}

async function findTaskFor(topicId: string) { return null; }

export function DesmosIndexPage() {
  const s = dataSignal("/api/sat/desmos");
  if (s.value.loading) return Skeleton({ lines: 5 });
  const lessons = s.value.data?.lessons || [];
  return html`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><span>Desmos mini-course</span></nav>
    <div class="page-head"><div><span class="kicker">Tools</span><h1 style=${"font-size:24px"}>Desmos mini-course</h1></div></div>
    <div class="grid-3">
      ${lessons.map((l: any) => html`<button class="card card-pad" style=${"cursor:pointer;text-align:left;font:inherit;color:inherit"} onClick=${() => navigate("/sat/desmos/" + l.id)}>
        <b>${l.title}</b><p class="xs muted" style=${"margin:6px 0 0"}>${l.body.slice(0, 120)}…</p>
      </button>`)}
    </div>
  </div>`;
}

export function DesmosLessonPage({ id }: { id: string }) {
  const s = dataSignal("/api/sat/desmos/" + id);
  if (s.value.loading) return Skeleton({ lines: 4 });
  const l = s.value.data?.lesson;
  if (!l) return EmptyState({ title: "Lesson not found", action: Button({ children: "Back to mini-course", onClick: () => navigate("/sat/desmos") }) });
  return html`<div class="stack">
    <nav class="crumbs"><a href="/sat">SAT</a><span class="sep">/</span><a href="/sat/desmos">Desmos mini-course</a><span class="sep">/</span><span>${l.title}</span></nav>
    <${Card}><span class="kicker">Lesson ${l.sort_order}</span><h2>${l.title}</h2><p>${l.body}</p>
      <${Card} pad=${true} style=${"background:var(--surface-2)"}><b class="small">Practice prompt</b><p class="small" style=${"margin:6px 0 0"}>${l.practice}</p><//>
    <//>
  </div>`;
}

export function SatProgressPage() {
  const s = dataSignal("/api/sat/progress");
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">SAT only</span><h1 style=${"font-size:24px"}>SAT progress</h1></div></div>
    <div class="grid-4">
      ${Object.entries(d.counts).map(([status, n]: any) => StatCard({ label: status, value: n, icon: "layers" }))}
    </div>
    <${Card}><span class="kicker">Accuracy</span><h3>By domain and difficulty</h3>
      <div class="table-wrap" style=${"margin-top:8px"}><table class="data"><thead><tr><th>Domain</th><th>Difficulty</th><th>Attempts</th><th>Accuracy</th></tr></thead>
        <tbody>${d.domainDifficulty.map((r: any) => html`<tr><td>${r.domain}</td><td>${r.difficulty}</td><td class="num">${r.attempts}</td><td>${r.accuracy === null ? "—" : "" + r.accuracy + "% (" + r.attempts + ")"}</td></tr>`)}</tbody></table></div>
    <//>
    <${Card}><span class="kicker">Needs work</span><h3>Topics below 70% (3+ attempts)</h3>
      ${d.needingWork.length === 0 ? EmptyState({ icon: "check", title: "Nothing flagged yet", body: "Topics appear here once they have three or more attempts below 70%." }) : html`<div class="stack" style=${"margin-top:8px;gap:6px"}>${d.needingWork.map((t: any) => html`<button class="task-row" onClick=${() => navigate("/sat/topic/" + t.id + "/foundation")}><div style=${"flex:1;text-align:left"}><div class="task-title">${t.title}</div><div class="xs muted">${t.correct}/${t.attempts} correct</div></div>${Icon({ name: "chevronRight", size: 16 })}</button>`)}</div>`}
    <//>
  </div>`;
}
