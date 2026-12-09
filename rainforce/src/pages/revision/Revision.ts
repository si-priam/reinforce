// Revision hub, vocabulary deck (search + pagination + flashcards + SRS
// three-button rating), mistake library with re-quiz. All state is
// module-level signals; data goes through cachedSignal keys.
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { navigate } from "../../router.ts";
import { Card, Button, Badge, Icon, Skeleton, EmptyState, StatCard, Pagination, SearchInput, Table, STATUS_VARIANT } from "../../ui/index.ts";
import { apiGet, apiPost } from "../../api/client.ts";
import { toast } from "../../ui/index.ts";
import { fmtDate, cachedSignal, refreshKey } from "../../lib/hooks.ts";
import { markSaving, markSaved, markFailed } from "../../state/store.ts";

export function RevisionPage() {
  const s = cachedSignal("revision-hub", async (sg: any) => { sg.value = { loading: false, data: await apiGet("/api/revision/queue"), error: null }; });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  const rate = async (topicId: string, rating: string) => {
    markSaving();
    try { await apiPost("/api/revision/" + topicId, { rating }); markSaved(); toast("Topic rated " + rating); refreshKey("revision-hub"); } catch { markFailed(); }
  };
  return html`<div class="stack" style=${"gap:24px"}>
    <div class="page-head"><div><span class="kicker">Spaced repetition</span><h1 style=${"font-size:24px"}>Revision</h1>
      <p class="muted small" style=${"max-width:640px"}>Due topics and vocabulary in one hub. Ratings use the same three buttons as the calendar; intervals adapt (SM-2-lite).</p></div>
      <div class="actions"><${Button} icon="letter" onClick=${() => navigate("/revision/vocabulary?due=true")}>Vocabulary deck<//><${Button} icon="warn" onClick=${() => navigate("/revision/mistakes")}>Mistake library<//></div></div>
    <div class="grid-3">
      <${StatCard} label="Topics due" value=${d.dueTopics.length} icon="refresh" />
      <${StatCard} label="Words due" value=${d.vocabDue} icon="letter" />
      <${StatCard} label="Upcoming topics" value=${d.upcomingTopics.length} icon="calendar" />
    </div>
    <${Card}><span class="kicker">Due now</span><h3>Topic rating</h3>
      ${d.dueTopics.length === 0 ? EmptyState({ icon: "check", title: "Nothing due", body: "Complete lessons and attempts to enroll topics in the queue." }) : html`<div class="stack" style=${"margin-top:8px;gap:10px"}>
        ${d.dueTopics.map((t: any) => html`<div class="task-row">
          <div style=${"flex:1;min-width:0"}><div class="task-title">${t.title}</div><div class="xs muted">${t.subject} · ${t.domain} · interval ${t.interval_days}d</div></div>
          <div class="row">${Badge({ variant: t.difficulty === "needs-work" ? "danger" : t.difficulty === "uncertain" ? "warning" : "", children: t.difficulty })}
            ${["known", "unsure", "missed"].map((r: string) => Button({ size: "sm", variant: r === "known" ? "primary" : r === "missed" ? "danger" : "subtle", children: r === "known" ? "Known" : r === "unsure" ? "Unsure" : "Missed", onClick: () => rate(t.topic_id, r) }))}
          </div>
        </div>`)}
      </div>`}
    <//>
  </div>`;
}

// ---------------------------------------------------------------- vocabulary
const query = signal({ q: "", day: "", status: "", due: new URLSearchParams(location.search).get("due") || "", page: 1, pageSize: 25 });
const flash = signal<any>(null);
const key = () => `vocab:${query.value.q}:${query.value.day}:${query.value.status}:${query.value.due}:${query.value.page}:${query.value.pageSize}`;
const load = () => refreshKey(key());

