// @ts-nocheck -- this file is intentionally shipped verbatim as browser JavaScript.
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const dateLabel = (s) => s ? new Date(`${s}T00:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}) : "Not set";
const dateLong = (s) => s ? new Date(`${s}T00:00:00`).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}) : "";
const minutes = (n) => n ? `${n} min` : "";
const domainSlug = (s) => String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
const icons = {home:"⌂",plan:"▦",math:"∑",reading:"Aa",vocab:"▤",practice:"✓",mocks:"◷",revision:"↻",analytics:"▥",resources:"↗",settings:"⚙",ielts:"IELTS"};

const state = {
  data:null, route:location.pathname+location.search, selectedDay:2, saveStatus:"saved", revealVocab:new Set(), ieltsAssessments:[], assessmentEditingId:null,
  topicData:null, questionList:[], practiceIndex:0, practiceMode:"learning", selectedAnswer:null,
  hints:0, showSolution:false, feedback:null, questionFilters:{subject:"",domain:"",difficulty:""},
  activeExam:null, examResult:null, mockForm:1, toastTimer:null
};
const root=$("#app");

async function api(path, options={}) {
  const response=await fetch(path,{headers:{"content-type":"application/json",...(options.headers||{})},...options});
  const type=response.headers.get("content-type")||"";
  const payload=type.includes("json")?await response.json():await response.text();
  if(!response.ok) throw new Error(payload?.error || payload || `Request failed (${response.status})`);
  return payload;
}
function toast(message, type="info") {
  const box=$("#toast-root");
  box.innerHTML=`<div class="toast toast-${type}">${esc(message)}</div>`;
  clearTimeout(state.toastTimer); state.toastTimer=setTimeout(()=>box.innerHTML="",3600);
}
function setSave(status) {
  state.saveStatus=status;
  const node=$("#save-state");
  if(node){node.className=`save-state ${status}`;node.innerHTML=`<span class="save-dot"></span>${status==="saving"?"Saving…":status==="failed"?"Save failed":"Saved locally"}`;}
}
async function refresh(day=null) {
  try { const suffix=day===null?"":`?day=${day}`; state.data=await api(`/api/bootstrap${suffix}`); state.ieltsAssessments=(await api("/api/ielts/assessments")).assessments||[]; state.selectedDay=Number(state.data.state.selected_day||day||2); applyPreferences(); }
  catch(e){toast(`Could not load local data: ${e.message}`,"error");setSave("failed");}
}
function applyPreferences() {
  const p=state.data?.settings;
  if(!p)return;
  document.documentElement.dataset.theme=p.theme||"system";
  document.documentElement.dataset.text=p.text_size||"comfortable";
  document.documentElement.dataset.density=p.density||"standard";
}
async function saveRoute() {
  setSave("saving");
  try {await api("/api/state/route",{method:"POST",body:JSON.stringify({route:state.route,selectedDay:state.selectedDay})});setSave("saved");}
  catch(e){setSave("failed");toast(`Your position was not saved: ${e.message}`,"error");}
}
function go(path,replace=false) {
  if(!path)return;
  state.route=path;
  if(replace)history.replaceState({},"",path); else history.pushState({},"",path);
  state.topicData=null; state.feedback=null; state.selectedAnswer=null; state.hints=0; state.showSolution=false;
  if(state.activeExam && !path.startsWith("/practice")) state.activeExam=null;
  render(); saveRoute();
  window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}
window.addEventListener("popstate",()=>{state.route=location.pathname+location.search;state.topicData=null;render();saveRoute();});

function link(path,label,extra="") { return `<a data-link href="${esc(path)}" ${extra}>${label}</a>`; }
function externalLink(url,label) { return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}<span class="external-arrow">↗</span></a>`; }
function badge(text,kind="neutral") { return `<span class="badge badge-${kind}">${esc(text)}</span>`; }
function progressBar(value,max=100,small=false) {const pct=max?Math.max(0,Math.min(100,value/max*100)):0;return `<div class="progress-track ${small?"small":""}"><span style="width:${pct}%"></span></div>`;}
function statCard(label,value,sub,icon="·") {return `<div class="stat-card"><div class="stat-icon">${icon}</div><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-sub">${sub||""}</div></div>`;}
function percent(n,d) {return d?Math.round(n/d*100):0;}
function topicPath(topic,page="foundation") {return `/${topic.subject==="Math"?"math":"reading"}/${domainSlug(topic.domain)}/${topic.id}/${page}`;}
function topicById(id) {return state.data?.topics?.find(t=>t.id===id);}
function allTasks() {return (state.data?.days||[]).flatMap(d=>d.tasks);}
function getTask(id) {return allTasks().find(t=>t.id===id);}
function getDay(day) {return state.data?.days?.find(d=>Number(d.day_num)===Number(day));}
function nextTask(day=state.selectedDay) {const d=getDay(day);return d?.tasks?.find(t=>!t.completed)||null;}
function sidebar() {
  const sections=[
    ["WORKSPACE",[["/","Home","home"],["/plan","19-Day Plan","plan"]]],
    ["LEARN",[["/math","Mathematics","math"],["/reading","Reading & Writing","reading"],["/ielts","IELTS Academic","ielts"],["/vocabulary","Vocabulary","vocab"],["/desmos","Desmos Mini-course","practice"]]],
    ["PRACTICE",[["/practice","Practice Engine","practice"],["/mocks","Mock Tests","mocks"],["/revision","Revision Center","revision"]]],
    ["INSIGHTS",[["/analytics","Analytics","analytics"],["/resources","Resources","resources"]]],
  ];
  return `<aside class="sidebar"><a class="brand" data-link href="/"><span class="brand-mark">R</span><span><b>RAINFORCE</b><small>SAT + IELTS LEARNING</small></span></a><div class="sidebar-campaign"><span class="eyebrow">PRIVATE STUDY SYSTEM</span><div class="campaign-line"><strong>19-day sprint</strong>${badge(`${state.data?.stats?.tasks?.completed||0}/${state.data?.stats?.tasks?.total||0}`)}</div>${progressBar(state.data?.stats?.tasks?.completed||0,state.data?.stats?.tasks?.total||1,true)}</div>${sections.map(([title,items])=>`<div class="nav-group"><div class="nav-label">${title}</div>${items.map(([path,label,ic])=>`<a class="nav-link ${activePath(path)?"active":""}" data-link href="${path}"><span class="nav-icon">${icons[ic]}</span><span>${label}</span></a>`).join("")}</div>`).join("")}<div class="sidebar-bottom"><a class="nav-link ${activePath("/settings")?"active":""}" data-link href="/settings"><span class="nav-icon">${icons.settings}</span><span>Settings & Data</span></a><div class="local-chip"><span class="local-dot"></span><span>Local-only storage</span></div></div></aside>`;
}
function activePath(path) {
  const current=location.pathname;
  if(path==="/")return current==="/";
  return current===path || current.startsWith(path+"/") || (path==="/math"&&current.startsWith("/math/")) || (path==="/reading"&&current.startsWith("/reading/"));
}
function topbar(title,subtitle="") {
  return `<header class="topbar"><div class="topbar-title"><div class="eyebrow">SAT + IELTS ACADEMIC · DECEMBER 2026</div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:""}</div><div class="topbar-right"><div id="save-state" class="save-state ${state.saveStatus}"><span class="save-dot"></span>${state.saveStatus==="failed"?"Save failed":state.saveStatus==="saving"?"Saving…":"Saved locally"}</div><button class="icon-button" data-action="theme-toggle" title="Toggle theme" aria-label="Toggle theme">◐</button><button class="avatar" data-link href="/settings" aria-label="Open settings">S</button></div></header>`;
}
function layout(title,subtitle,content) {return `${sidebar()}<main class="main-shell">${topbar(title,subtitle)}<section class="page-content">${content}</section><footer class="app-footer"><span>Private by design · Stored in local SQLite</span><span>${link("/resources","Official references")} · ${link("/settings","Backup & settings")}</span></footer></main>`;}
function pageHeading(kicker,title,description,actions="") {return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h2>${title}</h2><p>${description}</p></div>${actions?`<div class="heading-actions">${actions}</div>`:""}</div>`;}
function emptyState(title,body,action="") {return `<div class="empty-state"><div class="empty-orbit">○</div><h3>${title}</h3><p>${body}</p>${action}</div>`;}

function renderHome() {
  const d=getDay(state.selectedDay)||getDay(state.data.todayDay)||getDay(2);
  const tasks=d?.tasks||[];
  const next=tasks.find(t=>!t.completed)||null;
  const done=tasks.filter(t=>t.completed).length;
  const s=state.data.stats; const progress=percent(done,tasks.length);
  const remaining=tasks.filter(t=>!t.completed).length;
  const deadline=state.data.settings.deadline;
  return layout("Command Center","Your fixed daily missions first. Past days remain historical; no automatic catch-up or mission reshuffling.",`
    <div class="hero-grid">
      <section class="hero-panel"><div class="hero-topline"><span class="eyebrow">DAY ${String(d.day_num).padStart(2,"0")} / 19 · ${esc(d.phase.toUpperCase())}</span>${badge(d.mock_number?`CHECKPOINT ${d.mock_number}`:dateLabel(d.date),d.mock_number?"accent":"neutral")}</div>
        <h2>${d.mock_number?`Practice test ${d.mock_number}: record the result.`:esc(d.focus)}</h2>
        <p>${dateLong(d.date)} · ${remaining} mission${remaining===1?"":"s"} remaining · No fixed start times.</p>
        <div class="hero-actions">${next?`<a class="button button-primary" data-link href="/task/${next.id}">Continue next mission <span>→</span></a>`:link("/plan","Review the day",'class="button button-primary"')}<a class="button button-quiet" data-link href="/plan">Open 19-day plan</a></div>
        <div class="hero-progress"><div><span>Today's mission progress</span><strong>${done}/${tasks.length}</strong></div>${progressBar(done,tasks.length)}</div>
      </section>
      <section class="target-panel"><div class="target-panel-top"><span class="eyebrow">PERSONAL TARGET</span><span class="target-ring">1590</span></div><div class="target-score"><strong>${state.data.settings.target_total}</strong><span>/ 1600</span></div><p>Target score · not a prediction</p><div class="target-split"><div><span>Reading & Writing</span><b>${state.data.settings.target_rw}</b></div><div><span>Math</span><b>${state.data.settings.target_math}</b></div></div><div class="target-note">Stretch ${state.data.settings.stretch_total} · acceptable ${state.data.settings.acceptable_total}</div></section>
    </div>

    <div class="section-row"><div><div class="eyebrow">TODAY'S WORK</div><h2>Mission queue</h2></div><div class="day-selector"><button class="small-icon-button" data-action="day-prev" aria-label="Previous day">‹</button><span>Day ${d.day_num}</span><button class="small-icon-button" data-action="day-next" aria-label="Next day">›</button></div></div>
    <div class="mission-layout"><div class="mission-list">${tasks.map((t,i)=>taskRow(t,i)).join("")||emptyState("No missions found","Reload the application to reseed the local plan.")}</div>
      <div class="side-stack"><div class="mini-card"><div class="mini-card-head"><span class="eyebrow">CAMPAIGN PROGRESS</span><b>${percent(s.tasks.completed,s.tasks.total)}%</b></div>${progressBar(s.tasks.completed,s.tasks.total)}<div class="mini-metrics"><span>${s.tasks.completed} complete</span><span>${s.tasks.total-s.tasks.completed} remaining</span></div><div class="muted tiny">Deadline · ${dateLabel(deadline)}<br/>Preparation window · Dec 7–25</div></div>
      <div class="mini-card"><div class="eyebrow">PRACTICE EVIDENCE</div><div class="big-stat">${s.attempts.total?`${s.attempts.accuracy}%`:"—"}</div><p>${s.attempts.total?`${s.attempts.correct} correct from ${s.attempts.total} attempts` : "No practice attempts recorded yet."}</p><div class="divider-line"></div><div class="mini-metrics"><span>Learned ${s.mastery.learned||0}</span><span>Practised ${s.mastery.practised||0}</span><span>Mastered ${s.mastery.mastered||0}</span></div></div>
      <div class="mini-card mini-card-accent"><div class="eyebrow">CONTINUE LEARNING</div><h3>Build the skill, then test it.</h3><p>Start in Learning Mode. Use timed module practice only when the underlying method is reliable.</p><a class="text-link" data-link href="/practice">Open practice engine →</a></div></div>
    </div>
    <div class="bottom-grid"><div class="panel"><div class="panel-header"><div><div class="eyebrow">SUBJECT MIX</div><h3>Both sections, every day</h3></div></div><div class="subject-progress"><div class="subject-line"><span class="subject-icon math-mark">∑</span><div><b>Mathematics</b><small>4 official domains</small></div><strong>${s.mastery.learned||0} topics learned</strong></div>${progressBar(state.data.topics.filter(t=>t.subject==="Math"&&t.mastery.status==="mastered").length,state.data.topics.filter(t=>t.subject==="Math").length)}<div class="subject-line"><span class="subject-icon rw-mark">Aa</span><div><b>Reading & Writing</b><small>4 official domains</small></div><strong>${s.mastery.practised||0} topics practised</strong></div>${progressBar(state.data.topics.filter(t=>t.subject==="Reading & Writing"&&t.mastery.status==="mastered").length,state.data.topics.filter(t=>t.subject==="Reading & Writing").length)}</div></div><div class="panel"><div class="panel-header"><div><div class="eyebrow">REVISION SIGNAL</div><h3>What needs another look?</h3></div>${link("/revision","View queue",'class="text-link"')}</div>${s.dueTopics.length? s.dueTopics.slice(0,3).map(x=>`<div class="compact-row">${link(topicPath(topicById(x.topic_id)||{subject:x.subject,domain:x.domain,id:x.topic_id}),esc(x.title))}${badge("Due","warning")}</div>`).join(""):`<p class="muted">No topic review is due yet. Practice will create spaced revision entries.</p>`}<div class="compact-row">${link("/vocabulary","Vocabulary review")}${badge(`${state.data.vocabulary.due.length} due`,state.data.vocabulary.due.length?"warning":"neutral")}</div></div></div>
  `);
}
function taskRow(t,index) {
  const complete=t.completed;
  const kind=t.kind==="orientation"?"ORIENTATION":t.kind==="lesson"?"LESSON":t.kind==="practice"?"PRACTICE":t.kind==="mock"?"CHECKPOINT":t.kind==="vocabulary"?"VOCABULARY":t.kind==="desmos"?"DESMOS":t.kind==="taper"?"TAPER":"REVIEW";
  return `<article class="mission-row ${complete?"is-complete":""}"><div class="mission-step">${complete?"✓":String(index+1).padStart(2,"0")}</div><div class="mission-main"><div class="mission-meta"><span>${kind}</span>${t.optional?badge("Optional","neutral"):""}</div><h3>${link(`/task/${t.id}`,esc(t.title))}</h3><p>${esc(t.description)}</p><div class="mission-foot"><span>◷ ${minutes(t.estimate_min)}</span><span>${complete?`Completed ${t.completed_at?new Date(t.completed_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):""}`:"Self-marked completion"}</span></div></div><button class="task-toggle ${complete?"checked":""}" data-action="toggle-task" data-id="${esc(t.id)}" aria-label="${complete?"Mark incomplete":"Mark complete"}">${complete?"✓":""}</button></article>`;
}
function renderPlan() {
  return layout("19-Day Plan","An ordered mission sequence, not a clock-based timetable.",`
    ${pageHeading("CAMPAIGN MAP","Nineteen days. Three phases. Two checkpoints.","Every day includes Math, Reading & Writing, vocabulary, and revision. You choose the start time and work through missions in order.",`<a class="button button-secondary" data-link href="/settings">Edit deadline</a>`)}
    <div class="plan-summary"><div><span class="eyebrow">PREPARATION WINDOW</span><strong>Dec 7–25, 2026</strong><small>Reported test date: Dec 26, 2026 · editable</small></div><div><span class="eyebrow">DAILY TARGET</span><strong>${state.data.settings.daily_target_hours} focused hours</strong><small>No fixed appointment slots</small></div><div><span class="eyebrow">CHECKPOINTS</span><strong>Day 8 · Day 15</strong><small>Official Bluebook adaptive tests</small></div></div>
    <div class="phase-legend"><span><i class="phase-dot phase-foundation"></i> Foundation · 1–7</span><span><i class="phase-dot phase-checkpoint"></i> Checkpoint · 8, 15</span><span><i class="phase-dot phase-correction"></i> Correction · 9–14</span><span><i class="phase-dot phase-consolidation"></i> Consolidation · 16–18</span><span><i class="phase-dot phase-taper"></i> Taper · 19</span></div>
    <div class="day-list">${state.data.days.map(d=>{
      const done=d.tasks.filter(t=>t.completed).length; const isSelected=Number(d.day_num)===state.selectedDay;
      return `<article class="day-card ${isSelected?"selected":""} ${d.mock_number?"day-mock":""}"><button class="day-main" data-action="select-day" data-day="${d.day_num}"><div class="day-number"><small>DAY</small><b>${String(d.day_num).padStart(2,"0")}</b></div><div class="day-info"><div class="day-info-top">${badge(d.phase,d.mock_number?"accent":d.phase==="Taper"?"warning":"neutral")}<span>${dateLabel(d.date)}</span></div><h3>${esc(d.focus)}</h3><p>${esc(topicById(d.math_topic_id)?.title||"")} <span>·</span> ${esc(topicById(d.reading_topic_id)?.title||"")}</p></div><div class="day-progress"><b>${done}/${d.tasks.length}</b>${progressBar(done,d.tasks.length,true)}</div></button><div class="day-card-actions">${link(`/task/${d.tasks.find(t=>!t.completed)?.id||d.tasks[0]?.id}`,d.tasks.some(t=>!t.completed)?"Open next mission":"Review day",'class="text-link"')}${d.mock_number?badge("Official mock","accent"):""}</div></article>`;
    }).join("")}</div>
  `);
}
function renderSubject(subject) {
  const topics=state.data.topics.filter(t=>t.subject===subject);
  const domains=[...new Set(topics.map(t=>t.domain))];
  const isMath=subject==="Math";
  const title=isMath?"Mathematics":"Reading & Writing";
  const desc=isMath?"Four domains: Algebra, Advanced Math, Problem-Solving and Data Analysis, and Geometry and Trigonometry.":"Four domains: Information and Ideas, Craft and Structure, Expression of Ideas, and Standard English Conventions.";
  return layout(title,desc,`${pageHeading(isMath?"SECTION 2 · 70 MIN · 44 QUESTIONS":"SECTION 1 · 64 MIN · 54 QUESTIONS",isMath?"Build mathematical fluency from first principles.":"Read precisely. Reason from evidence. Edit with control.","Open any topic. Each topic has Foundation + Intermediate and Advanced + Complete Revision pages. Status is based on actual work, not a clicked checkbox.")}
    <div class="subject-overview"><div class="subject-overview-mark ${isMath?"math-mark":"rw-mark"}">${isMath?"∑":"Aa"}</div><div><b>${isMath?"Math target 800":"Reading & Writing target 790"}</b><p>${topics.filter(t=>t.mastery.status==="mastered").length} mastered of ${topics.length} mapped topics · ${topics.filter(t=>t.mastery.status==="practised").length} practised</p></div><div class="subject-overview-progress">${progressBar(topics.filter(t=>t.mastery.status==="mastered").length,topics.length)}</div></div>
    ${domains.map(domain=>`<section class="domain-section"><div class="domain-heading"><div><div class="eyebrow">OFFICIAL DOMAIN</div><h2>${esc(domain)}</h2></div><span>${topics.filter(t=>t.domain===domain).length} topics</span></div><div class="topic-grid">${topics.filter(t=>t.domain===domain).map(t=>`<article class="topic-card"><div class="topic-card-top">${badge(t.mastery.status.replace("not-started","not started"),t.mastery.status==="mastered"?"success":t.mastery.status==="practised"?"accent":"neutral")}<span class="difficulty-tag">${esc(t.level)}</span></div><h3>${link(topicPath(t),esc(t.title))}</h3><p>${esc(t.summary)}</p><div class="topic-skill-list">${t.skills.map(s=>`<span>${esc(s)}</span>`).join("")}</div><div class="topic-card-bottom"><span>${t.mastery.attempts||0} attempts</span>${link(topicPath(t,"advanced"),"Advanced →",'class="text-link"')}</div></article>`).join("")}</div></section>`).join("")}
  `);
}
function visualForTopic(topic) {
  if(topic.id==="linear-equations"||topic.id==="linear-functions") return `<div class="visual-box"><div class="visual-label">VISUAL MODEL · LINEAR RELATIONSHIP</div><svg viewBox="0 0 420 180" role="img" aria-label="Coordinate plane with a rising straight line"><path d="M35 12V150H405" stroke="currentColor" opacity=".45" fill="none"/><path d="M35 125L390 20" stroke="#526ea5" stroke-width="3" fill="none"/><path d="M35 150L390 150M35 12L35 150" stroke="currentColor" opacity=".16"/><circle cx="130" cy="122" r="5" fill="#526ea5"/><circle cx="320" cy="65" r="5" fill="#526ea5"/><text x="140" y="115" fill="currentColor" font-size="11">(x₁, y₁)</text><text x="326" y="58" fill="currentColor" font-size="11">(x₂, y₂)</text><text x="345" y="168" fill="currentColor" font-size="11">x</text><text x="20" y="16" fill="currentColor" font-size="11">y</text></svg><p>Slope is rise ÷ run. A constant slope produces a straight line.</p></div>`;
  if(topic.id==="quadratics"||topic.id==="nonlinear-functions") return `<div class="visual-box"><div class="visual-label">VISUAL MODEL · PARABOLA</div><svg viewBox="0 0 420 180" role="img" aria-label="Upward opening parabola with a vertex"><path d="M32 12V150H405" stroke="currentColor" opacity=".45" fill="none"/><path d="M60 30 Q210 300 360 30" stroke="#526ea5" stroke-width="3" fill="none"/><circle cx="210" cy="132" r="5" fill="#526ea5"/><path d="M210 20V150" stroke="#526ea5" stroke-dasharray="4 4" opacity=".55"/><text x="219" y="126" fill="currentColor" font-size="11">vertex</text><text x="345" y="168" fill="currentColor" font-size="11">x</text></svg><p>The vertex is a maximum or minimum. The roots are x-intercepts.</p></div>`;
  if(topic.subject==="Reading & Writing") return `<div class="visual-box text-visual"><div class="visual-label">VISUAL MODEL · EVIDENCE LADDER</div><div class="evidence-ladder"><div><b>1</b><span>Claim in the question</span></div><div><b>2</b><span>Exact words or data in the passage</span></div><div><b>3</b><span>Smallest defensible inference</span></div><div><b>4</b><span>Answer with no extra assumptions</span></div></div></div>`;
  return `<div class="visual-box"><div class="visual-label">VISUAL MODEL · METHOD</div><div class="equation-strip"><span>Represent</span><i>→</i><span>Simplify</span><i>→</i><span>Solve</span><i>→</i><span>Verify</span></div><p>Choose a method that preserves the original relationship and check the result against the prompt.</p></div>`;
}
async function renderTopicPage(subject,id,page) {
  let record=state.topicData;
  if(!record||record.topic?.id!==id){try{state.topicData=await api(`/api/topic/${encodeURIComponent(id)}`);record=state.topicData;}catch(e){return layout("Topic unavailable","",emptyState("This topic is unavailable",e.message,link(subject==="Math"?"/math":"/reading","Back to topics",'class="button button-secondary"')));}}
  const t=record.topic; const isMath=subject==="Math"; const lesson=record.lessons.find(l=>l.page===page)||record.lessons[0];
  const pageTitle=page==="advanced"?"Advanced + Complete Revision":"Foundation + Intermediate";
  const sections=lesson.content.sections||[]; const example=lesson.content.example;
  return layout(t.title,`${t.domain} · ${t.skills.join(" · ")}`,`
    <div class="breadcrumbs">${link(isMath?"/math":"/reading",isMath?"Mathematics":"Reading & Writing")} <span>/</span> ${esc(t.domain)} <span>/</span> ${esc(t.title)}</div>
    <div class="lesson-top"><div><div class="eyebrow">${page==="advanced"?"PAGE 2 OF 2":"PAGE 1 OF 2"} · ${esc(t.domain.toUpperCase())}</div><h2>${esc(t.title)}</h2><p>${esc(t.summary)}</p></div><div class="lesson-status">${badge(record.mastery?.status||"not started",record.mastery?.status==="mastered"?"success":"neutral")}<small>${record.mastery?.attempt_count||0} attempts · ${record.mastery?.correct_count||0} correct</small></div></div>
    <div class="lesson-tabs">${link(topicPath(t,"foundation"),"01 · Foundation + Intermediate",`class="lesson-tab ${page==="foundation"?"active":""}"`)}${link(topicPath(t,"advanced"),"02 · Advanced + Revision",`class="lesson-tab ${page==="advanced"?"active":""}"`)}</div>
    <div class="lesson-grid"><div class="lesson-main"><section class="panel lesson-panel"><div class="eyebrow">CORE CONCEPT</div><h3>${pageTitle}</h3><div class="lesson-points">${sections.map((s,i)=>`<div class="lesson-point"><span>${String(i+1).padStart(2,"0")}</span><p>${esc(s)}</p></div>`).join("")}</div></section>
      ${visualForTopic(t)}
      <section class="panel worked-example"><div class="eyebrow">WORKED EXAMPLE</div><h3>${esc(example.prompt)}</h3><ol>${example.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol><div class="answer-reveal"><small>RESULT</small><b>${esc(example.answer)}</b></div></section>
      <section class="panel checkpoint-panel"><div class="eyebrow">INDEPENDENT PRACTICE</div><h3>Check the concept before increasing difficulty.</h3><p>Start with one question in Learning Mode. Hints are available in stages; the full rationale appears after submission.</p><a class="button button-primary" data-link href="/practice?topic=${t.id}">Practice this topic →</a></section>
    </div><aside class="lesson-sidebar"><div class="panel"><div class="eyebrow">LEARNING PATH</div><h3>Prerequisites</h3>${record.related.length?record.related.map(x=>`<div class="related-topic">${link(topicPath(x),esc(x.title))}<small>${esc(x.domain)}</small></div>`).join(""):`<p class="muted">No prerequisite topic is required.</p>`}</div><div class="panel"><div class="eyebrow">STATUS CRITERIA</div><div class="status-step"><b>Learned</b><p>Lesson completed.</p></div><div class="status-step"><b>Practised</b><p>Questions attempted and recorded.</p></div><div class="status-step"><b>Mastered</b><p>Evidence threshold: repeated accuracy, at least one hard item, and a later retention check.</p></div><p class="tiny muted">Opening a lesson or checking a task does not automatically make a topic mastered.</p></div><div class="panel"><div class="eyebrow">NEXT PAGE</div>${link(topicPath(t,page==="foundation"?"advanced":"foundation"),page==="foundation"?"Continue to advanced →":"Back to foundations →",'class="text-link"')}</div></aside></div>
  `);
}
function taskInstructions(task) {
  if(String(task.kind).startsWith("ielts")) return ["Open the IELTS Academic page in Rainforce and review the listed action references.","Complete the actual Listening, Academic Reading, Writing, or Speaking response on an approved external IELTS resource, Cambridge material, paper, or with a tutor. Rainforce does not host or score the test.","Use the time guidance and checklist for the activity. For Writing and Speaking, keep the response outside Rainforce; do not upload essays or recordings.","Return to the assessment tracker and enter only the date, source/test reference, manually reported band, optional raw correct/total where relevant, and feedback.","A recorded score is monitoring data only. It does not change future missions, the curriculum order, or revision scheduling."];
  if(task.kind==="orientation") return ["Read the official Digital SAT structure page in the Resources Library.","Learn the section lengths: Reading and Writing 64 minutes / 54 questions; Math 70 minutes / 44 questions.","Understand two-stage module routing: Module 1 performance determines whether Module 2 is harder or easier; difficulty does not change question by question.","Learn that flags can be reviewed only within the active module before it closes, and that unanswered questions should be guessed because there is no penalty.","Open Bluebook Test Preview from the official practice hub to learn the interface. This is not a scored diagnostic."];
  if(task.kind==="mock") return ["Open the official College Board practice hub and launch a full-length Bluebook test.","Complete both Reading and Writing modules, then both Math modules, using the official application.","Review the score report and domain insights.","Enter only the section scores shown in the official report on the Mock Tests page."];
  if(task.kind==="vocabulary") return ["Open today's 20 words and read the example context.","Use reveal cards to retrieve the meaning before checking the definition.","Mark Known, Unsure, or Missed; earlier due words will return automatically."];
  if(task.kind==="desmos") return ["Open the mini-lesson and follow the expression steps in Desmos.","Complete the short practice prompt.","Return to the mission and mark it complete."];
  if(task.kind==="revision") return ["Review due topic principles before looking at notes.","Reproduce the formula or reasoning from memory.","Complete a short retrieval check or targeted question."];
  if(task.kind==="taper") return ["Review your own notebook and compact formula/grammar recall sheets.","Keep practice brief and avoid learning a large new topic.","Protect recovery and sleep."];
  return ["Read the linked lesson from first principles.","Study the worked example and reproduce the steps on paper.","Attempt the related practice questions.","Mark the mission complete only after doing the work."];
}
function renderTaskPage(id) {
  const task=getTask(id); if(!task)return layout("Mission not found","",emptyState("This mission is not in the local plan","Choose a day from the 19-day plan.",link("/plan","Open plan",'class="button button-secondary"')));
  const day=getDay(task.day_num); const index=day.tasks.findIndex(x=>x.id===id); const next=day.tasks[index+1]||state.data.days.flatMap(d=>d.tasks).find(x=>Number(x.day_num)>Number(task.day_num));
  const topic=task.topic_id?topicById(task.topic_id):null;
  return layout("Mission details",`Day ${task.day_num} · ${dateLabel(day.date)} · ${task.kind.toUpperCase()}`,`
    <div class="breadcrumbs">${link("/plan","19-Day Plan")} <span>/</span> Day ${task.day_num} <span>/</span> Mission ${index+1}</div>
    <div class="task-detail panel"><div class="task-detail-header"><div>${badge(task.kind.toUpperCase(),task.kind==="mock"?"accent":"neutral")} <span class="muted">${minutes(task.estimate_min)} · Priority ${task.priority}</span></div>${task.completed?badge("Completed","success"):badge("Not completed","warning")}</div><h2>${esc(task.title)}</h2><p class="task-detail-description">${esc(task.description)}</p>
      <div class="task-instructions"><div class="eyebrow">COMPLETION INSTRUCTIONS</div><ol>${taskInstructions(task).map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>
      <div class="task-detail-actions"><button class="button ${task.completed?"button-secondary":"button-primary"}" data-action="toggle-task" data-id="${task.id}">${task.completed?"Mark incomplete":"Mark mission complete"}</button>${topic?`<a class="button button-secondary" data-link href="${topicPath(topic)}">Open lesson</a>`:""}${link(task.href,"Open activity →",'class="button button-quiet"')}</div>
      <div class="task-navigation">${index>0?link(`/task/${day.tasks[index-1].id}`,"← Previous mission",'class="text-link"'):""}<span>${index+1} of ${day.tasks.length}</span>${next?link(`/task/${next.id}`,"Next mission →",'class="text-link"'):link("/plan","Finish plan",'class="text-link"')}</div>
    </div>
  `);
}
function renderVocabulary() {
  const match=location.pathname.match(/day-(\d{1,2})/);
  const requestedDay=match?Math.max(1,Math.min(19,Number(match[1]))):null;
  if(requestedDay && Number(state.data.vocabulary.day)!==requestedDay) {
    const route=location.pathname;
    api(`/api/vocabulary?day=${requestedDay}`).then(v=>{if(location.pathname===route){state.data.vocabulary=v;render();}}).catch(e=>toast(`Could not load vocabulary: ${e.message}`,"error"));
    return layout("Vocabulary Lab","Loading the selected vocabulary set…",`<div class="loading-panel">Loading Day ${requestedDay} words…</div>`);
  }
  const day=Number(requestedDay||state.data.vocabulary.day||state.selectedDay); const words=state.data.vocabulary.words||[]; const due=state.data.vocabulary.due||[];
  return layout("Vocabulary Lab","Twenty new academic words per day, with retrieval scheduled from previous days.",`
    ${pageHeading("DAILY WORD TARGET","Build meaning from context.","Reveal the meaning after attempting recall. Known words return later; missed and uncertain words come back sooner.")}
    <div class="vocab-toolbar"><div class="day-pills">${Array.from({length:19},(_,i)=>`<a data-link class="day-pill ${day===i+1?"active":""}" href="/vocabulary/day-${String(i+1).padStart(2,"0")}">${i+1}</a>`).join("")}</div><div class="vocab-totals"><span>Day ${day} · ${words.length} new words</span><span>${due.length} reviews due</span></div></div>
    <div class="vocab-progress panel"><div><div class="eyebrow">TODAY'S RETRIEVAL</div><h3>${words.filter(w=>w.status==="learned").length} of ${words.length} marked known</h3></div>${progressBar(words.filter(w=>w.status==="learned").length,words.length)}<p class="muted tiny">“Known” means you recalled the meaning today. It is not a permanent mastery certificate.</p></div>
    <div class="vocab-grid">${words.map(w=>{const opened=state.revealVocab.has(w.id);return `<article class="vocab-card ${opened?"revealed":""}"><div class="vocab-card-top"><span class="word-index">${String(w.id).padStart(3,"0")}</span>${badge(w.status||"new",w.status==="learned"?"success":w.status==="missed"?"warning":"neutral")}</div><h3>${esc(w.word)}</h3><button class="reveal-link" data-action="reveal-vocab" data-id="${w.id}">${opened?"Hide meaning":"Reveal meaning ↗"}</button>${opened?`<p class="vocab-definition">${esc(w.definition)}</p><p class="vocab-example">${esc(w.example)}</p><div class="vocab-rating"><button data-action="rate-vocab" data-id="${w.id}" data-rating="known" class="rate-known">Known</button><button data-action="rate-vocab" data-id="${w.id}" data-rating="unsure">Unsure</button><button data-action="rate-vocab" data-id="${w.id}" data-rating="missed">Missed</button></div>`:`<p class="vocab-prompt">Try to recall the definition before revealing it.</p>`}</article>`;}).join("")}</div>
    <section class="panel due-panel"><div class="panel-header"><div><div class="eyebrow">SPACED REPETITION</div><h3>Due from earlier days</h3></div>${badge(`${due.length} due`,due.length?"warning":"neutral")}</div>${due.length?`<div class="due-word-list">${due.map(w=>`<div class="due-word"><div><b>${esc(w.word)}</b><p>${esc(w.definition)}</p><small>Day ${w.day_num}</small></div><div class="vocab-rating"><button data-action="rate-vocab" data-id="${w.id}" data-rating="known">Known</button><button data-action="rate-vocab" data-id="${w.id}" data-rating="unsure">Unsure</button><button data-action="rate-vocab" data-id="${w.id}" data-rating="missed">Missed</button></div></div>`).join("")}</div>`:emptyState("No words due right now","Reviews will appear here as you rate today's and earlier vocabulary.")}</section>
  `);
}

function shuffle(list) {const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
async function loadQuestionSet(filters={}) {
  const query=new URLSearchParams(); for(const [k,v] of Object.entries(filters)) if(v) query.set(k,v);
  query.set("limit","120"); const result=await api(`/api/questions?${query}`); return result.questions;
}
function renderPractice() {
  const params=new URLSearchParams(location.search); const topicId=params.get("topic"); const topic=topicId?topicById(topicId):null;
  if(state.activeExam) return renderExam();
  if(state.examResult) return renderExamResult();
  const domains=[...new Set(state.data.topics.map(t=>t.domain))];
  return layout("Practice Engine","Learning Mode teaches. Examination Mode tests. Both store attempts locally.",`
    ${pageHeading("ORIGINAL SAT-STYLE ITEMS","Practice with feedback, not guesswork.","Questions in this app are original and are not College Board items. Use Bluebook for official full-length adaptive tests.")}
    <div class="practice-mode-toggle"><button class="mode-tab ${state.practiceMode==="learning"?"active":""}" data-action="practice-mode" data-mode="learning"><span>01</span><b>Learning Mode</b><small>Hints · immediate feedback · retry</small></button><button class="mode-tab ${state.practiceMode==="exam"?"active":""}" data-action="practice-mode" data-mode="exam"><span>02</span><b>Examination Mode</b><small>Timed module · flags · review after submit</small></button></div>
    ${state.practiceMode==="learning"?`<div class="practice-panel panel"><div class="panel-header"><div><div class="eyebrow">LEARNING MODE</div><h3>${topic?esc(topic.title):"Choose a skill or run a mixed set"}</h3></div>${topic?link(topicPath(topic),"Back to lesson",'class="text-link"'):""}</div><div class="filters-row"><label>Subject<select id="practice-subject"><option value="">All sections</option><option ${state.questionFilters.subject==="Math"?"selected":""}>Math</option><option ${state.questionFilters.subject==="Reading & Writing"?"selected":""}>Reading & Writing</option></select></label><label>Domain<select id="practice-domain"><option value="">All domains</option>${domains.map(d=>`<option ${state.questionFilters.domain===d?"selected":""}>${esc(d)}</option>`).join("")}</select></label><label>Difficulty<select id="practice-difficulty"><option value="">All levels</option>${["Easy","Medium","Hard"].map(d=>`<option ${state.questionFilters.difficulty===d?"selected":""}>${d}</option>`).join("")}</select></label><button class="button button-secondary" data-action="load-practice">Load questions</button></div><div id="learning-question-area">${state.questionList.length?renderLearningQuestion():emptyState("Ready when you are","Select a topic or filter a skill, then load a short set of original practice questions.",`<button class="button button-primary" data-action="load-practice">Load 8-question set</button>`)}</div></div>`:`<div class="panel exam-start-panel"><div class="eyebrow">EXAMINATION MODE</div><h3>Run one timed module</h3><p>Choose a section. The app uses original questions, the official module question count, and the official module time. This is a single-module skill simulation, not a Bluebook adaptive test.</p><div class="exam-choice-row"><label><input type="radio" name="exam-section" value="Reading & Writing" checked /> <b>Reading & Writing</b><span>27 questions · 32 minutes</span></label><label><input type="radio" name="exam-section" value="Math" /> <b>Math</b><span>22 questions · 35 minutes</span></label></div><div class="exam-notice">Answers, hints, and explanations remain hidden until submission. You may flag and revisit questions inside the active module. There is no penalty for guessing.</div><button class="button button-primary" data-action="start-exam">Start timed module →</button></div>`}
  `);
}
function hintAt(q, level) {
  if(level<=q.hints.length) return q.hints[level-1];
  if(q.domain==="Algebra"||q.domain==="Advanced Math"||q.domain==="Problem-Solving and Data Analysis"||q.domain==="Geometry and Trigonometry") return "Write the relationship or formula first, substitute only the quantities given, and check the result against the original question.";
  return "Return to the exact sentence or data point that supports the answer. Eliminate choices that add information, reverse the relationship, or exceed the evidence.";
}
function difficultyRank(q) { return ({Easy:0,Medium:1,Hard:2})[q.difficulty]??1; }
function renderLearningQuestion() {
  const q=state.questionList[state.practiceIndex]; if(!q)return emptyState("Set complete","You have reached the end of this practice set.",`<button class="button button-primary" data-action="load-practice">Load another set</button>`);
  const chosen=state.selectedAnswer; const f=state.feedback;
  return `<div class="question-area"><div class="question-top"><div><span class="eyebrow">QUESTION ${state.practiceIndex+1} OF ${state.questionList.length}</span><div class="question-tags">${badge(q.difficulty,q.difficulty==="Hard"?"warning":"neutral")}${badge(q.domain,"neutral")}${badge("Original","accent")}</div></div><span class="tiny muted">~${q.seconds}s target</span></div>${q.passage?`<div class="passage-box">${esc(q.passage).replace(/\n\n/g,"<br/><br/>")}</div>`:""}<h3 class="question-stem">${esc(q.stem).replace(/\n/g,"<br/>")}</h3>${q.question_type==="spr"?`<label class="spr-answer"><span>ENTER YOUR RESPONSE</span><input id="spr-answer" type="text" inputmode="decimal" autocomplete="off" placeholder="Numeric response" value="${esc(chosen??"")}" ${f?"disabled":""}/></label>`:`<div class="answer-options">${q.choices.map((choice,i)=>`<button class="answer-option ${chosen===String(i)?"selected":""} ${f&&Number(chosen)===i?(f.correct?"correct":"incorrect"):""} ${f&&i===f.correctAnswer?"answer-key":""}" data-action="choose-answer" data-index="${i}" ${f?"disabled":""}><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${esc(choice)}</span>${f&&i===f.correctAnswer?`<b class="option-mark">✓</b>`:""}</button>`).join("")}</div>`}
  ${!f?`<div class="question-controls"><div class="hint-actions"><button class="button button-quiet" data-action="hint" ${state.hints>=3?"disabled":""}>Reveal hint ${state.hints?`(${state.hints}/3)`:""}</button>${state.hints>=3?`<button class="text-link" data-action="show-solution">Show worked solution</button>`:""}</div><button class="button button-primary" data-action="submit-learning" ${chosen===null?"disabled":""}>Submit answer</button></div>${state.hints?`<div class="hint-box"><small>HINT ${state.hints}</small><p>${esc(hintAt(q,state.hints))}</p></div>`:""}${state.showSolution?`<div class="hint-box"><small>WORKED METHOD</small><p>${esc(q.explanation)}</p></div>`:""}`:`<div class="feedback-box ${f.correct?"feedback-correct":"feedback-incorrect"}"><div class="feedback-title">${f.correct?"Correct":"Not quite"} · ${f.mastery.status.toUpperCase()}</div>${q.question_type==="spr"?`<p><b>Accepted response:</b> ${esc(f.correctAnswer)}</p>`:""}<p>${esc(f.explanation)}</p>${q.question_type==="spr"?"":`<div class="distractor-notes"><b>Why the other choices fail</b>${q.choices.map((choice,i)=>i===f.correctAnswer?"":`<div><span>${String.fromCharCode(65+i)}.</span> ${esc(f.distractors?.[i]||"This option does not match the evidence or rule.")}</div>`).join("")}</div>`}<div class="feedback-foot"><span>${f.mastery.accuracy}% topic accuracy · ${f.mastery.attempts} attempts</span><button class="button button-primary" data-action="next-learning">${state.practiceIndex+1===state.questionList.length?"Finish set":"Next question →"}</button></div></div>`}</div>`;
}
function renderExam() {
  const e=state.activeExam; const q=e.questions[e.index]; const left=Math.max(0,e.endsAt-Date.now()); const mm=String(Math.floor(left/60000)).padStart(2,"0"),ss=String(Math.floor(left%60000/1000)).padStart(2,"0");
  const chosen=e.answers[q.id];
  return layout("Active module",`${e.subject} · Module ${e.module} · Original questions`, `<div class="exam-screen"><div class="exam-toolbar"><div><div class="eyebrow">EXAMINATION MODE · MODULE ${e.module}</div><b>${esc(e.subject)}</b><small>${e.questions.length} questions · ${e.minutes} minutes</small></div><div class="exam-clock ${left<300000?"urgent":""}"><small>TIME REMAINING</small><b>${mm}:${ss}</b></div></div><div class="exam-progress-row"><span>Question ${e.index+1} of ${e.questions.length}</span><span>${Object.keys(e.answers).length} answered · ${Object.values(e.flagged).filter(Boolean).length} flagged</span></div>${progressBar(e.index+1,e.questions.length)}<div class="exam-question"><div class="question-tags">${badge(q.difficulty)}${badge(q.domain)}${e.flagged[q.id]?badge("Flagged","warning"):""}</div>${q.passage?`<div class="passage-box">${esc(q.passage).replace(/\n\n/g,"<br/><br/>")}</div>`:""}<h3 class="question-stem">${esc(q.stem).replace(/\n/g,"<br/>")}</h3>${q.question_type==="spr"?`<label class="spr-answer"><span>ENTER YOUR RESPONSE</span><input id="exam-spr-answer" type="text" inputmode="decimal" autocomplete="off" placeholder="Numeric response" value="${esc(chosen??"")}"/></label>`:`<div class="answer-options">${q.choices.map((choice,i)=>`<button class="answer-option ${chosen===i?"selected":""}" data-action="exam-answer" data-index="${i}"><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${esc(choice)}</span></button>`).join("")}</div>`}</div><div class="exam-actions"><button class="button button-quiet" data-action="exam-prev" ${e.index===0?"disabled":""}>← Previous</button><button class="button button-secondary" data-action="exam-flag">${e.flagged[q.id]?"Unflag question":"Flag for review"}</button>${e.index===e.questions.length-1?`<button class="button button-primary" data-action="submit-exam">Submit module</button>`:`<button class="button button-primary" data-action="exam-next">Next →</button>`}</div><div class="exam-question-map"><b>MODULE NAVIGATION</b><div>${e.questions.map((x,i)=>`<button class="question-map-dot ${i===e.index?"current":""} ${e.answers[x.id]!==undefined?"answered":""} ${e.flagged[x.id]?"flagged":""}" data-action="exam-jump" data-index="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}</div></div><p class="exam-footnote">Review and flagging are restricted to this active module. A module timeout submits the answers already recorded. No raw-to-scaled score is calculated.</p></div>`);
}
function renderExamResult() {
  const r=state.examResult;
  return layout("Module result","Original timed practice · not a College Board score",`<div class="result-panel panel"><div class="result-score"><span class="eyebrow">RAW PRACTICE RESULT</span><strong>${r.correct}/${r.total}</strong><span>${percent(r.correct,r.total)}% accuracy</span></div><p>${esc(r.subject)} · Module ${r.module} · ${r.answered} answered · ${r.total-r.answered} blank · ${r.flagged} flagged</p><div class="result-note">This is an accuracy result for original questions. It is not a scaled SAT score and must not be converted into a 400–1600 estimate.</div><div class="result-actions"><button class="button button-primary" data-action="review-exam">Review answers</button><button class="button button-secondary" data-action="clear-exam">Back to practice</button></div></div>${r.review?`<div class="review-list">${r.review.map((x,i)=>`<article class="review-item"><div class="eyebrow">QUESTION ${i+1} · ${x.correct?"CORRECT":"INCORRECT"}</div><h3>${esc(x.stem)}</h3><p><b>Your answer:</b> ${x.selected===null?"No answer":esc(x.question_type==="spr"?x.selected:x.choices[x.selected])}</p><p><b>Correct answer:</b> ${esc(x.question_type==="spr"?x.correctAnswer:x.choices[x.answer_index])}</p><p>${esc(x.explanation)}</p></article>`).join("")}</div>`:""}`);
}
function renderMocks() {
  const mocks=state.data.stats.mocks;
  return layout("Mock Tests","Two official Bluebook checkpoints. Store only scores shown on the official score report.",`${pageHeading("CHECKPOINTS","Measure and record the result.","The app does not create a full-length adaptive Bluebook test. Launch the official test in Bluebook, record its reported section scores, and keep the remaining curriculum order fixed.",externalLink("https://satsuite.collegeboard.org/practice","Open official practice hub"))}<div class="mock-grid">${mocks.map(m=>`<article class="mock-card ${m.submitted_at?"has-result":""}"><div class="mock-card-top">${badge(`DAY ${m.planned_day}`,"accent")}<span>${dateLabel(m.test_date)}</span></div><h3>Official Bluebook Practice Test ${m.id}</h3><p>${m.id===1?"Baseline checkpoint after the first complete content pass.":"Comparison checkpoint within the fixed consolidation sequence."}</p>${m.submitted_at?`<div class="mock-total"><strong>${m.total_score}</strong><span>/1600</span></div><div class="mock-split"><div><span>Reading & Writing</span><b>${m.rw_score}</b></div><div><span>Math</span><b>${m.math_score}</b></div></div><small class="muted">Recorded ${new Date(m.submitted_at).toLocaleString()}</small>`:`<div class="mock-empty">No score recorded yet. Do not enter an estimate.</div>`}<button class="button ${m.submitted_at?"button-secondary":"button-primary"}" data-action="mock-form" data-id="${m.id}">${m.submitted_at?"Edit recorded scores":"Record score report"}</button></article>`).join("")}</div>
    <div id="mock-entry" class="panel mock-entry"><div class="eyebrow">RECORD OFFICIAL RESULT</div><h3>Enter a Bluebook score report</h3><p>Choose the checkpoint and enter the two section scores exactly as displayed. Domain insights are optional notes, not guessed scaled scores.</p><form id="mock-form"><label>Checkpoint<select name="id"><option value="1">Day 8 · Practice Test 1</option><option value="2">Day 15 · Practice Test 2</option></select></label><div class="form-grid"><label>Reading & Writing score<input type="number" name="rwScore" min="200" max="800" step="10" placeholder="200–800" required /></label><label>Math score<input type="number" name="mathScore" min="200" max="800" step="10" placeholder="200–800" required /></label></div><label>Domain observations (optional)<textarea name="notes" rows="3" placeholder="Only record what the official score report or your review supports."></textarea></label><button class="button button-primary" type="submit">Save score report</button></form></div>
  `);
}
function renderRevision() {
  const s=state.data.stats; const topics=state.data.topics;
  const due=s.dueTopics;
  return layout("Revision Center","Retrieval first. Re-teaching only when recall breaks.",`${pageHeading("SPACED RETRIEVAL","Bring old learning back before it fades.","New topics enter the revision queue after practice. Reviews are scheduled at short intervals, then spaced out as performance supports it.")}
    <div class="revision-summary"><div><span class="eyebrow">TOPICS DUE</span><strong>${due.length}</strong></div><div><span class="eyebrow">VOCABULARY DUE</span><strong>${s.vocabDue}</strong></div><div><span class="eyebrow">TOPICS IN QUEUE</span><strong>${topics.filter(t=>s.dueTopics.some(x=>x.topic_id===t.id)).length}</strong></div></div>
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">TOPIC REVISION</div><h3>Due now</h3></div>${badge(`${due.length} topics`,due.length?"warning":"neutral")}</div>${due.length?due.map(x=>{const t=topicById(x.topic_id);return `<div class="revision-row"><div><h4>${link(topicPath(t||{id:x.topic_id,subject:x.subject,domain:x.domain}),esc(x.title))}</h4><p>${esc(x.domain)} · ${esc(x.subject)} · ${x.interval_days} day interval</p></div><div class="revision-actions"><span class="tiny muted">Due ${new Date(x.next_due).toLocaleDateString()}</span><button class="button button-quiet" data-action="review-topic" data-id="${x.topic_id}">Open recall check</button><button class="button button-secondary" data-action="rate-topic-review" data-id="${x.topic_id}" data-rating="known">Remembered</button><button class="button button-quiet" data-action="rate-topic-review" data-id="${x.topic_id}" data-rating="unsure">Unsure</button><button class="button button-quiet" data-action="rate-topic-review" data-id="${x.topic_id}" data-rating="missed">Missed</button></div></div>`;}).join(""):emptyState("No topic reviews due","Attempt practice questions to build the first revision queue.",link("/practice","Start practice",'class="button button-primary"'))}</section>
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">RECALL METHOD</div><h3>One-minute review sequence</h3></div></div><div class="review-method"><div><b>01 · Retrieve</b><p>State the rule, formula, or claim from memory before opening notes.</p></div><div><b>02 · Verify</b><p>Compare your response with the lesson's concise principle and worked example.</p></div><div><b>03 · Apply</b><p>Answer one new question. A successful later check is stronger evidence than a checkbox.</p></div></div></section>
  `);
}
function renderAnalytics() {
  const s=state.data.stats; const topics=state.data.topics; const total=topics.length;
  const mastered=s.mastery.mastered||0, learned=s.mastery.learned||0, practiced=s.mastery.practised||0;
  const subjects=["Math","Reading & Writing"];
  return layout("Analytics","Evidence only. No fabricated score projections, percentiles, or leaderboards.",`${pageHeading("LEARNING ANALYTICS","See what the work actually shows.","Accuracy includes its sample size. Topic mastery is separate from self-marked task completion.")}
    <div class="analytics-kpis">${statCard("Tasks completed",`${s.tasks.completed}/${s.tasks.total}`,`${percent(s.tasks.completed,s.tasks.total)}% of mission items`,"✓")}${statCard("Question accuracy",s.attempts.total?`${s.attempts.accuracy}%`:"—",s.attempts.total?`${s.attempts.correct} correct / ${s.attempts.total} attempts`:"No attempts recorded","%")}${statCard("Topics mastered",`${mastered}/${total}`,"Requires practice + retention evidence","◆")}${statCard("Reviews due",`${s.dueTopics.length+s.vocabDue}`,`${s.dueTopics.length} topics · ${s.vocabDue} words`,"↻")}</div>
    <div class="analytics-grid"><section class="panel"><div class="eyebrow">TOPIC STATUS</div><h3>Learned · Practised · Mastered</h3><div class="stacked-progress"><div class="stack-segment learned" style="width:${percent(learned,total)}%"></div><div class="stack-segment practiced" style="width:${percent(practiced,total)}%"></div><div class="stack-segment mastered" style="width:${percent(mastered,total)}%"></div></div><div class="legend-list"><span><i class="legend-dot learned"></i>Learned <b>${learned}</b></span><span><i class="legend-dot practiced"></i>Practised <b>${practiced}</b></span><span><i class="legend-dot mastered"></i>Mastered <b>${mastered}</b></span><span><i class="legend-dot not-started"></i>Not started <b>${s.mastery["not-started"]||0}</b></span></div><p class="tiny muted">The chart shows status counts, not the learner's predicted score.</p></section>
      <section class="panel"><div class="eyebrow">SECTION TARGETS</div><h3>Target split</h3><div class="target-progress-row"><div><span>Reading & Writing</span><b>${state.data.settings.target_rw}/800</b></div>${progressBar(state.data.settings.target_rw,800)}</div><div class="target-progress-row"><div><span>Math</span><b>${state.data.settings.target_math}/800</b></div>${progressBar(state.data.settings.target_math,800)}</div><p class="tiny muted">Targets are aspirations. This app does not infer scaled scores from raw accuracy.</p></section>
      <section class="panel analytics-wide"><div class="panel-header"><div><div class="eyebrow">IELTS ACADEMIC · SEPARATE SCORE SCALE</div><h3>IELTS assessment history</h3><p class="tiny muted">Manual 0–9 bands are displayed separately from SAT 200–800 scores. No combined score or predicted band.</p></div>${link("/ielts/assessments","Open IELTS tracker",'class="text-link"')}</div>${state.ieltsAssessments.length?state.ieltsAssessments.slice(0,5).map(a=>`<div class="evidence-row"><div><b>${esc(a.title||a.type.replaceAll("-"," "))}</b><small>${esc(a.assessmentDate)} · ${esc(a.provider||"Source not entered")}</small></div><span>${a.scores.map(x=>`${esc(x.component)} ${x.band}`).join(" · ")}</span></div>`).join(""):`<p class="muted">No IELTS records yet. External practice results can be entered manually.</p>`}</section>
      <section class="panel analytics-wide"><div class="eyebrow">MOCK HISTORY</div><h3>Official score report comparison</h3><div class="mock-history">${s.mocks.map(m=>`<div><b>Day ${m.planned_day}</b><span>${m.submitted_at?`${m.total_score}/1600`:"Not recorded"}</span><small>${m.submitted_at?`R&W ${m.rw_score} · Math ${m.math_score}`:"Use Bluebook, then record the result"}</small></div>`).join("")}</div></section>
    </div>
    <section class="panel analytics-attempts"><div class="panel-header"><div><div class="eyebrow">PRACTICE HISTORY</div><h3>Grouped performance evidence</h3><p class="tiny muted">Aggregate only. This is not a per-question error diary.</p></div><span class="tiny muted">${s.attemptGroups.length} grouped records</span></div><div class="filters-row analytics-filter-grid">
      <select id="attempt-filter-subject"><option value="">All sections</option><option>Math</option><option>Reading & Writing</option></select>
      <select id="attempt-filter-domain"><option value="">All domains</option>${[...new Set(topics.map(t=>t.domain))].sort().map(x=>`<option>${esc(x)}</option>`).join("")}</select>
      <select id="attempt-filter-topic"><option value="">All topics</option>${topics.map(t=>`<option value="${esc(t.id)}">${esc(t.title)}</option>`).join("")}</select>
      <select id="attempt-filter-difficulty"><option value="">All difficulty</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
      <select id="attempt-filter-mode"><option value="">All modes</option><option value="learning">Learning</option><option value="exam">Examination</option></select>
      <label>Date<input id="attempt-filter-date" type="date" /></label>
    </div><div class="attempt-evidence-list">${s.attemptGroups.length?s.attemptGroups.map(g=>`<div class="attempt-evidence-row" data-subject="${esc(g.subject)}" data-domain="${esc(g.domain)}" data-topic="${esc(g.topic_id)}" data-difficulty="${esc(g.difficulty)}" data-mode="${esc(g.mode)}" data-date="${esc(g.date)}"><div><b>${esc(g.title)}</b><small>${esc(g.subject)} · ${esc(g.domain)} · ${esc(g.date)}</small></div><span>${esc(g.difficulty)} · ${esc(g.mode)}</span><span>${g.correct}/${g.attempts} correct</span><strong>${g.accuracy}%</strong></div>`).join(""):`<p class="muted">Practice aggregates appear after the first submitted question.</p>`}</div></section>
    <section class="panel topic-evidence"><div class="panel-header"><div><div class="eyebrow">SKILL MAP</div><h3>All mapped topics</h3></div><div class="filters-row"><select id="analytics-subject"><option value="">All sections</option><option>Math</option><option>Reading & Writing</option></select><select id="analytics-status"><option value="">All statuses</option><option value="not-started">Not started</option><option value="learned">Learned</option><option value="practised">Practised</option><option value="mastered">Mastered</option></select></div></div><div class="topic-evidence-list">${topics.map(t=>`<div class="evidence-row" data-subject="${esc(t.subject)}" data-status="${esc(t.mastery.status)}"><div>${link(topicPath(t),esc(t.title))}<small>${esc(t.domain)} · ${esc(t.subject)}</small></div><span>${t.mastery.attempts||0} attempts</span>${badge(t.mastery.status.replace("not-started","not started"),t.mastery.status==="mastered"?"success":"neutral")}</div>`).join("")}</div></section>
  `);
}
const ieltsModules = {
  listening:{title:"Listening",pillarIds:["listening"],description:"Predict answer types, recognise question formats, follow connected speech, and review transcripts after attempting external audio."},
  reading:{title:"Academic Reading",pillarIds:["academic-reading"],description:"Skim passage structure, scan for details, trace paraphrases, distinguish False from Not Given, and practise all three passages externally."},
  writing:{title:"Writing",pillarIds:["writing-task-1","writing-task-2"],description:"Plan Task 1 reports and Task 2 essays, then write externally or on paper. Rainforce stores manual scores and feedback, not essay bodies."},
  speaking:{title:"Speaking",pillarIds:["speaking"],description:"Practise Parts 1–3, cue cards, pronunciation, fluency, and unscripted follow-ups with a partner, tutor, or external resource."}
};
const criterionLabels={"task-achievement":"Task Achievement","task-response":"Task Response","coherence-cohesion":"Coherence and Cohesion","lexical-resource":"Lexical Resource","grammatical-range-accuracy":"Grammatical Range and Accuracy","fluency-coherence":"Fluency and Coherence","pronunciation":"Pronunciation"};
function ieltsResourceCards(resources) {
  return `<div class="resource-grid">${resources.map(r=>`<article class="resource-card"><div class="resource-top">${badge(r.access,r.access.includes("Free")?"success":"neutral")}<span class="tiny muted">${esc(r.kind)}</span></div><h3>${externalLink(r.url,esc(r.name))}</h3><p>${esc(r.supports)}</p><div class="resource-recommendation">${esc(r.recommended)}</div></article>`).join("")}</div>`;
}
function renderIeltsOverview() {
  const data=state.data.ielts; const count=state.ieltsAssessments.length;
  const modules=Object.entries(ieltsModules);
  const pillarCards=data.pillars.map(p=>{
    const actions=data.actions.filter(a=>a.pillarId===p.id);
    return `<details class="ielts-pillar"><summary><span><b>${esc(p.title)}</b><small>${actions.length} reference actions · ${actions.map(a=>a.decision).reduce((acc,x)=>{acc[x]=(acc[x]||0)+1;return acc;},{} )&&Object.entries(actions.reduce((acc,x)=>{acc[x.decision]=(acc[x.decision]||0)+1;return acc;},{})).map(([k,v])=>`${v} ${k}`).join(" · ")}</small></span><span>＋</span></summary><p>${esc(p.description)}</p><div class="ielts-action-list">${actions.map(a=>`<div class="ielts-action-row"><div><b>${esc(a.title)}</b><small>${esc(a.learningIntent)}</small></div>${badge(a.decision,"neutral")}</div>`).join("")}</div></details>`;
  }).join("");
  return layout("IELTS Academic","One integrated curriculum inside Rainforce. Real test responses happen externally; results are entered manually.",`${pageHeading("IELTS ACADEMIC","Learn here. Practise externally. Track honestly.","The 64-action map documents curriculum coverage. It does not create 64 extra features or daily missions.",`${link("/ielts/assessments","Open score tracker",'class="button button-primary"')}`)}
    <div class="ielts-notice"><b>Assessment boundary</b><p>Rainforce provides lessons, checklists, external resources, fixed missions, and manual result tracking. It does not host official IELTS tests, grade essays, record speech, or predict bands.</p></div>
    <div class="ielts-module-grid">${modules.map(([id,m])=>`<a class="ielts-module-card" data-link href="/ielts/${id}"><span class="eyebrow">IELTS MODULE</span><h3>${esc(m.title)}</h3><p>${esc(m.description)}</p><span class="text-link">Open module →</span></a>`).join("")}</div>
    <section class="panel ielts-mock-panel"><div><div class="eyebrow">FIXED CALENDAR</div><h3>December 18 · Full IELTS Academic mock</h3><p>Complete the authentic mock on an approved external resource or Cambridge material. Return to record four component bands and the manually reported overall band.</p></div><div class="heading-actions">${link("/ielts/mission/day-12","Open Day 12 mission",'class="button button-secondary"')}${link("/ielts/assessments","Enter mock result",'class="button button-primary"')}</div></section>
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">CURRICULUM COVERAGE</div><h3>8 pillars · ${data.actions.length} reference actions</h3></div><span class="tiny muted">Reuse · Extend · New · Adapt</span></div><div class="ielts-pillar-list">${pillarCards}</div></section>
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">RESOURCE CATALOGUE</div><h3>Official and partner practice</h3><p class="tiny muted">Free sample practice is labelled separately from paid Cambridge books.</p></div><span>${data.resources.length} resources</span></div>${ieltsResourceCards(data.resources)}</section>
    <div class="ielts-score-shortcut">${badge(`${count} recorded assessment${count===1?"":"s"}`,count?"success":"neutral")} ${link("/ielts/assessments","View or edit manual IELTS results",'class="text-link"')}</div>
  `);
}
function renderIeltsModule(moduleId) {
  const module=ieltsModules[moduleId]; if(!module)return renderIeltsOverview();
  const pillars=state.data.ielts.pillars.filter(p=>module.pillarIds.includes(p.id));
  const actions=state.data.ielts.actions.filter(a=>module.pillarIds.includes(a.pillarId));
  const resources=state.data.ielts.resources.filter(r=>moduleId==="writing"?r.supports.toLowerCase().includes("writing")||r.supports.toLowerCase().includes("four skills"):r.supports.toLowerCase().includes(moduleId==="reading"?"academic reading":moduleId));
  const missionDays=[...new Set(actions.map(a=>a.missionDay))].sort((a,b)=>a-b);
  const lessons=(state.data.ielts.lessons||[]).filter(lesson=>lesson.module===moduleId);
  const lessonCards=lessons.map(lesson=>`<article class="ielts-lesson-card"><div class="eyebrow">GUIDED LESSON</div><h3>${esc(lesson.title)}</h3><p>${esc(lesson.principle)}</p><div class="ielts-lesson-example"><b>Example</b><p>${esc(lesson.example)}</p></div><h4>Apply it</h4><ol>${lesson.checklist.map(item=>`<li>${esc(item)}</li>`).join("")}</ol><p class="tiny muted"><b>Timing:</b> ${esc(lesson.timeGuidance)}</p></article>`).join("");
  return layout(`IELTS · ${module.title}`,"Guided lessons and external authentic practice. No in-app test engine.",`${pageHeading("IELTS MODULE",esc(module.title),esc(module.description),`${link("/ielts/assessments","Record result",'class="button button-primary"')}`)}
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">LEARN FIRST</div><h3>Lessons and worked examples</h3><p class="tiny muted">Use these explanations before opening an external practice task.</p></div><span>${lessons.length} lessons</span></div><div class="ielts-lesson-grid">${lessonCards||`<p class="muted">No lesson content is assigned to this module.</p>`}</div></section>
    ${pillars.map(p=>`<section class="panel"><div class="panel-header"><div><div class="eyebrow">CURRICULUM PILLAR</div><h3>${esc(p.title)}</h3><p class="tiny muted">${esc(p.description)}</p></div><span>${actions.filter(a=>a.pillarId===p.id).length} actions</span></div><div class="ielts-action-list">${actions.filter(a=>a.pillarId===p.id).map(a=>`<div class="ielts-action-row"><div><b>${esc(a.title)}</b><small>${esc(a.learningIntent)}<br/>${esc(a.integrationTarget)}</small></div><div>${badge(a.decision,"neutral")}<small>Day ${a.missionDay}</small></div></div>`).join("")}</div></section>`).join("")}
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">FIXED MISSIONS</div><h3>Where this module appears in the plan</h3></div></div><div class="ielts-mission-links">${missionDays.map(day=>{const m=state.data.ielts.missions.find(x=>x.day===day);return `<div class="compact-row"><span><b>Day ${day}</b><small>${esc(m?.title||"IELTS activity")}</small></span>${link(`/ielts/mission/day-${String(day).padStart(2,"0")}`,"Open mission →",'class="text-link"')}</div>`;}).join("")}</div></section>
    <section class="panel"><div class="eyebrow">EXTERNAL PRACTICE</div><h3>Approved practice resources</h3>${ieltsResourceCards(resources.length?resources:state.data.ielts.resources)}</section>
  `);
}
function renderIeltsMission(day) {
  const missions=state.data.ielts.missions.filter(m=>m.day===day);
  if(!missions.length)return layout("IELTS mission","",emptyState("No IELTS mission on this day","The SAT checkpoint and taper dates are protected. Open the 19-day plan for the fixed schedule.",link("/plan","Open fixed plan",'class="button button-secondary"')));
  const actions=new Map(state.data.ielts.actions.map(a=>[a.id,a]));
  return layout(`IELTS · Day ${day}`,"This mission is fixed in the shared Rainforce calendar. Do the response externally.",`${pageHeading("FIXED MISSION",`December ${String(6+day).padStart(2,"0")} · Day ${day}`,"Review the mapped learning actions, open an approved practice source, then record only manually assessed results.",`${link("/ielts/assessments","Assessment tracker",'class="button button-primary"')}`)}
    ${missions.map(m=>`<section class="panel ielts-mission-detail"><div class="panel-header"><div><div class="eyebrow">${m.kind==="ielts-mock"?"FULL MOCK · EXTERNAL":m.kind==="ielts-review"?"SCORE ENTRY / FEEDBACK":"GUIDED LEARNING"}</div><h3>${esc(m.title)}</h3></div>${badge(`${m.minutes} min`,"neutral")}</div><p>${esc(m.description)}</p><div class="eyebrow">MAPPED ACTIONS</div><div class="ielts-action-chips">${(m.actionIds||[]).map(id=>{const a=actions.get(id);return a?`<span>${esc(a.title)}</span>`:"";}).join("")||`<span>Light review of previously learned material</span>`}</div><div class="ielts-mission-actions">${link("/ielts/listening","Listening",'class="button button-quiet"')}${link("/ielts/reading","Academic Reading",'class="button button-quiet"')}${link("/ielts/writing","Writing",'class="button button-quiet"')}${link("/ielts/speaking","Speaking",'class="button button-quiet"')}</div></section>`).join("")}
    <section class="panel"><div class="eyebrow">APPROVED EXTERNAL SOURCES</div><h3>Launch a practice resource</h3>${ieltsResourceCards(state.data.ielts.resources.filter(r=>["ielts-official-samples","idp-bangladesh-practice","bc-academic-practice","cambridge-ielts-prep"].includes(r.id)))}</section>
    <div class="ielts-notice"><b>Do not store responses here.</b><p>For Writing and Speaking, keep the essay/audio outside Rainforce. Return with manually assessed bands, optional criteria, source/test reference, and feedback.</p></div>
  `);
}
function numberField(name,label,value="",attrs="") {
  return `<label>${esc(label)}<input type="number" name="${esc(name)}" min="0" max="9" step="0.5" value="${value===null||value===undefined?"":esc(value)}" ${attrs}/></label>`;
}
function criterionFields(type,score) {
  const allowed=({"writing-task-1":["task-achievement","coherence-cohesion","lexical-resource","grammatical-range-accuracy"],"writing-task-2":["task-response","coherence-cohesion","lexical-resource","grammatical-range-accuracy"],speaking:["fluency-coherence","lexical-resource","grammatical-range-accuracy","pronunciation"]})[type]||[];
  const values=new Map((score?.criteria||[]).map(c=>[c.criterion,c.band]));
  return `<div class="form-grid criteria-grid">${allowed.map(key=>numberField(`criterion-${key}`,criterionLabels[key],values.get(key)??"" )).join("")}</div>`;
}
function renderIeltsAssessmentForm(record=null) {
  const type=record?.type||"listening";
  const score=(component)=>record?.scores?.find(s=>s.component===component);
  const field=(name,label,value="",attrs="")=>`<label>${esc(label)}<input name="${esc(name)}" value="${value===null||value===undefined?"":esc(value)}" ${attrs}/></label>`;
  const band=(component,label)=>numberField(`band-${component}`,label,score(component)?.band??"");
  const raw=(component,label)=>`<div class="form-grid raw-score-grid">${`<label>${label} correct<input type="number" name="raw-${component}-correct" min="0" step="1" value="${score(component)?.rawCorrect??""}" /></label><label>${label} total<input type="number" name="raw-${component}-total" min="1" step="1" value="${score(component)?.rawTotal??""}" /></label>`}</div>`;
  return `<section class="panel ielts-form-panel" id="assessment-editor"><div class="panel-header"><div><div class="eyebrow">${record?"EDIT ASSESSMENT":"MANUAL RESULT ENTRY"}</div><h3>${record?`Assessment #${record.id}`:"Record an externally completed activity"}</h3><p class="tiny muted">Use the band displayed by the provider or assessor. Raw correct counts are not converted automatically.</p></div>${record?badge("Editing","warning"):badge("Manual entry","neutral")}</div>
    <form id="ielts-assessment-form">
      <div class="form-grid"><label>Activity date<input type="date" name="assessmentDate" value="${esc(record?.assessmentDate||new Date().toISOString().slice(0,10))}" required /></label><label>Activity type<select id="assessment-type" name="type"><option value="listening" ${type==="listening"?"selected":""}>Listening</option><option value="academic-reading" ${type==="academic-reading"?"selected":""}>Academic Reading</option><option value="writing-task-1" ${type==="writing-task-1"?"selected":""}>Writing Task 1</option><option value="writing-task-2" ${type==="writing-task-2"?"selected":""}>Writing Task 2</option><option value="speaking" ${type==="speaking"?"selected":""}>Speaking</option><option value="full-mock" ${type==="full-mock"?"selected":""}>Full IELTS Academic mock</option></select></label>${field("title","Title",record?.title||"")}${field("provider","Provider",record?.provider||"")}${field("resourceUrl","Resource URL",record?.resourceUrl||"",'type="url" placeholder="https://…"')}${field("bookEdition","Book / edition",record?.bookEdition||"")}${field("testNumber","Test number",record?.testNumber||"")}${field("sectionPart","Section / part / prompt",record?.sectionPart||"")}${field("sourceRef","Additional source reference",record?.sourceRef||"")}${field("evaluator","Evaluator / feedback source",record?.evaluator||"")}<label>Completion state<select name="completionState"><option value="planned" ${record?.completionState==="planned"?"selected":""}>Planned</option><option value="completed" ${!record||record?.completionState==="completed"?"selected":""}>Completed</option><option value="reviewed" ${record?.completionState==="reviewed"?"selected":""}>Reviewed</option></select></label><label>Duration in minutes<input type="number" name="durationMin" min="1" max="600" step="1" value="${record?.durationMin??""}" /></label></div>
      <div data-type-panel="listening" ${type!=="listening"?"hidden":""}><h4>Listening result</h4>${band("listening","Listening band")}${raw("listening","Listening")}</div>
      <div data-type-panel="academic-reading" ${type!=="academic-reading"?"hidden":""}><h4>Academic Reading result</h4>${band("academic-reading","Academic Reading band")}${raw("academic-reading","Academic Reading")}</div>
      <div data-type-panel="writing-task-1" ${type!=="writing-task-1"?"hidden":""}><h4>Writing Task 1 result</h4>${band("writing-task-1","Task 1 band")}${criterionFields("writing-task-1",score("writing-task-1"))}</div>
      <div data-type-panel="writing-task-2" ${type!=="writing-task-2"?"hidden":""}><h4>Writing Task 2 result</h4>${band("writing-task-2","Task 2 band")}${criterionFields("writing-task-2",score("writing-task-2"))}</div>
      <div data-type-panel="speaking" ${type!=="speaking"?"hidden":""}><h4>Speaking result</h4>${band("speaking","Speaking band")}${criterionFields("speaking",score("speaking"))}</div>
      <div data-type-panel="full-mock" ${type!=="full-mock"?"hidden":""}><h4>Full mock component bands</h4><div class="form-grid">${band("listening","Listening band")}${band("academic-reading","Academic Reading band")}${band("writing","Writing band")}${band("speaking","Speaking band")}${band("overall","Overall band")}</div>${raw("listening","Listening")}${raw("academic-reading","Academic Reading")}</div>
      <label>General feedback / notes<textarea name="feedback" rows="3" maxlength="3000">${esc(record?.feedback||"")}</textarea></label>
      <div class="form-actions"><button class="button button-primary" type="submit">${record?"Save assessment changes":"Save IELTS result"}</button>${record?`<button class="button button-quiet" type="button" data-action="ielts-cancel-edit">Cancel edit</button>`:""}</div>
    </form>
  </section>`;
}
function renderIeltsAssessments() {
  const records=state.ieltsAssessments;
  const editing=state.assessmentEditingId?state.ieltsAssessments.find(a=>a.id===state.assessmentEditingId):null;
  return layout("IELTS Assessment Tracker","Manual 0–9 bands and external feedback. These records never mix with SAT scaled scores.",`${pageHeading("IELTS RESULTS","Record the evidence, not a guess.","Enter bands shown by an external assessor or practice provider. Raw correct/total counts are stored as supplied; Rainforce does not convert them.",`${link("/ielts","IELTS overview",'class="button button-quiet"')}`)}
    <div class="ielts-notice"><b>What is stored</b><p>Date, activity type, source/test reference, manual band, optional raw correct/total for Listening and Reading, optional Writing/Speaking criteria, and feedback. Essay bodies, audio, recordings, and automated band predictions are not accepted.</p></div>
    ${renderIeltsAssessmentForm(editing)}
    <section class="panel"><div class="panel-header"><div><div class="eyebrow">HISTORY</div><h3>${records.length} recorded IELTS assessment${records.length===1?"":"s"}</h3></div>${badge("Separate from SAT","neutral")}</div>
      ${records.length?records.map(a=>`<article class="ielts-record"><div class="ielts-record-head"><div><b>${esc(a.title||a.type.replaceAll("-"," ").replace(/\b\w/g,c=>c.toUpperCase()))}</b><small>${esc(a.assessmentDate)} · ${esc(a.provider||"Provider not entered")}${a.bookEdition?` · ${esc(a.bookEdition)}`:""}${a.testNumber?` · Test ${esc(a.testNumber)}`:""}${a.sectionPart?` · ${esc(a.sectionPart)}`:""}${a.sourceRef?` · ${esc(a.sourceRef)}`:""}</small>${a.resourceUrl?`<small>${externalLink(a.resourceUrl,"Open source / activity")}</small>`:""}</div><div class="ielts-record-actions">${badge(a.completionState||"completed",a.completionState==="reviewed"?"success":a.completionState==="planned"?"warning":"neutral")}<button class="button button-quiet" data-action="ielts-edit" data-id="${a.id}">${a.completionState==="planned"?"Enter result":"Edit"}</button><button class="button button-danger" data-action="ielts-delete" data-id="${a.id}">Delete</button></div></div>${a.scores.length?`<div class="ielts-score-grid">${a.scores.map(s=>`<div><span>${esc(s.component.replaceAll("-"," "))}</span><b>${s.band===null?"—":s.band.toFixed(1).replace(/\.0$/," ")}</b>${s.rawCorrect!==null?`<small>${s.rawCorrect}/${s.rawTotal} correct</small>`:""}</div>`).join("")}</div>`:`<p class="muted">Planned activity. Enter the result after completing external practice.</p>`}${a.scores.some(s=>s.criteria.length)?`<div class="ielts-criteria-list">${a.scores.flatMap(s=>s.criteria.map(c=>`<span>${esc(criterionLabels[c.criterion]||c.criterion)}: <b>${c.band.toFixed(1).replace(/\.0$/," ")}</b></span>`)).join("")}</div>`:""}${a.feedback?`<p class="ielts-record-feedback">${esc(a.feedback)}</p>`:""}${a.evaluator?`<small class="muted">Feedback source: ${esc(a.evaluator)}</small>`:""}</article>`).join(""):`${emptyState("No IELTS results recorded","Complete an external practice activity, then enter the displayed band and feedback above.","")}`}
    </section>
  `);
}

function renderResources() {
  const resources=state.data.resources;
  const groups=[...new Set(resources.map(r=>r.kind))];
  return layout("Resources Library","Free-first, skill-mapped resources. External links open only when you click them.",`${pageHeading("RESOURCE HUB","Use the smallest useful resource.","Official questions and Bluebook are the assessment source of truth. Independent videos supplement lessons; paid options remain optional.")}
    ${groups.map(group=>`<section class="resource-group"><div class="domain-heading"><div><div class="eyebrow">RESOURCE TYPE</div><h2>${esc(group)}</h2></div><span>${resources.filter(r=>r.kind===group).length} links</span></div><div class="resource-grid">${resources.filter(r=>r.kind===group).map(r=>`<article class="resource-card"><div class="resource-top">${badge(r.access,r.access.includes("Free")?"success":"neutral")}<span class="tiny muted">${esc(r.kind)}</span></div><h3>${externalLink(r.url,esc(r.name))}</h3><p>${esc(r.supports)}</p><div class="resource-recommendation">${esc(r.recommended)}</div></article>`).join("")}</div></section>`).join("")}
    <div class="resource-footnote"><b>Verification note:</b> Current College Board structure, domain, question-bank, and calculator pages were checked during this build. Learner-supplied playlists and Drive contents were not independently reviewed; the Drive folder could not be opened through available browser access.</div>
  `);
}
function renderDesmos(id) {
  const lessons=state.data.desmos; const active=lessons.find(x=>x.id===id)||lessons[0];
  if(!active) return layout("Desmos Mini-course","",emptyState("No lessons","Desmos lessons are unavailable."));
  return layout("Desmos Mini-course","Learn the graphing calculator from zero, one purposeful skill at a time.",`${pageHeading("CALCULATOR TOOLKIT","Use the graph to reason, not to guess.","Bluebook provides embedded Desmos scientific and graphing modes. The website version below is for learning and rehearsal.",externalLink("https://www.desmos.com/calculator?lang=en","Open Desmos Graphing Calculator"))}
    <div class="desmos-layout"><aside class="desmos-nav">${lessons.map((l,i)=>link(`/desmos/${l.id}`,`<span>${String(i+1).padStart(2,"0")}</span>${esc(l.title.replace(/^\d+\. /,""))}`,`class="desmos-nav-item ${l.id===active.id?"active":""}"`)).join("")}</aside><div class="desmos-content panel"><div class="eyebrow">LESSON ${active.sort_order} / ${lessons.length}</div><h2>${esc(active.title)}</h2><p>${esc(active.body)}</p><div class="desmos-practice"><div class="eyebrow">TRY IT</div><h3>${esc(active.practice)}</h3><a class="button button-secondary" href="https://www.desmos.com/calculator?lang=en" target="_blank" rel="noopener noreferrer">Open calculator ↗</a></div><div class="lesson-foot-nav">${active.sort_order>1?link(`/desmos/${lessons[active.sort_order-2].id}`,"← Previous lesson",'class="text-link"'):""}${active.sort_order<lessons.length?link(`/desmos/${lessons[active.sort_order].id}`,"Next lesson →",'class="text-link"'):link("/practice","Try SAT practice →",'class="text-link"')}</div></div></div>
  `);
}
function renderSettings() {
  const s=state.data.settings;
  return layout("Settings & Data","Local preferences, backup, and recovery. Changes save to SQLite immediately.",`${pageHeading("CONTROL PANEL","Make the system fit the work.","December 26, 2026 is the learner-reported appointment date; the public calendar does not list it as a standard SAT weekend date. Keep it editable.")}
    <div class="settings-grid"><section class="panel settings-panel"><div class="eyebrow">CAMPAIGN</div><h3>Goals and deadline</h3><form id="settings-form"><label>Reported test date<input type="date" name="deadline" value="${esc(s.deadline)}" required /></label><label>Daily focused-hour target<input type="number" name="dailyTargetHours" min="1" max="16" step="0.5" value="${s.daily_target_hours}" /></label><div class="form-grid"><label>Total target score<input type="number" name="targetTotal" min="400" max="1600" step="10" value="${s.target_total}" /></label><label>Reading & Writing target<input type="number" name="targetRW" min="200" max="800" step="10" value="${s.target_rw}" /></label><label>Math target<input type="number" name="targetMath" min="200" max="800" step="10" value="${s.target_math}" /></label></div><p class="tiny muted">Section targets must add up to the total target. Current defaults: 790 R&W + 800 Math = 1,590.</p><button class="button button-primary" type="submit">Save campaign settings</button></form></section>
      <section class="panel settings-panel"><div class="eyebrow">APPEARANCE</div><h3>Reading comfort</h3><form id="appearance-form"><label>Theme<select name="theme"><option value="system" ${s.theme==="system"?"selected":""}>System preference</option><option value="light" ${s.theme==="light"?"selected":""}>Light</option><option value="dark" ${s.theme==="dark"?"selected":""}>Dark</option></select></label><label>Text size<select name="textSize"><option value="comfortable" ${s.text_size==="comfortable"?"selected":""}>Comfortable</option><option value="large" ${s.text_size==="large"?"selected":""}>Large</option></select></label><label>Density<select name="density"><option value="standard" ${s.density==="standard"?"selected":""}>Standard</option><option value="compact" ${s.density==="compact"?"selected":""}>Compact</option></select></label><button class="button button-primary" type="submit">Save appearance</button></form></section>
      <section class="panel settings-panel"><div class="eyebrow">BACKUP & RESTORE</div><h3>Your data stays on this computer.</h3><p>Version 2 backups include SAT progress and all IELTS assessment scores, criteria, resource references, and feedback. Importing a version 2 backup replaces both sets of records. Older version 1 SAT backups remain supported and leave your current IELTS records untouched. Backups stay on this computer.</p><div class="backup-actions"><a class="button button-secondary" href="/api/export" download>Export local backup ↓</a><label class="button button-secondary file-button">Import backup<input id="backup-file" type="file" accept="application/json,.json" hidden /></label></div><div class="local-path"><span>DATABASE LOCATION</span><code>~/.local/share/rainforce/rainforce.sqlite</code></div></section>
      <section class="panel settings-panel warning-panel"><div class="eyebrow">DANGER ZONE</div><h3>Reset study progress</h3><p>Clears task completion, attempts, vocabulary review status, revision queue, SAT mock scores, and IELTS assessment records. Your study plan, lessons, database, and settings remain.</p><form id="reset-form"><label>Type <b>RESET STUDY PROGRESS</b> to confirm<input name="confirm" autocomplete="off" placeholder="Exact confirmation text" required /></label><button class="button button-danger" type="submit">Reset progress</button></form></section></div>
    <div class="privacy-note"><span class="local-dot"></span><div><b>Local-first privacy</b><p>No account, cloud sync, analytics trackers, ad pixels, or third-party runtime services. External resources open only when selected. SQLite is the source of truth; HTML and JavaScript files are not rewritten when you check a task.</p></div></div>
  `);
}

function render() {
  if(!state.data){root.innerHTML=`<div class="boot-screen"><div class="boot-mark">S</div><p>Opening your command center…</p></div>`;return;}
  const path=location.pathname; const parts=path.split("/").filter(Boolean);
  if(path==="/"||path==="/home") root.innerHTML=renderHome();
  else if(path==="/plan") root.innerHTML=renderPlan();
  else if(path==="/math") root.innerHTML=renderSubject("Math");
  else if(path==="/reading") root.innerHTML=renderSubject("Reading & Writing");
  else if((parts[0]==="math"||parts[0]==="reading")&&parts.length>=3) {
    root.innerHTML=renderLayoutLoading(parts[0]==="math"?"Mathematics":"Reading & Writing");
    renderTopicPage(parts[0]==="math"?"Math":"Reading & Writing",parts[2],parts[3]||"foundation").then(html=>{if(location.pathname===path)root.innerHTML=html;});
  }
  else if(path==="/ielts") root.innerHTML=renderIeltsOverview();
  else if(path==="/ielts/assessments") root.innerHTML=renderIeltsAssessments();
  else if(parts[0]==="ielts"&&parts[1]==="mission"&&parts[2]) root.innerHTML=renderIeltsMission(Number(parts[2].match(/(\d+)/)?.[1]));
  else if(parts[0]==="ielts"&&parts[1]&&ieltsModules[parts[1]]) root.innerHTML=renderIeltsModule(parts[1]);
  else if(path==="/vocabulary"||parts[0]==="vocabulary") root.innerHTML=renderVocabulary();
  else if(path==="/practice") root.innerHTML=renderPractice();
  else if(parts[0]==="task"&&parts[1]) root.innerHTML=renderTaskPage(parts[1]);
  else if(path==="/mocks") root.innerHTML=renderMocks();
  else if(path==="/revision") root.innerHTML=renderRevision();
  else if(path==="/analytics") root.innerHTML=renderAnalytics();
  else if(path==="/resources") root.innerHTML=renderResources();
  else if(path==="/desmos"||parts[0]==="desmos") root.innerHTML=renderDesmos(parts[1]);
  else if(path==="/settings") root.innerHTML=renderSettings();
  else root.innerHTML=layout("Page not found","",emptyState("This route does not exist","Return to the command center.",link("/","Go home",'class="button button-primary"')));
  setSave(state.saveStatus);
}
function renderLayoutLoading(title) {return layout(title,"Loading topic…",`<div class="loading-panel">Loading lesson and practice content…</div>`);}

root.addEventListener("click",async (event)=>{
  const linkNode=event.target.closest("a[data-link]");
  if(linkNode){event.preventDefault();go(linkNode.getAttribute("href"));return;}
  const button=event.target.closest("[data-action]"); if(!button)return;
  const action=button.dataset.action;
  try {
    if(action==="theme-toggle") {const v=document.documentElement.dataset.theme;const next=v==="dark"?"light":"dark";await api("/api/settings",{method:"PATCH",body:JSON.stringify({theme:next})});await refresh();render();}
    else if(action==="select-day") {state.selectedDay=Number(button.dataset.day);await api("/api/state/route",{method:"POST",body:JSON.stringify({route:state.route,selectedDay:state.selectedDay})});await refresh(state.selectedDay);render();}
    else if(action==="day-prev"||action==="day-next") {state.selectedDay=Math.max(1,Math.min(19,state.selectedDay+(action==="day-prev"?-1:1)));await api("/api/state/route",{method:"POST",body:JSON.stringify({route:state.route,selectedDay:state.selectedDay})});await refresh(state.selectedDay);render();}
    else if(action==="toggle-task") {const id=button.dataset.id;const task=getTask(id);const result=await api(`/api/tasks/${encodeURIComponent(id)}`,{method:"POST",body:JSON.stringify({completed:!task.completed})});await refresh();render();toast(task.completed?"Mission reopened.":"Mission saved as complete.","success");}
    else if(action==="reveal-vocab") {const id=Number(button.dataset.id);state.revealVocab.has(id)?state.revealVocab.delete(id):state.revealVocab.add(id);render();}
    else if(action==="rate-vocab") {await api("/api/vocabulary/review",{method:"POST",body:JSON.stringify({id:Number(button.dataset.id),rating:button.dataset.rating})});await refresh();render();toast("Review rating saved locally.","success");}
    else if(action==="rate-topic-review") {const result=await api(`/api/revision/${encodeURIComponent(button.dataset.id)}`,{method:"POST",body:JSON.stringify({rating:button.dataset.rating})});await refresh();render();toast(`Topic review saved. Next review in ${result.intervalDays} day(s).`,"success");}
    else if(action==="practice-mode") {state.practiceMode=button.dataset.mode;state.questionList=[];state.feedback=null;state.activeExam=null;state.examResult=null;render();}
    else if(action==="load-practice") {await loadLearning();}
    else if(action==="choose-answer") {if(!state.feedback){state.selectedAnswer=button.dataset.index;render();}}
    else if(action==="hint") {state.hints=Math.min(3,state.hints+1);render();}
    else if(action==="show-solution") {state.showSolution=true;render();}
    else if(action==="submit-learning") {await submitLearning();}
    else if(action==="next-learning") {const current=state.questionList[state.practiceIndex];const rest=state.questionList.slice(state.practiceIndex+1);const previousCorrect=Boolean(state.feedback?.correct);const target=difficultyRank(current)+(previousCorrect?1:-1);rest.sort((a,b)=>{const da=Math.abs(difficultyRank(a)-Math.max(0,Math.min(2,target)));const db=Math.abs(difficultyRank(b)-Math.max(0,Math.min(2,target)));const sameA=!previousCorrect&&a.topic_id===current.topic_id?-.35:0;const sameB=!previousCorrect&&b.topic_id===current.topic_id?-.35:0;return (da+sameA)-(db+sameB);});state.questionList=[...state.questionList.slice(0,state.practiceIndex+1),...rest];state.practiceIndex++;state.selectedAnswer=null;state.feedback=null;state.hints=0;state.showSolution=false;render();}
    else if(action==="start-exam") {await startExam();}
    else if(action==="exam-answer") {const e=state.activeExam;e.answers[e.questions[e.index].id]=Number(button.dataset.index);render();}
    else if(action==="exam-prev") {state.activeExam.index=Math.max(0,state.activeExam.index-1);render();}
    else if(action==="exam-next") {state.activeExam.index=Math.min(state.activeExam.questions.length-1,state.activeExam.index+1);render();}
    else if(action==="exam-jump") {state.activeExam.index=Number(button.dataset.index);render();}
    else if(action==="exam-flag") {const q=state.activeExam.questions[state.activeExam.index];state.activeExam.flagged[q.id]=!state.activeExam.flagged[q.id];render();}
    else if(action==="submit-exam") {await submitExam();}
    else if(action==="review-exam") {state.examResult.review=state.examResult.allReview;render();}
    else if(action==="clear-exam") {state.examResult=null;state.activeExam=null;render();}
    else if(action==="mock-form") {const form=$("#mock-form");form.elements.id.value=button.dataset.id;$("#mock-entry").scrollIntoView({behavior:"smooth"});}
    else if(action==="ielts-edit") {state.assessmentEditingId=Number(button.dataset.id);render();$("#assessment-editor")?.scrollIntoView({behavior:"smooth",block:"start"});}
    else if(action==="ielts-cancel-edit") {state.assessmentEditingId=null;render();}
    else if(action==="ielts-delete") {const id=Number(button.dataset.id);if(confirm("Delete this IELTS assessment record?")){await api(`/api/ielts/assessments/${id}`,{method:"DELETE"});state.assessmentEditingId=null;await refresh();render();toast("IELTS assessment deleted.","success");}}
    else if(action==="review-topic") {const t=topicById(button.dataset.id);go(topicPath(t,"advanced"));}
  } catch(e){setSave("failed");toast(e.message||"Action failed.","error");}
});

root.addEventListener("input",(event)=>{
  if(event.target.id==="spr-answer") {
    state.selectedAnswer=event.target.value;
    const submit=$("[data-action=submit-learning]"); if(submit)submit.disabled=!event.target.value.trim();
  }
  if(event.target.id==="exam-spr-answer"&&state.activeExam) {
    const q=state.activeExam.questions[state.activeExam.index];
    if(event.target.value.trim()) state.activeExam.answers[q.id]=event.target.value.trim(); else delete state.activeExam.answers[q.id];
    const status=$(".exam-progress-row span:nth-child(2)"); if(status)status.textContent=`${Object.keys(state.activeExam.answers).length} answered · ${Object.values(state.activeExam.flagged).filter(Boolean).length} flagged`;
    const dot=$(`.question-map-dot[data-index="${state.activeExam.index}"]`); if(dot)dot.classList.toggle("answered",Boolean(event.target.value.trim()));
  }
});
root.addEventListener("change",async(event)=>{
  if(event.target.id==="practice-subject"){state.questionFilters.subject=event.target.value;}
  if(event.target.id==="practice-domain"){state.questionFilters.domain=event.target.value;}
  if(event.target.id==="practice-difficulty"){state.questionFilters.difficulty=event.target.value;}
  if(event.target.id==="assessment-type") { $$("[data-type-panel]").forEach(panel=>panel.hidden=panel.dataset.typePanel!==event.target.value); }
  if(event.target.id==="analytics-subject"||event.target.id==="analytics-status"||event.target.id.startsWith("attempt-filter-")) filterAnalytics();
  if(event.target.id==="backup-file") {
    const file=event.target.files?.[0];if(!file)return;
    try {
      const data=JSON.parse(await file.text());
      const warning=data.schemaVersion===1
        ?"This older backup restores SAT data and leaves current IELTS assessment records unchanged."
        :"This backup replaces current SAT progress, IELTS assessment history, and settings.";
      if(!confirm(`${warning} Continue?`)){event.target.value="";return;}
      await api("/api/import",{method:"POST",body:JSON.stringify(data)});
      await refresh();render();
      toast(data.schemaVersion===1?"Legacy SAT backup restored; IELTS history was kept.":"SAT + IELTS backup restored.","success");
    } catch(e){toast(`Restore failed: ${e.message}`,"error");setSave("failed");}
    finally {event.target.value="";}
  }
});
function filterAnalytics(){
  const subject=$("#analytics-subject")?.value||"";const status=$("#analytics-status")?.value||"";
  $$(".evidence-row").forEach(row=>{row.hidden=Boolean((subject&&row.dataset.subject!==subject)||(status&&row.dataset.status!==status));});
  const filters={subject:$("#attempt-filter-subject")?.value||"",domain:$("#attempt-filter-domain")?.value||"",topic:$("#attempt-filter-topic")?.value||"",difficulty:$("#attempt-filter-difficulty")?.value||"",mode:$("#attempt-filter-mode")?.value||"",date:$("#attempt-filter-date")?.value||""};
  $$(".attempt-evidence-row").forEach(row=>{row.hidden=Object.entries(filters).some(([key,value])=>value&&row.dataset[key]!==value);});
}

root.addEventListener("submit",async(event)=>{
  const form=event.target;event.preventDefault();
  try {
    if(form.id==="mock-form") {
      const f=new FormData(form);const id=Number(f.get("id"));const result=await api("/api/mock",{method:"POST",body:JSON.stringify({id,rwScore:Number(f.get("rwScore")),mathScore:Number(f.get("mathScore")),notes:f.get("notes")})});await refresh();render();toast(`Official Day ${result.mock.planned_day} result saved: ${result.mock.total_score}/1600.`,"success");
    } else if(form.id==="ielts-assessment-form") {
      const f=new FormData(form);const type=String(f.get("type"));
      const num=(key)=>{const value=f.get(key);return value===null||value===""?null:Number(value);};
      const criteria=(keys)=>keys.map(key=>({criterion:key,band:num(`criterion-${key}`)})).filter(item=>item.band!==null);
      const buildScore=(component,criterionKeys=[])=>({component,band:num(`band-${component}`),rawCorrect:num(`raw-${component}-correct`),rawTotal:num(`raw-${component}-total`),criteria:criteria(criterionKeys)});
      let scores=[];
      if(type==="listening"||type==="academic-reading") scores=[buildScore(type)];
      else if(type==="writing-task-1") scores=[buildScore(type,["task-achievement","coherence-cohesion","lexical-resource","grammatical-range-accuracy"])];
      else if(type==="writing-task-2") scores=[buildScore(type,["task-response","coherence-cohesion","lexical-resource","grammatical-range-accuracy"])];
      else if(type==="speaking") scores=[buildScore(type,["fluency-coherence","lexical-resource","grammatical-range-accuracy","pronunciation"])];
      else scores=[buildScore("listening"),buildScore("academic-reading"),buildScore("writing"),buildScore("speaking"),buildScore("overall")];
      const payload={assessmentDate:f.get("assessmentDate"),type,title:f.get("title"),provider:f.get("provider"),resourceUrl:f.get("resourceUrl"),bookEdition:f.get("bookEdition"),testNumber:f.get("testNumber"),sectionPart:f.get("sectionPart"),sourceRef:f.get("sourceRef"),evaluator:f.get("evaluator"),completionState:f.get("completionState"),durationMin:num("durationMin"),feedback:f.get("feedback"),scores:f.get("completionState")==="planned"?[]:scores};
      const editingId=state.assessmentEditingId;
      await api(editingId?`/api/ielts/assessments/${editingId}`:"/api/ielts/assessments",{method:editingId?"PUT":"POST",body:JSON.stringify(payload)});
      state.assessmentEditingId=null;await refresh();render();toast(editingId?"IELTS assessment updated.":"IELTS assessment saved.","success");
    } else if(form.id==="settings-form") {
      const f=new FormData(form);const rw=Number(f.get("targetRW")),math=Number(f.get("targetMath")),total=Number(f.get("targetTotal"));
      await api("/api/settings",{method:"PATCH",body:JSON.stringify({deadline:f.get("deadline"),dailyTargetHours:Number(f.get("dailyTargetHours")),targetTotal:total,targetRW:rw,targetMath:math})});await refresh();render();toast("Campaign settings saved.","success");
    } else if(form.id==="appearance-form") {
      const f=new FormData(form);await api("/api/settings",{method:"PATCH",body:JSON.stringify({theme:f.get("theme"),textSize:f.get("textSize"),density:f.get("density")})});await refresh();render();toast("Appearance saved.","success");
    } else if(form.id==="reset-form") {
      const confirmText=new FormData(form).get("confirm");await api("/api/reset",{method:"POST",body:JSON.stringify({confirm:confirmText})});await refresh();render();toast("Study progress has been reset.","success");
    }
  } catch(e){setSave("failed");toast(e.message||"Could not save.","error");}
});

async function loadLearning() {
  const params=new URLSearchParams(location.search);const topic=params.get("topic");const filters={...state.questionFilters};if(topic)filters.topic=topic;
  const list=await loadQuestionSet(filters);if(!list.length){toast("No questions match these filters.","error");return;}
  state.questionList=shuffle(list).sort((a,b)=>difficultyRank(a)-difficultyRank(b)).slice(0,Math.min(8,list.length));state.practiceIndex=0;state.selectedAnswer=null;state.feedback=null;state.hints=0;state.showSolution=false;state.practiceMode="learning";render();
}
async function submitLearning() {
  const q=state.questionList[state.practiceIndex];if(state.selectedAnswer===null)return;
  setSave("saving");const result=await api("/api/practice/attempt",{method:"POST",body:JSON.stringify({questionId:q.id,selectedAnswer:state.selectedAnswer,mode:"learning",timeMs:0})});state.feedback=result;await refresh();render();toast(result.correct?"Answer recorded: correct.":"Answer recorded. Review the reasoning.",result.correct?"success":"info");
}
async function startExam() {
  const subject=$("input[name='exam-section']:checked")?.value||"Reading & Writing";
  const questions=await loadQuestionSet({subject});const needed=subject==="Math"?22:27;
  if(questions.length<needed){toast(`Only ${questions.length} unique questions are available; ${needed} are required for this module.`,"error");return;}
  let selected;
  if(subject==="Math") {
    const quotas={"Algebra":7,"Advanced Math":7,"Problem-Solving and Data Analysis":4,"Geometry and Trigonometry":4};
    selected=Object.entries(quotas).flatMap(([domain,count])=>shuffle(questions.filter(q=>q.domain===domain)).slice(0,count));
    const selectedIds=new Set(selected.map(q=>q.id));
    if(selected.length<needed) selected.push(...shuffle(questions.filter(q=>!selectedIds.has(q.id))).slice(0,needed-selected.length));
    selected=shuffle(selected).slice(0,needed);
  } else selected=shuffle(questions).slice(0,needed);
  state.activeExam={subject,module:1,minutes:subject==="Math"?35:32,endsAt:Date.now()+(subject==="Math"?35:32)*60000,questions:selected,index:0,answers:{},flagged:{}};
  state.examResult=null;render();startExamClock();
}
let examClock=null;
function startExamClock(){clearInterval(examClock);examClock=setInterval(()=>{if(!state.activeExam){clearInterval(examClock);return;}if(Date.now()>=state.activeExam.endsAt){submitExam(true).catch(e=>toast(e.message,"error"));return;}if($(".exam-clock")){const left=Math.max(0,state.activeExam.endsAt-Date.now());$(".exam-clock b").textContent=`${String(Math.floor(left/60000)).padStart(2,"0")}:${String(Math.floor(left%60000/1000)).padStart(2,"0")}`;$(".exam-clock").classList.toggle("urgent",left<300000);}},1000);}
async function submitExam(timedOut=false) {
  const e=state.activeExam;if(!e)return;
  clearInterval(examClock);let correct=0;const resultsById={};const answers=Object.entries(e.answers);
  for(const [questionId,selected] of answers){
    const result=await api("/api/practice/attempt",{method:"POST",body:JSON.stringify({questionId,selectedAnswer:String(selected),mode:"exam",timeMs:0})});resultsById[questionId]=result;if(result.correct)correct++;
  }
  const answered=answers.length;const flagged=Object.values(e.flagged).filter(Boolean).length;
  state.examResult={subject:e.subject,module:e.module,correct,total:e.questions.length,answered,flagged,allReview:e.questions.map(q=>{const selected=e.answers[q.id]??null;const result=resultsById[q.id];return {...q,selected,correct:Boolean(result?.correct),correctAnswer:result?.correctAnswer??(q.question_type==="spr"?q.choices[0]:q.choices[q.answer_index])};})};
  state.activeExam=null;await refresh();render();toast(timedOut?"Time expired. Recorded answers were submitted.":"Module submitted. Results are saved locally.","success");
}

(async()=>{
  try {
    await refresh();
    if(state.data){state.route=state.data.state.last_route||"/";state.selectedDay=Number(state.data.state.selected_day)||state.data.todayDay||2;
      // A fresh visit to / restores the last meaningful page, while an explicit URL always wins.
      if(location.pathname==="/"&&state.route!=="/"){history.replaceState({},"",state.route);}
      if(location.pathname!=="/"||state.route==="/")state.route=location.pathname+location.search;
      render();
      saveRoute();
      if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
      if(location.pathname==="/practice"&&new URLSearchParams(location.search).has("topic")){state.practiceMode="learning";loadLearning().catch(e=>toast(e.message,"error"));}
    }
  } catch(e){root.innerHTML=`<div class="boot-error"><h1>Could not open the local study database</h1><p>${esc(e.message)}</p><p>Start the local service again and check the README recovery steps.</p></div>`;}
})();
