// Overview — answers "what do I do now" in under five seconds.
import { html } from "htm/preact";
import { boot } from "../state/store.ts";
import { navigate } from "../router.ts";
import { Card, StatCard, Button, Badge, Progress, Icon, EmptyState, Skeleton } from "../ui/index.ts";
import { dataSignal, minutes, dayPhase, fmtDate } from "../lib/hooks.ts";

export function OverviewPage() {
  const trend = dataSignal("/api/analytics/trend");
  const b = boot.value;
  if (!b) return Skeleton({ lines: 5 });
  const na = b.nextAction;
  const today = b.today || { day_num: 1, tasks: [] };
  const nextTask = (today.tasks || []).find((t: any) => !t.completed);
  const c = b.counters;
  const done = Number(c?.today?.completed || 0), total = Number(c?.today?.total || 0);
  const series = trend.value.data?.series || [];
  const last7 = series.slice(-7);
  const streakDays = (window as any).__streak ?? null;

  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head">
      <div>
        <span class="kicker">Today · Day ${today.day_num} · ${dayPhase(today.day_num)}</span>
        <h1 style=${"font-size:24px"}>${today.focus || "Your study day"}</h1>
      </div>
      <div class="actions">
        <${Button} variant="primary" icon="play" onClick=${() => na?.route ? navigate(na.route) : (nextTask ? openTask(nextTask) : navigate("/plan"))}>${na?.title ? `Next: ${na.title}` : (nextTask ? "Continue: next task" : "Open the plan")}<//>
        <${Button} icon="clock" onClick=${() => navigate("/practice/exam")}>Exam center<//>
      </div>
    </div>
    ${na ? html`<${Card}><div class="spread"><div><span class="kicker">Next action</span><h3>${na.title}</h3><p class="small muted" style=${"margin:6px 0 0"}>${na.why || ''}</p></div>${Badge({ variant: na.blocked ? 'warning' : 'accent', children: na.kind || 'next' })}</div><div class="row" style=${"gap:10px;margin-top:10px;flex-wrap:wrap"}>${na.durationMin ? Badge({children: `${na.durationMin} min`}) : null}${na.quota?.items ? Badge({children: `${na.quota.items} items`}) : null}${na.successCriteria?.[0] ? html`<span class="xs muted">Done when: ${na.successCriteria[0]}</span>` : null}</div></${Card}>` : null}

    <div class="grid-2">
      <${Card} pad=${false}>
        <div class="card-header"><div><span class="kicker">Today</span><h3>Day ${today.day_num} of 19</h3></div>
          <${Badge} variant="accent">${dayPhase(today.day_num)}</${Badge}></div>
        <div class="card-body stack">
          <div class="spread"><span class="muted small">${done}/${total} tasks complete</span><span class="muted small">${minutes(today.tasks?.reduce?.((n: number, t: any) => n + t.estimate_min, 0) || 0)} planned</span></div>
          <${Progress} value=${done} max=${Math.max(1, total)} variant=${done >= total ? "success" : ""} />
          ${nextTask ? html`<button class="task-row" style=${"cursor:pointer;width:100%"} onClick=${() => openTask(nextTask)}>
            <input type="checkbox" class="task-check" aria-label="Complete task" onClick=${(e: any) => { e.preventDefault(); }} />
            <div style=${"flex:1;text-align:left"}><div class="task-title">${nextTask.title}</div>
              <div class="xs muted">${nextTask.kind} · ${minutes(nextTask.estimate_min)} ${nextTask.topic_id ? "· lesson" : ""}</div></div>
            ${Icon({ name: "chevronRight", size: 16 })}
          </button>` : html`<${EmptyState} icon="check" title="Day complete" body="All of today's tasks are done. Rest is part of the plan." />`}
          ${b.resume?.openSessions?.length ? html`<button class="banner info" onClick=${() => navigate("/practice/session/" + b.resume.openSessions[0].id)} style=${"cursor:pointer"}>${Icon({ name: "play", size: 16 })} Resume ${b.resume.openSessions[0].mode} session from earlier</button>` : null}
        </div>
      <//>

      <div class="grid-2">
        <${StatCard} label=${"Accuracy (n=" + c.attempts.total + ")"} value=${c.attempts.accuracy === null ? "—" : c.attempts.accuracy} unit="%" icon="target" empty=${c.attempts.total === 0} delta=${c.attempts.correct + " correct of " + c.attempts.total} />
        <${StatCard} label="Tasks completed" value=${c.tasks.completed} unit=${"/ " + c.tasks.total} icon="check" />
        <${StatCard} label="Due now" value=${(c.dueTopicsCount || 0) + (c.vocabDue || 0)} unit="items" icon="refresh" delta=${(c.dueTopicsCount || 0) + " topics · " + (c.vocabDue || 0) + " words"} />
        <${StatCard} label="Mastered topics" value=${(c.mastery?.mastered || 0)} unit="/ 26" icon="layers" />
      </div>
    </div>

    <div class="grid-3">
      <${Card}>
        <span class="kicker">Due strip</span>
        <h3>Revision needs you</h3>
        <div class="stack" style=${"margin-top:8px"}>
          <button class="task-row" onClick=${() => navigate("/revision")}><div style=${"flex:1;text-align:left"}><div class="task-title">${c.dueTopicsCount || 0} topics due</div><div class="xs muted">Spaced revision queue</div></div>${Icon({ name: "chevronRight", size: 16 })}</button>
          <button class="task-row" onClick=${() => navigate("/revision/vocabulary?due=true")}><div style=${"flex:1;text-align:left"}><div class="task-title">${c.vocabDue || 0} vocabulary words due</div><div class="xs muted">Flashcard retrieval</div></div>${Icon({ name: "chevronRight", size: 16 })}</button>
        </div>
      <//>
      <${Card}>
        <span class="kicker">Checkpoint radar</span><h3>Official mocks</h3>
        <div class="stack" style=${"margin-top:8px"}>
          ${(c.mocks || []).map((m: any) => html`<div class="spread"><span class="small">Day ${m.planned_day} (${fmtDate(m.test_date)})</span>
            ${m.total_score ? html`<${Badge} variant="success">${m.total_score} · ${m.rw_score}R + ${m.math_score}M</${Badge}>` : html`<${Badge}>not taken</${Badge}>`}</div>`)}
          <${Button} size="sm" onClick=${() => navigate("/analytics/mocks")}>Record mock scores<//>
        </div>
      <//>
      <${Card}>
        <span class="kicker">Consistency</span><h3>Last 7 active days</h3>
        ${trend.value.loading ? Skeleton({ lines: 2 }) : last7.length === 0
          ? html`<${EmptyState} icon="chart" title="No attempts yet" body="Activity appears after your first practice session." />`
          : html`<div class="stack" style=${"gap:6px"}>${last7.map((d: any) => html`<div class="spread"><span class="xs muted">${d.date.slice(5)}</span><${Progress} value=${d.attempts} max=${Math.max(1, ...last7.map((x: any) => x.attempts))} /></div>`)}</div>`}
      <//>
    </div>

    <${Card}>
      <div class="spread"><div><span class="kicker">Campaign</span><h3>Targets</h3></div><${Badge} variant="accent">SAT 200–800 per section</${Badge}></div>
      <div class="grid-3" style=${"margin-top:8px"}>
        <${StatCard} label="Total target" value=${b.settings.target_total} />
        <${StatCard} label="R&W target" value=${b.settings.target_rw} />
        <${StatCard} label="Math target" value=${b.settings.target_math} />
      </div>
    <//>
  </div>`;
}

function openTask(task: any) {
  const day = boot.value?.today?.day_num || 1;
  navigate("/plan/day/" + day + "?task=" + encodeURIComponent(task.id));
}