export function VocabularyPage() {
  const s = cachedSignal(key(), async (sg: any) => {
    const params = new URLSearchParams();
    if (query.value.q) params.set("q", query.value.q);
    if (query.value.day) params.set("day", query.value.day);
    if (query.value.status) params.set("status", query.value.status);
    if (query.value.due) params.set("due", query.value.due);
    params.set("page", String(query.value.page));
    params.set("pageSize", String(query.value.pageSize));
    sg.value = { loading: false, data: await apiGet("/api/revision/vocabulary?" + params), error: null };
  });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  const rate = async (id: number, rating: string) => {
    markSaving();
    try {
      const res = await apiPost<any>("/api/vocabulary/review", { id, rating });
      markSaved(); toast("Next review in " + res.srs.intervalDays + "d (ease " + res.srs.ease + ")");
      if (flash.value) flash.value = { ...flash.value, res: res.srs };
      load();
    } catch { markFailed(); }
  };
  return html`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Vocabulary</span></nav>
    <div class="page-head"><div><span class="kicker">380-word academic deck</span><h1 style=${"font-size:24px"}>Vocabulary</h1></div>
      <div class="actions">${d.items?.some((w: any) => w.next_review && w.next_review <= new Date().toISOString()) ? Button({ variant: "primary", icon: "refresh", children: "Flashcards: due set", onClick: () => { flash.value = { list: d.items.filter((w: any) => w.next_review && w.next_review <= new Date().toISOString()), i: 0, flipped: false }; } }) : null}</div></div>
    <div class="row" style=${"gap:12px;align-items:end;flex-wrap:wrap"}>
      <${SearchInput} value=${query.value.q} onInput=${(q: string) => { query.value = { ...query.value, q, page: 1 }; load(); }} placeholder="Search words, definitions, examples… (FTS)" style=${"min-width:260px;flex:1"} />
      <select class="select" style=${"max-width:140px"} value=${query.value.day} onChange=${(e: any) => { query.value = { ...query.value, day: e.target.value, page: 1 }; load(); }} aria-label="Day filter">
        <option value="">Any day</option>${Array.from({ length: 19 }, (_, i) => html`<option value=${String(i + 1)}>Day ${i + 1}</option>`)}
      </select>
      <select class="select" style=${"max-width:160px"} value=${query.value.status} onChange=${(e: any) => { query.value = { ...query.value, status: e.target.value, page: 1 }; load(); }} aria-label="Status filter">
        <option value="">Any status</option><option value="new">New</option><option value="learned">Learned</option><option value="uncertain">Uncertain</option><option value="missed">Missed</option>
      </select>
      <${Button} icon="refresh" variant=${query.value.due ? "primary" : "ghost"} onClick=${() => { query.value = { ...query.value, due: query.value.due ? "" : "true", page: 1 }; load(); }}>Due only<//>
    </div>
    ${d.fts ? html`<span class="xs muted">Search mode: ${d.fts}</span>` : null}
    ${flash.value ? Flashcard(flash, rate) : html`
    <${Table} columns=${[
      { key: "word", title: "Word", render: (r: any) => html`<b>${r.word}</b>` },
      { key: "definition", title: "Definition" },
      { key: "day_num", title: "Day" },
      { key: "status", title: "Status", render: (r: any) => Badge({ variant: STATUS_VARIANT[r.status] || "", children: r.status }) },
      { key: "next_review", title: "Next review", render: (r: any) => html`<span class="xs muted">${r.next_review ? fmtDate(r.next_review) : "—"}</span>` },
      { key: "ease", title: "Ease", render: (r: any) => html`<span class="num xs">${r.ease ?? 2.5}</span>` },
    ]} rows=${d.items} rowKey="id" empty=${EmptyState({ title: "No words match", body: "Adjust the search or filters." })} />
    <${Pagination} page=${d.page} pages=${d.pages} total=${d.total} onPage=${(p: number) => { query.value = { ...query.value, page: p }; load(); }} />`}
  </div>`;
}

