// The single source of truth wiring domain handlers to paths. Static paths
// are registered before parametrized siblings; unknown /api/* is 404 JSON.
import { json, err, parseBody, now } from "./http/respond.ts";
import { Router } from "./http/router.ts";
import { resolveLegacyPath } from "../src/shared/redirects.ts";
import * as plan from "./domain/plan.ts";
import * as learning from "./domain/learning.ts";
import * as practice from "./domain/practice.ts";
import * as sessions from "./domain/sessions.ts";
import * as revision from "./domain/revision.ts";
import * as analytics from "./domain/analytics.ts";
import * as ielts from "./domain/ielts.ts";
import * as resources from "./domain/resources.ts";
import * as backup from "./domain/backup.ts";
import * as dual from "./domain/dual.ts";
import * as errors from "./domain/errors.ts";
import { applyLessonCompletion } from "./domain/learning.ts";
import { ftsAvailable } from "./db/migrations.ts";

const isCalendarDate = (value: any) => {
  if (typeof value !== "string" || value.length !== 10 || value[4] !== "-" || value[7] !== "-") return false;
  const digits = value.slice(0, 4) + value.slice(5, 7) + value.slice(8, 10);
  if ([...digits].some((ch) => ch < "0" || ch > "9")) return false;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
};

export function buildRouter(db: any, dbPath: string) {
  const r = new Router();

  // ---- health + shell ------------------------------------------------------
  r.route("GET", "/api/health", () => json({ ok: true, host: "127.0.0.1", dbPath, runtime: "bun",
    topicCount: Number((db.prepare("SELECT COUNT(*) AS n FROM topics").get() as any).n || 0),
    questionCount: Number((db.prepare("SELECT COUNT(*) AS n FROM questions").get() as any).n || 0),
    vocabularyCount: Number((db.prepare("SELECT COUNT(*) AS n FROM vocabulary").get() as any).n || 0) }));
  r.route("GET", "/api/bootstrap", () => json(plan.bootstrap(db)));
  r.route("GET", "/api/counters", () => json(plan.counters(db)));

  // ---- plan ----------------------------------------------------------------
  r.route("GET", "/api/plan", () => json({ days: plan.planDays(db), todayDay: plan.currentDay(db), campaignStart: plan.campaignStart(db) }));
  r.route("GET", "/api/plan/day/:n", (ctx) => {
    const detail = plan.planDayDetail(db, Number(ctx.params.n));
    if (!detail) return err("Day not found.", 404);
    return json(detail);
  });

  // ---- SAT workspace -------------------------------------------------------
  r.route("GET", "/api/sat/overview", () => json(learning.satOverview(db)));
  r.route("GET", "/api/sat/topics", (ctx) => json({ topics: learning.topicCards(db, ctx.url.searchParams.get("subject") || undefined) }));
  r.route("GET", "/api/sat/progress", () => json(learning.satProgress(db)));
  r.route("GET", "/api/sat/topic/:id", (ctx) => {
    const t = learning.getTopic(db, ctx.params.id);
    if (!t) return err("Topic not found.", 404);
    return json(t);
  });
  r.route("GET", "/api/sat/desmos", () => json({ lessons: resources.desmosLessons(db) }));
  r.route("GET", "/api/sat/desmos/:id", (ctx) => {
    const lesson = resources.desmosLesson(db, ctx.params.id);
    if (!lesson) return err("Desmos lesson not found.", 404);
    return json({ lesson });
  });

  // ---- learning -----------------------------------------------------------
  r.route("POST", "/api/lessons/:key/read", (ctx) => {
    const result = learning.markLessonRead(db, ctx.params.key);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });

  // ---- practice + sessions + mistakes -------------------------------------
  r.route("GET", "/api/questions", (ctx) => json(practice.questionsList(db, ctx.url)));
  r.route("POST", "/api/practice/attempt", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = practice.recordAttempt(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/practice/sessions", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = sessions.createSession(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result, 201);
  });
  r.route("GET", "/api/practice/sessions/:id", (ctx) => {
    const result = sessions.getSession(db, Number(ctx.params.id));
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/practice/sessions/:id/attempt", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = sessions.sessionAttempt(db, Number(ctx.params.id), body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/practice/sessions/:id/finish", (ctx) => {
    const result = sessions.finishSession(db, Number(ctx.params.id));
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/practice/mistakes", (ctx) => json(practice.mistakesFeed(db, ctx.url)));

  // ---- revision -----------------------------------------------------------
  r.route("GET", "/api/revision/queue", () => json(revision.revisionQueue(db)));
  r.route("GET", "/api/revision/vocabulary", (ctx) => json(revision.vocabularyDeck(db, ctx.url)));
  r.route("POST", "/api/revision/vocabulary/review", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = revision.reviewVocab(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/revision/:topicId", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = revision.rateTopic(db, ctx.params.topicId, String(body.rating || ""));
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });

  // ---- vocabulary (legacy contract kept) ----------------------------------
  r.route("GET", "/api/vocabulary", (ctx) => json(revision.vocabularyDay(db, ctx.url)));
  r.route("POST", "/api/vocabulary/review", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = revision.reviewVocab(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });

  // ---- analytics ----------------------------------------------------------
  r.route("GET", "/api/analytics", () => json(analytics.legacyAnalytics(db)));
  r.route("GET", "/api/analytics/summary", () => json(analytics.summary(db)));
  r.route("GET", "/api/analytics/trend", () => json(analytics.trend(db)));
  r.route("GET", "/api/analytics/domains", () => json(analytics.domains(db)));
  r.route("GET", "/api/analytics/weakness", () => json(analytics.weakness(db)));
  r.route("GET", "/api/analytics/pace", () => json(analytics.pace(db)));
  r.route("GET", "/api/analytics/history", (ctx) => json(analytics.history(db, ctx.url)));
  r.route("GET", "/api/analytics/mocks", () => json(analytics.mocks(db)));

  // ---- IELTS --------------------------------------------------------------
  r.route("GET", "/api/ielts/overview", () => json(ielts.ieltsOverview(db)));
  r.route("GET", "/api/ielts/progress", () => json(ielts.ieltsProgress(db)));
  r.route("GET", "/api/ielts/statics", () => json(ielts.ieltsStatic()));
  r.route("GET", "/api/ielts/assessments", () => json({ assessments: ielts.listAssessments(db) }));
  r.route("POST", "/api/ielts/assessments", async (ctx) => {
    const body = await parseBody(ctx.req);
    const validation = ielts.validatePayload(body);
    if (validation) return err(validation);
    const id = ielts.saveAssessment(db, body);
    return json({ ok: true, assessment: ielts.listAssessments(db).find((item:any)=>item.id===id) }, 201);
  });
  r.route("PUT", "/api/ielts/assessments/:id", async (ctx) => {
    const id = Number(ctx.params.id);
    if (!Number.isInteger(id) || id < 1) return err("Assessment ID is invalid.");
    if (!db.prepare("SELECT id FROM ielts_assessments WHERE id=?", ).get(id)) return err("IELTS assessment not found.", 404);
    const body = await parseBody(ctx.req);
    const validation = ielts.validatePayload(body);
    if (validation) return err(validation);
    ielts.saveAssessment(db, body, id);
    return json({ ok: true, assessment: ielts.listAssessments(db).find((item:any)=>item.id===id) });
  });
  r.route("DELETE", "/api/ielts/assessments/:id", (ctx) => {
    const id = Number(ctx.params.id);
    if (!Number.isInteger(id) || id < 1) return err("Assessment ID is invalid.");
    if (!db.prepare("SELECT id FROM ielts_assessments WHERE id=?", ).get(id)) return err("IELTS assessment not found.", 404);
    ielts.deleteAssessment(db, id);
    return json({ ok: true });
  });

  // ---- dual outcome (2.1) --------------------------------------------------
  r.route("GET", "/api/dual/overview", () => json(dual.dualOverview(db)));
  r.route("GET", "/api/dual/baseline", () => json({ baseline: dual.getBaseline(db) }));
  r.route("PUT", "/api/dual/baseline", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = dual.putBaseline(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/dual/shared-skills", () => json({ skills: dual.sharedSkills(db) }));
  r.route("GET", "/api/dual/practice-log", (ctx) => json(dual.practiceLogs(db, ctx.url)));
  r.route("POST", "/api/dual/practice-log", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = dual.addPracticeLog(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result, 201);
  });
  r.route("DELETE", "/api/dual/practice-log/:id", (ctx) => {
    const id = Number(ctx.params.id);
    if (!Number.isInteger(id) || id < 1) return err("Practice log id is invalid.");
    const result = dual.deletePracticeLog(db, id);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/dual/volume", () => json(dual.volumeLedger(db)));
  r.route("GET", "/api/dual/gates", () => json(dual.gates(db)));
  r.route("POST", "/api/dual/contingency", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = dual.activateContingency(db, String(body?.code || ""));
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/dual/verdict", () => json(dual.verdict(db)));

  // ---- error log v2 (2.1) --------------------------------------------------
  r.route("GET", "/api/errors", (ctx) => json(errors.listErrors(db, ctx.url)));
  r.route("POST", "/api/errors/:id/classify", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = errors.classifyError(db, Number(ctx.params.id), body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/errors/tribunal", () => json(errors.tribunal(db)));
  r.route("GET", "/api/errors/:id/card", (ctx) => {
    const result = errors.requizCard(db, Number(ctx.params.id));
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/errors/:id/requiz", async (ctx) => {
    const body = await parseBody(ctx.req);
    if (typeof body?.correct !== "boolean") return err("Re-quiz verdict must be true (correct) or false (wrong).");
    const result = errors.requizError(db, Number(ctx.params.id), body.correct);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });

  // ---- mocks + resources --------------------------------------------------
  r.route("POST", "/api/mock", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = resources.recordMock(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("GET", "/api/resources", () => json({ resources: resources.listResources(db) }));

  // ---- settings + state ---------------------------------------------------
  r.route("PATCH", "/api/settings", async (ctx) => {
    const body = await parseBody(ctx.req);
    const allowed:any={deadline:(v:any)=>String(v).startsWith("20")&&isCalendarDate(v),dailyTargetHours:(v:any)=>Number.isFinite(v)&&v>=1&&v<=16,targetTotal:(v:any)=>Number.isInteger(v)&&v>=400&&v<=1600,targetRW:(v:any)=>Number.isInteger(v)&&v>=200&&v<=800,targetMath:(v:any)=>Number.isInteger(v)&&v>=200&&v<=800,theme:["system","light","dark"],textSize:["comfortable","large"],density:["standard","compact"],startDate:isCalendarDate,ieltsTargetBand:(v:any)=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=9&&Number.isInteger(v*2),ieltsDeadline:(v:any)=>v===null||v===""||isCalendarDate(v)};
    const current=get(db,"SELECT * FROM settings WHERE id=1"); const next:any={...current,deadline:current.deadline,dailyTargetHours:current.daily_target_hours,targetTotal:current.target_total,targetRW:current.target_rw,targetMath:current.target_math,theme:current.theme,textSize:current.text_size,density:current.density,ieltsTargetBand:current.ielts_target_band,ieltsDeadline:current.ielts_deadline};
    for (const [key,value] of Object.entries(body)) {
      if (!(key in allowed)) continue;
      const rule=allowed[key]; const valid=rule instanceof RegExp?rule.test(String(value)):Array.isArray(rule)?rule.includes(value):rule(value);
      if (!valid) return err(`Invalid setting: ${key}`);
      next[key]=value;
    }
    if (next.targetRW+next.targetMath!==next.targetTotal && ("targetRW" in body || "targetMath" in body || "targetTotal" in body)) return err("Section targets must add up to the total target.");
    if (next.ieltsDeadline==="") next.ieltsDeadline=null;
    run(db,`UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,theme=?,text_size=?,density=?,ielts_target_band=?,ielts_deadline=?,updated_at=? WHERE id=1`,next.deadline,next.dailyTargetHours,next.targetTotal,next.targetRW,next.targetMath,next.theme,next.textSize,next.density,next.ieltsTargetBand,next.ieltsDeadline,now());
    if (typeof next.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(next.startDate)) {
      plan.setCampaignStart(db, next.startDate);
    }
    return json({ok:true,settings:get(db,"SELECT * FROM settings WHERE id=1"),campaignStart:plan.campaignStart(db)});
  });
  r.route("POST", "/api/state/route", async (ctx) => {
    const body = await parseBody(ctx.req);
    const rawRoute = String(body.route||"/").slice(0,500);
    const route = resolveLegacyPath(rawRoute) || rawRoute; // normalize on write
    const day=Math.max(1,Math.min(19,Number(body.selectedDay)||2)); const anchor=body.anchor?String(body.anchor).slice(0,180):null;
    run(db,"UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",route,day,anchor,now());
    return json({ok:true});
  });
  r.route("POST", "/api/tasks/:id", async (ctx) => {
    const id=decodeURIComponent(ctx.params.id); const body=await parseBody(ctx.req);
    const complete=body.completed!==false;
    const task=get(db,"SELECT * FROM tasks WHERE id=? AND active=1",id); if(!task) return err("Task not found.",404);
    run(db,"UPDATE tasks SET completed=?,completed_at=? WHERE id=?",complete?1:0,complete?now():null,id);
    if (complete && task.kind==="lesson" && task.topic_id) applyLessonCompletion(db, task.topic_id);
    return json({ok:true,task:get(db,"SELECT * FROM tasks WHERE id=?", )});
  });

  // ---- topic (legacy alias) ----------------------------------------------
  r.route("GET", "/api/topic/:id", (ctx) => {
    const t = learning.getTopic(db, ctx.params.id);
    if (!t) return err("Topic not found.", 404);
    return json(t);
  });

  // ---- data ----------------------------------------------------------------
  r.route("GET", "/api/export", () => backup.exportBackup(db));
  r.route("POST", "/api/import", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = backup.importBackup(db, body);
    if ((result as any).error) return err((result as any).error, (result as any).status);
    return json(result);
  });
  r.route("POST", "/api/reset", async (ctx) => {
    const body = await parseBody(ctx.req);
    if (body.confirm !== "RESET STUDY PROGRESS") return err("Confirmation text did not match.");
    backup.resetProgress(db);
    return json({ ok: true });
  });
  r.route("GET", "/api/data/inspect", async () => json(await backup.inspect(db, dbPath, ftsAvailable(db))));

  const all = (d:any, sql:string,...args:any[]) => d.prepare(sql).all(...args);
  const get = (d:any, sql:string,...args:any[]) => d.prepare(sql).get(...args);
  const run = (d:any, sql:string,...args:any[]) => d.prepare(sql).run(...args);
  return r;
}

// One-time normalization of persisted legacy last_route values (idempotent).
export function normalizeLegacyRouteState(db: any) {
  const state = db.prepare("SELECT last_route, selected_day, last_anchor FROM app_state WHERE id=1").get() as any;
  if (!state?.last_route) return false;
  const resolved = resolveLegacyPath(state.last_route);
  if (resolved === state.last_route || resolved === null) return false;
  db.prepare("UPDATE app_state SET last_route=?,updated_at=? WHERE id=1").run(resolved, now());
  return true;
}