function Flashcard(flash: any, rate: (id: number, r: string) => void) {
  const f = flash.value;
  const card = f.list[f.i];
  if (!card) return html`<div>${EmptyState({ icon: "check", title: "Deck done", body: "All due words reviewed.", action: Button({ children: "Close", onClick: () => (flash.value = null) }) })}</div>`;
  return html`<div class="stack" style=${"gap:12px"}>
    <div class=${"flashcard " + (f.flipped ? "flipped" : "")} role="button" tabIndex="0" aria-label="Vocabulary card — press to flip" onClick=${() => (flash.value = { ...f, flipped: !f.flipped })}>
      <div class="word">${card.word}</div>
      <div class="def"><p>${card.definition}</p><p class="xs muted">${card.example}</p></div>
      <span class="xs muted">${f.flipped ? "Grade yourself below" : "Tap to reveal"}</span>
    </div>
    <div class="row" style=${"justify-content:center;gap:12px"}>
      <${Button} variant="danger" icon="x" onClick=${() => { rate(card.id, "missed"); flash.value = { ...f, i: Math.min(f.i + 1, f.list.length - 1), flipped: false }; }}>Missed<//>
      <${Button} icon="warn" onClick=${() => { rate(card.id, "unsure"); flash.value = { ...f, i: Math.min(f.i + 1, f.list.length - 1), flipped: false }; }}>Unsure<//>
      <${Button} variant="primary" icon="check" onClick=${() => { rate(card.id, "known"); flash.value = { ...f, i: Math.min(f.i + 1, f.list.length - 1), flipped: false }; }}>Known<//>
    </div>
    <div class="row xs muted" style=${"justify-content:center"}>${f.i + 1} / ${f.list.length} in the due set</div>
  </div>`;
}

// ------------------------------------------------------------------- mistakes
const mQuery = signal({ mode: "", page: 1, pageSize: 25 });
const mDrawer = signal<any>(null);
const mKey = () => `mistakes:${mQuery.value.mode}:${mQuery.value.page}:${mQuery.value.pageSize}`;
const mLoad = () => refreshKey(mKey());

export function MistakesPage() {
  const s = cachedSignal(mKey(), async (sg: any) => {
    const params = new URLSearchParams();
    if (mQuery.value.mode) params.set("mode", mQuery.value.mode);
    params.set("page", String(mQuery.value.page));
    params.set("pageSize", String(mQuery.value.pageSize));
    sg.value = { loading: false, data: await apiGet("/api/practice/mistakes?" + params), error: null };
  });
  const tribunal = cachedSignal("tribunal:now", async (sg: any) => {
    sg.value = { loading: false, data: await apiGet("/api/errors/tribunal"), error: null };
  });
  if (s.value.loading) return Skeleton({ lines: 6 });
  const d = s.value.data;
  const t = tribunal.value.data;
  const requiz = async () => {
    const ids = (d.items || []).filter((i: any) => i.kind === "attempt").map((i: any) => i.questionId);
    if (!ids.length) return toast("No question mistakes to re-quiz", "err");
    try {
      const res = await apiPost<any>("/api/practice/sessions", { mode: "learning", questionIds: ids.slice(0, 40) });
      navigate("/practice/session/" + res.sessionId);
    } catch {}
  };
  return html`<div class="stack" style=${"gap:16px"}>
    <nav class="crumbs"><a href="/revision">Revision</a><span class="sep">/</span><span>Mistake library</span></nav>
    <div class="page-head"><div><span class="kicker">Wrong or low-confidence</span><h1 style=${"font-size:24px"}>Mistake library · Error tribunal</h1></div>
      <div class="actions"><${Button} variant="primary" icon="refresh" onClick=${requiz}>Re-quiz these<//></div></div>

    ${t ? ErrorTribunal({ t, reload: () => { refreshKey("tribunal:now"); refreshKey(mKey()); } }) : Skeleton({ lines: 3 })}

    ${d.total === 0 ? EmptyState({ icon: "check", title: "No mistakes recorded yet", body: "Wrong answers, unsure and guessed attempts, plus missed vocabulary will collect here." }) : html`
    <${Table} columns=${[
      { key: "kind", title: "Type", render: (r: any) => Badge({ variant: r.kind === "attempt" ? "danger" : "warning", children: r.kind }) },
      { key: "stem", title: "Item", render: (r: any) => r.kind === "attempt" ? html`<button class="small" style=${"text-align:left;cursor:pointer;font:inherit;border:0;background:none;color:var(--ink)"} onClick=${() => (mDrawer.value = r)}>${r.stem.slice(0, 90)}…</button>` : html`<b>${r.word}</b> — ${r.definition.slice(0, 80)}…` },
      { key: "chosen", title: "Chosen / status", render: (r: any) => r.kind === "attempt" ? html`<span class="mono xs">${r.selectedAnswer}</span>` : Badge({ children: r.status }) },
      { key: "topic", title: "Topic / mode", render: (r: any) => html`<span class="xs muted">${r.kind === "attempt" ? r.topicTitle + " · " + r.mode : "vocabulary"}</span>` },
      { key: "created", title: "When", render: (r: any) => html`<span class="xs muted">${r.createdAt ? fmtDate(r.createdAt) : "—"}</span>` },
    ]} rows=${d.items} rowKey=${(r: any) => (r.kind === "attempt" ? "a" + r.attemptId : "v" + r.wordId)} />
    <${Pagination} page=${d.page} pages=${d.pages} total=${d.total} onPage=${(p: number) => { mQuery.value = { ...mQuery.value, page: p }; mLoad(); }} />`}
    ${mDrawer.value ? MistakeDrawer(mDrawer) : null}
  </div>`;
}

const CATEGORIES: [string, string][] = [["concept", "Concept"], ["trap", "Trap"], ["careless", "Careless"], ["pace", "Pace"], ["knowledge-gap", "Knowledge gap"]];

// The daily tribunal: classify every miss, write the one-line lesson, re-quiz
// on the ladder, and clear errors only after two consecutive clean re-quizzes.
function ErrorTribunal({ t, reload }: { t: any; reload: () => void }) {
  const stats = t.stats || { total: 0, open: 0, cleared: 0, unclassified: 0, dueNow: 0, clearRate: null };
  const save = async (id: number, form: FormData) => {
    const body: any = {};
    const category = form.get("category");
    if (category) body.category = category;
    if (form.get("missedClue")) body.missedClue = form.get("missedClue");
    if (form.get("correctReasoning")) body.correctReasoning = form.get("correctReasoning");
    if (form.get("lesson")) body.lesson = form.get("lesson");
    try { await apiPost(`/api/errors/${id}/classify`, body); toast("Saved."); reload(); } catch {}
  };
  const requiz = async (id: number, correct: boolean) => {
    try { const r = await apiPost<any>(`/api/errors/${id}/requiz`, { correct }); toast(r.note || "Recorded."); reload(); } catch {}
  };
  return html`<${Card}>
    <div class="card-header"><div><span class="kicker">Error tribunal</span><h3>Open errors: ${stats.open}</h3></div>
      <div class="row" style=${"gap:8px"}>
        <${Badge} variant=${stats.clearRate !== null && stats.clearRate >= 50 ? "success" : ""}>clear rate ${stats.clearRate ?? "—"}%<//>
        ${stats.unclassified ? Badge({ variant: "warning", children: stats.unclassified + " unclassified" }) : null}
      </div></div>
    <div class="card-body stack">
      <p class="xs muted" style=${"margin:0"}>${t.note || ""} Due now: ${stats.dueNow}. Every miss needs one category, the missed clue, and a one-line lesson ("When I see X, I will Y").</p>
      ${(t.queue || []).length === 0 ? html`<div class="banner info">${stats.open > 0 ? "Nothing is due on the ladder right now — re-quizzes return on their spaced rungs." : "The open-error queue is empty. New misses appear here automatically."}</div>` : null}
      ${(t.queue || []).map((e: any) => html`
        <div class="stack" style=${"gap:8px;padding:10px;border:1px solid var(--line);border-radius:10px"}>
          <div class="spread">
            <div class="small"><b>${e.kind === "vocabulary" ? "Vocabulary: " + e.vocabWord : (e.questionStem || "").slice(0, 100)}</b></div>
            <div class="row" style=${"gap:6px"}>${e.confidence ? Badge({ variant: e.confidence === "sure" ? "danger" : "", children: "confident-wrong" }) : null}${e.cleanStreak ? Badge({ variant: "success", children: e.cleanStreak + " clean" }) : null}</div>
          </div>
          ${e.topicTitle ? html`<div class="xs muted">${e.topicTitle} · entered ${fmtDate(e.createdAt)}</div>` : null}
          ${e.category ? html`<div class="xs">Category: <b>${e.category}</b>${e.lesson ? " · " + e.lesson : ""}</div>` : html`
            <form class="stack" style=${"gap:6px"} onSubmit=${(ev: any) => { ev.preventDefault(); save(e.id, new FormData(ev.target)); }}>
              <div class="grid-3">
                <select class="input" name="category" aria-label="Error category">${CATEGORIES.map(([k, v]) => html`<option value=${k}>${v}</option>`)}</select>
                <input class="input" name="missedClue" placeholder="Missed clue (30-second capture)" aria-label="Missed clue" />
                <input class="input" name="lesson" placeholder="When I see X, I will Y" aria-label="One-line lesson" />
              </div>
              <div><${Button} size="sm" type="submit">Save classification<//></div>
            </form>`}
          <div class="row" style=${"gap:8px"}>
            <${Button} size="sm" variant="primary" icon="check" onClick=${() => requiz(e.id, true)}>Re-quiz: I got it right<//>
            <${Button} size="sm" variant="danger" icon="x" onClick=${() => requiz(e.id, false)}>Re-quiz: I got it wrong<//>
            <span class="xs muted">ladder rung ${e.ladderStep + 1} · next due ${fmtDate(e.nextDue)}</span>
          </div>
        </div>`)}
      ${(t.openAll || []).length > (t.queue || []).length ? html`<p class="xs muted" style=${"margin:0"}>${(t.openAll || []).length - (t.queue || []).length} more open error(s) waiting on future rungs.</p>` : null}
    </div>
  <//>`;
}

function MistakeDrawer(drawer: any) {
  const r = drawer.value;
  const correctAnswer = r.answerIndex !== undefined ? r.answerIndex : "?";
  return html`<div class="drawer-scrim" onClick=${() => (drawer.value = null)} role="presentation"></div>
  <aside class="drawer" role="dialog" aria-label="Question review">
    <div class="drawer-head"><h3>Question review</h3><button class="icon-btn" aria-label="Close" onClick=${() => (drawer.value = null)}>${Icon({ name: "x", size: 16 })}</button></div>
    <div class="drawer-body stack">
      <p class="small">${r.stem}</p>
      ${r.choices?.length ? html`<div class="stack" style=${"gap:6px"}>${r.choices.map((c: string, i: number) => html`<div class=${["choice", i === Number(correctAnswer) ? "correct" : "", String(i) === r.selectedAnswer ? "wrong" : ""].join(" ")} style=${"cursor:default"}><b class="num">${String.fromCharCode(65 + i)}</b><span>${c}</span></div>`)}</div>` : html`<p><b>Correct answer:</b> <span class="mono">${correctAnswer}</span> — you wrote <span class="mono">${r.selectedAnswer}</span></p>`}
      ${r.explanation ? html`<div class="banner info">${Icon({ name: "info", size: 16 })}${r.explanation}</div>` : null}
      <${Button} icon="brain" onClick=${() => navigate("/practice?topic=" + r.topicId)}>Practice this topic<//>
    </div>
  </aside>`;
}
