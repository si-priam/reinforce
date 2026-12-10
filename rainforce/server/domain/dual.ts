// Dual-outcome engine (2.1): baselines, the dual overview, the shared-skills
// crosswalk with transfer evidence, the external-practice volume ledger,
// checkpoint gates with contingency activation, and the day-19 verdict.
//
// Honesty rules enforced here:
// - Every displayed number is either a real recorded fact or null.
// - Targets are goals, never predictions; no projection math exists here.
// - The volume ledger stores user-logged self-reports of external practice;
//   it never claims the app hosted or scored that practice.
import { now } from "../http/respond.ts";
import { PROGRAM_CONTENT } from "../../content/packs.ts";
import { IELTS_MISSIONS } from "../../data/ielts.ts";
import { currentDay, campaignStart } from "./plan.ts";
import { computeSuggestedOverall } from "../../src/shared/bands.ts";

const { blocksForDay, plannedTotals, GATES, CONTINGENCIES, SHARED_SKILLS } = PROGRAM_CONTENT;

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (db:any, sql:string,...args:any[]) => db.prepare(sql).run(...args);

const HONEST_NOTE = "Targets are your goals, not predictions. Rainforce records evidence; it never promises a score.";
const halfBand = (v:any) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 9 && Number.isInteger(v * 2);
const satRange = (v:any, lo:number, hi:number) => Number.isInteger(v) && v >= lo && v <= hi;
const dateStr = (v:any) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const daysBetween = (isoDate:string) => {
  const from = new Date(`${isoDate.slice(0,10)}T00:00:00Z`).getTime();
  const today = new Date(new Date().toISOString().slice(0,10)+"T00:00:00Z").getTime();
  return Math.round((from - today) / 86400000);
};

// ------------------------------------------------------------------ baseline
export const getBaseline = (db: any) => {
  const row = get(db, "SELECT * FROM outcome_baselines WHERE id=1") as any;
  if (!row) return { sat: { rw: null, math: null, total: null }, ielts: { listening: null, reading: null, writing: null, speaking: null, overall: null }, source: null, recordedAt: null, updatedAt: null };
  return {
    sat: { rw: row.sat_rw, math: row.sat_math, total: row.sat_total },
    ielts: { listening: row.ielts_listening, reading: row.ielts_reading, writing: row.ielts_writing, speaking: row.ielts_speaking, overall: row.ielts_overall },
    source: row.source, recordedAt: row.recorded_at, updatedAt: row.updated_at,
  };
};

const BASELINE_KEYS: [string, string, (v:any)=>boolean, string][] = [
  ["rw", "sat_rw", (v)=>satRange(v,200,800), "SAT R&W baseline must be a whole number from 200 to 800."],
  ["math", "sat_math", (v)=>satRange(v,200,800), "SAT Math baseline must be a whole number from 200 to 800."],
  ["total", "sat_total", (v)=>satRange(v,400,1600), "SAT total baseline must be a whole number from 400 to 1600."],
  ["listening", "ielts_listening", halfBand, "IELTS Listening baseline must be a band from 0 to 9 in half-band steps."],
  ["reading", "ielts_reading", halfBand, "IELTS Reading baseline must be a band from 0 to 9 in half-band steps."],
  ["writing", "ielts_writing", halfBand, "IELTS Writing baseline must be a band from 0 to 9 in half-band steps."],
  ["speaking", "ielts_speaking", halfBand, "IELTS Speaking baseline must be a band from 0 to 9 in half-band steps."],
  ["overall", "ielts_overall", halfBand, "IELTS overall baseline must be a band from 0 to 9 in half-band steps."],
];

export const putBaseline = (db: any, body: any) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Baseline payload must be an object.", status: 400 } as const;
  const sat = body.sat && typeof body.sat === "object" && !Array.isArray(body.sat) ? body.sat : {};
  const ielts = body.ielts && typeof body.ielts === "object" && !Array.isArray(body.ielts) ? body.ielts : {};
  const source = body.source === undefined || body.source === null ? null : String(body.source).trim().slice(0, 300);
  const incoming: Record<string, number | null> = {};
  let anySet = false;
  for (const [key, column, validate, message] of BASELINE_KEYS) {
    const value = key in sat ? sat[key] : key in ielts ? ielts[key] : undefined;
    if (value === undefined) continue;
    if (value === null || value === "") { incoming[column] = null; continue; }
    if (!validate(value)) return { error: message, status: 400 } as const;
    incoming[column] = Number(value);
    anySet = true;
  }
  if (anySet && !source) return { error: "Record where the baseline numbers came from (for example, 'Bluebook full-length, 2026-12-06').", status: 400 } as const;
  if (incoming.sat_rw != null && incoming.sat_math != null && incoming.sat_total != null
      && (incoming.sat_rw as number) + (incoming.sat_math as number) !== (incoming.sat_total as number)) {
    return { error: "SAT section baselines must add up to the total.", status: 400 } as const;
  }
  db.prepare(`UPDATE outcome_baselines SET sat_rw=?,sat_math=?,sat_total=?,ielts_listening=?,ielts_reading=?,ielts_writing=?,ielts_speaking=?,ielts_overall=?,source=?,recorded_at=?,updated_at=? WHERE id=1`)
    .run(incoming.sat_rw ?? null, incoming.sat_math ?? null, incoming.sat_total ?? null,
      incoming.ielts_listening ?? null, incoming.ielts_reading ?? null, incoming.ielts_writing ?? null, incoming.ielts_speaking ?? null, incoming.ielts_overall ?? null,
      anySet ? source : null, anySet ? now() : null, now());
  return { ok: true, baseline: getBaseline(db) } as const;
};

// ------------------------------------------------------------- dual overview
const satMocksRecorded = (db: any) =>
  all(db, "SELECT id,planned_day,test_date,rw_score,math_score,total_score,submitted_at FROM mock_tests WHERE total_score IS NOT NULL ORDER BY submitted_at DESC, id DESC") as any[];

const ieltsFullMocksRecorded = (db: any) => {
  const rows = all(db, `SELECT id, assessment_date, title FROM ielts_assessments WHERE assessment_type='full-mock' ORDER BY assessment_date DESC, id DESC`) as any[];
  return rows.map((row) => {
    const scores = all(db, "SELECT component, band FROM ielts_assessment_scores WHERE assessment_id=?", row.id) as any[];
    const map = Object.fromEntries(scores.map((s) => [s.component, s.band]));
    return { id: row.id, date: row.assessment_date, title: row.title, listening: map.listening ?? null, reading: map["academic-reading"] ?? null, writing: map.writing ?? null, speaking: map.speaking ?? null, overall: map.overall ?? null };
  });
};

export const dualOverview = (db: any) => {
  const settings = get(db, "SELECT * FROM settings WHERE id=1") as any;
  const baseline = getBaseline(db);
  const satMocks = satMocksRecorded(db);
  const ieltsMocks = ieltsFullMocksRecorded(db);
  const maxOf = (rows:any[], key:string) => rows.length ? Math.max(...rows.map((r:any) => Number(r[key])).filter(Number.isFinite)) : null;
  const latestSat = satMocks[0] ?? null;
  const latestIelts = ieltsMocks[0] ?? null;
  const satGap = latestSat?.total_score != null ? Math.max(0, Number(settings.target_total) - Number(latestSat.total_score)) : null;
  const ieltsGap = latestIelts?.overall != null ? Math.round((Number(settings.ielts_target_band) - Number(latestIelts.overall)) * 2) / 2 : null;
  return {
    honestNote: HONEST_NOTE,
    campaign: { start: campaignStart(db), todayDay: currentDay(db), totalDays: 19 },
    targets: {
      sat: { total: settings.target_total, rw: settings.target_rw, math: settings.target_math, acceptable: settings.acceptable_total, stretch: settings.stretch_total },
      ielts: { band: settings.ielts_target_band },
    },
    deadlines: {
      sat: { date: settings.deadline, daysRemaining: dateStr(settings.deadline) ? daysBetween(settings.deadline) : null },
      ielts: { date: settings.ielts_deadline ?? null, daysRemaining: dateStr(settings.ielts_deadline) ? daysBetween(settings.ielts_deadline) : null },
    },
    baseline,
    evidence: {
      sat: {
        latest: latestSat ? { total: latestSat.total_score, rw: latestSat.rw_score, math: latestSat.math_score, date: latestSat.test_date, submittedAt: latestSat.submitted_at } : null,
        best: satMocks.length ? { total: maxOf(satMocks, "total_score") } : null,
        mocksRecorded: satMocks.length,
        gapToTarget: satGap,
      },
      ielts: {
        latest: latestIelts,
        bestOverall: maxOf(ieltsMocks, "overall"),
        mocksRecorded: ieltsMocks.length,
        gapToTarget: ieltsGap,
      },
    },
    sharedCoverage: sharedSkillsCoverage(db),
  };
};

// -------------------------------------------------- shared skills + evidence
// Fixed mission ids per action, derived once from the static mission list.
const ACTION_MISSIONS: Record<string, string[]> = (() => {
  const map: Record<string, string[]> = {};
  for (const mission of IELTS_MISSIONS as readonly any[]) {
    for (const actionId of mission.actionIds ?? []) {
      (map[actionId] ??= []).push(mission.id);
    }
  }
  return map;
})();

export const sharedSkills = (db: any) => {
  const completedTaskIds = new Set((all(db, "SELECT id FROM tasks WHERE completed=1 AND active=1") as any[]).map((r) => r.id));
  const skills = SHARED_SKILLS.map((skill) => {
    const satTopics = skill.satTopicIds.map((topicId) => {
      const m = get(db, "SELECT status, attempt_count, correct_count FROM mastery WHERE topic_id=?", topicId) as any;
      const attempts = Number(m?.attempt_count ?? 0);
      const correct = Number(m?.correct_count ?? 0);
      return {
        topicId,
        attempts,
        correct,
        accuracy: attempts > 0 ? Math.round(100 * correct / attempts) : null,
        mastery: m?.status ?? "not-started",
      };
    });
    const ieltsActions = skill.ieltsActionIds.map((actionId) => {
      const missionIds = ACTION_MISSIONS[actionId] ?? [];
      const done = missionIds.filter((id) => completedTaskIds.has(id)).length;
      return { actionId, missions: missionIds.length, completed: done, complete: missionIds.length > 0 && done === missionIds.length };
    });
    const satActive = satTopics.reduce((n, t) => n + t.attempts, 0) > 0;
    const ieltsActive = ieltsActions.some((a) => a.complete);
    return {
      id: skill.id, title: skill.title, description: skill.description,
      satTopicIds: skill.satTopicIds, ieltsActionIds: skill.ieltsActionIds,
      evidence: {
        sat: { topics: satTopics, attempts: satTopics.reduce((n, t) => n + t.attempts, 0), correct: satTopics.reduce((n, t) => n + t.correct, 0) },
        ielts: { actions: ieltsActions, completed: ieltsActions.filter((a) => a.complete).length, total: ieltsActions.length },
      },
      coverage: ieltsActive && satActive ? "both" : satActive ? "sat-only" : ieltsActive ? "ielts-only" : "none",
      note: "One stone, two birds: each skill is trained once in the shared curriculum and evidenced separately on both exams. This is measured coverage, not a causal claim.",
    };
  });
  return skills;
};

export const sharedSkillsCoverage = (db: any) => {
  const skills = sharedSkills(db);
  const byCoverage: Record<string, number> = { both: 0, "sat-only": 0, "ielts-only": 0, none: 0 };
  for (const skill of skills) byCoverage[skill.coverage] += 1;
  return {
    skills: byCoverage,
    note: "Coverage counts shared skills with real evidence on each side (attempts on mapped SAT topics; completed mapped IELTS missions).",
  };
};

// ----------------------------------------------------------- volume ledger
const PRACTICE_SOURCES = ["cb-question-bank","bluebook","khan","cambridge","bc","idp","ielts-org","other"] as const;
const PRACTICE_SUBJECTS = ["math","rw","listening","reading","writing","speaking","mixed"] as const;

export const practiceLogs = (db: any, url: URL) => {
  const day = url.searchParams.get("day");
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get("pageSize") || 50)));
  const clauses: string[] = []; const args: any[] = [];
  if (day) {
    // Filter to the calendar date of a program day (derived from campaign start).
    const start = campaignStart(db);
    const date = new Date(new Date(`${start}T00:00:00Z`).getTime() + (Number(day) - 1) * 86400000).toISOString().slice(0, 10);
    clauses.push("log_date=?"); args.push(date);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = Number((get(db, `SELECT COUNT(*) AS n FROM practice_logs ${where}`, ...args) as any).n || 0);
  const items = (all(db, `SELECT * FROM practice_logs ${where} ORDER BY log_date DESC, id DESC LIMIT ? OFFSET ?`, ...args, pageSize, (page - 1) * pageSize) as any[])
    .map((r) => ({ id: r.id, logDate: r.log_date, source: r.source, subject: r.subject, topicId: r.topic_id, difficultyMix: r.difficulty_mix, items: r.items, correct: r.correct, minutes: r.minutes, notes: r.notes, createdAt: r.created_at }));
  return { items, page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
};

export const addPracticeLog = (db: any, body: any) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Practice log payload must be an object.", status: 400 } as const;
  const logDate = String(body.logDate || "").slice(0, 10);
  if (!dateStr(logDate)) return { error: "Enter the date of the practice set (YYYY-MM-DD).", status: 400 } as const;
  const source = String(body.source || "");
  if (!(PRACTICE_SOURCES as readonly string[]).includes(source)) return { error: "Choose where this practice happened (College Board Question Bank, Bluebook, Khan, or another source).", status: 400 } as const;
  const subject = String(body.subject || "");
  if (!(PRACTICE_SUBJECTS as readonly string[]).includes(subject)) return { error: "Choose the subject of the practice set.", status: 400 } as const;
  const items = Number(body.items);
  if (!Number.isInteger(items) || items < 1 || items > 500) return { error: "Item count must be a whole number from 1 to 500.", status: 400 } as const;
  const correct = body.correct === undefined || body.correct === null || body.correct === "" ? null : Number(body.correct);
  if (correct !== null && (!Number.isInteger(correct) || correct < 0 || correct > items)) return { error: "Correct count must be a whole number no greater than the item count.", status: 400 } as const;
  const minutes = body.minutes === undefined || body.minutes === null || body.minutes === "" ? null : Number(body.minutes);
  if (minutes !== null && (!Number.isInteger(minutes) || minutes < 1 || minutes > 600)) return { error: "Minutes must be a whole number from 1 to 600.", status: 400 } as const;
  const topicId = body.topicId ? String(body.topicId).slice(0, 80) : null;
  if (topicId && !get(db, "SELECT id FROM topics WHERE id=?", topicId)) return { error: "Topic not found.", status: 404 } as const;
  const difficultyMix = body.difficultyMix ? String(body.difficultyMix).slice(0, 80) : null;
  const notes = body.notes ? String(body.notes).slice(0, 500) : null;
  const result = run(db, "INSERT INTO practice_logs(log_date,source,subject,topic_id,difficulty_mix,items,correct,minutes,notes,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
    logDate, source, subject, topicId, difficultyMix, items, correct, minutes, notes, now());
  return { ok: true, log: { id: Number(result.lastInsertRowid) }, note: "Logged as your own report of external practice. Rainforce cannot verify external sets." } as const;
};

export const deletePracticeLog = (db: any, id: number) => {
  if (!get(db, "SELECT id FROM practice_logs WHERE id=?", id)) return { error: "Practice log not found.", status: 404 } as const;
  run(db, "DELETE FROM practice_logs WHERE id=?", id);
  return { ok: true } as const;
};

// Planned vs delivered volume, per program day and cumulative. Planned comes
// from the static block quotas; delivered from user-logged rows attributed to
// each day's calendar date.
export const volumeLedger = (db: any) => {
  const start = campaignStart(db);
  const dayDate = (day: number) => new Date(new Date(`${start}T00:00:00Z`).getTime() + (day - 1) * 86400000).toISOString().slice(0, 10);
  const byDate = new Map<string, { items: number; minutes: number; sets: number }>();
  for (const row of all(db, "SELECT log_date, items, minutes FROM practice_logs") as any[]) {
    const entry = byDate.get(row.log_date) ?? { items: 0, minutes: 0, sets: 0 };
    entry.items += Number(row.items || 0);
    entry.minutes += Number(row.minutes || 0);
    entry.sets += 1;
    byDate.set(row.log_date, entry);
  }
  // In-app attempts also count toward delivered items: group by date.
  for (const row of all(db, "SELECT substr(created_at,1,10) AS d, COUNT(*) AS n FROM attempts GROUP BY d") as any[]) {
    const entry = byDate.get(row.d) ?? { items: 0, minutes: 0, sets: 0 };
    entry.items += Number(row.n || 0);
    byDate.set(row.d, entry);
  }
  const days: any[] = [];
  let plannedItems = 0, plannedMinutes = 0, plannedTimedItems = 0;
  let deliveredItems = 0, deliveredMinutes = 0, deliveredSets = 0;
  for (let day = 1; day <= 19; day++) {
    const blocks = blocksForDay(day);
    const dayPlannedItems = blocks.reduce((n, b) => n + (b.items ?? 0), 0);
    const dayPlannedMinutes = blocks.reduce((n, b) => n + b.minutes, 0);
    const delivered = byDate.get(dayDate(day)) ?? { items: 0, minutes: 0, sets: 0 };
    plannedItems += dayPlannedItems; plannedMinutes += dayPlannedMinutes;
    deliveredItems += delivered.items; deliveredMinutes += delivered.minutes; deliveredSets += delivered.sets;
    days.push({ day, date: dayDate(day), planned: { items: dayPlannedItems, minutes: dayPlannedMinutes }, delivered: { items: delivered.items, minutes: delivered.minutes, sets: delivered.sets } });
  }
  plannedTimedItems = plannedTotals().timedItems;
  return {
    note: "Planned numbers come from the fixed block template. Delivered numbers come from your logged external sets and in-app attempts — nothing is ever fabricated.",
    planned: { days: 19, minutes: plannedMinutes, items: plannedItems, timedItems: plannedTimedItems },
    delivered: { items: deliveredItems, minutes: deliveredMinutes, sets: deliveredSets },
    days,
  };
};

// ------------------------------------------------------- gates + contingencies
export const gates = (db: any) => {
  const baseline = getBaseline(db);
  const satMocks = all(db, "SELECT id, planned_day, test_date, rw_score, math_score, total_score FROM mock_tests WHERE total_score IS NOT NULL ORDER BY planned_day, id") as any[];
  const ieltsMocks = ieltsFullMocksRecorded(db);
  const evalDay = (gate: (typeof GATES)[number]) => {
    if (gate.id === "sat-8" || gate.id === "sat-15" || gate.id === "sat-18") {
      const mock = satMocks.filter((m) => m.planned_day === gate.day).sort((a, b) => b.id - a.id)[0] ?? null;
      const band = gate.defaultBand({ satTotal: baseline.sat.total, ieltsOverall: null });
      return {
        day: gate.day, id: gate.id, label: gate.label, measure: gate.measure,
        band, guidance: gate.guidance,
        status: mock ? (mock.total_score != null ? (gate.id === "sat-8" ? (baseline.sat.total != null ? mock.total_score >= baseline.sat.total + 40 : null)
          : gate.id === "sat-15" ? (baseline.sat.total != null ? mock.total_score >= Math.max(1500, baseline.sat.total + 60) : null)
          : (baseline.sat.total != null ? mock.total_score >= Math.max(1560, baseline.sat.total + 100) : null)) : null) : "pending",
        mock: mock ? { id: mock.id, total: mock.total_score, rw: mock.rw_score, math: mock.math_score, date: mock.test_date } : null,
        requiresBaseline: baseline.sat.total == null,
      };
    }
    // IELTS day-12 gate: only the assessment recorded on program Day 12 counts.
    const day12Date = new Date(new Date(`${campaignStart(db)}T00:00:00Z`).getTime() + 11 * 86400000).toISOString().slice(0, 10);
    const mock = ieltsMocks.find((m) => m.date === day12Date) ?? null;
    const band = gate.defaultBand({ satTotal: baseline.sat.total, ieltsOverall: baseline.ielts.overall });
    return {
      day: gate.day, id: gate.id, label: gate.label, measure: gate.measure,
      band, guidance: gate.guidance,
      status: mock ? (mock.listening != null && mock.reading != null && mock.writing != null && mock.speaking != null
        ? (mock.listening >= 8.0 && mock.reading >= 8.5 && mock.writing >= 7.0 && mock.speaking >= 7.5 ? "met" : "below") : "unknown")
        : "pending",
      mock, requiresBaseline: false,
    };
  };
  const campaign = get(db, "SELECT active_contingency FROM campaign WHERE id=1") as any;
  return { gates: GATES.map(evalDay), contingencies: CONTINGENCIES, activeContingency: campaign?.active_contingency ?? null };
};

export const activateContingency = (db: any, code: string) => {
  if (!CONTINGENCIES.some((c) => c.code === code)) return { error: "Unknown contingency code.", status: 400 } as const;
  const current = (get(db, "SELECT active_contingency FROM campaign WHERE id=1") as any)?.active_contingency ?? null;
  const next = current === code ? null : code; // toggling the active one clears it
  run(db, "UPDATE campaign SET active_contingency=?,updated_at=? WHERE id=1", next, now());
  return { ok: true, activeContingency: next, note: next ? `Contingency ${next} activated. It changes the content of the following days' blocks only — the 19-day frame never moves.` : "No contingency active." } as const;
};

// ---------------------------------------------------------------- verdict
export const verdict = (db: any) => {
  const settings = get(db, "SELECT * FROM settings WHERE id=1") as any;
  const baseline = getBaseline(db);
  const satMocks = (all(db, "SELECT id, planned_day, test_date, rw_score, math_score, total_score, submitted_at FROM mock_tests WHERE total_score IS NOT NULL ORDER BY planned_day, id") as any[])
    .map((m) => ({ ...m, trajectory: baseline.sat.total != null ? m.total_score - baseline.sat.total : null }));
  const ieltsMocks = ieltsFullMocksRecorded(db);
  const latestIelts = ieltsMocks[0] ?? null;
  const suggested = latestIelts && latestIelts.listening != null && latestIelts.reading != null && latestIelts.writing != null && latestIelts.speaking != null
    ? computeSuggestedOverall(latestIelts.listening, latestIelts.reading, latestIelts.writing, latestIelts.speaking) : null;
  const errors = get(db, "SELECT COUNT(*) AS total, SUM(CASE WHEN status='cleared' THEN 1 ELSE 0 END) AS cleared, SUM(CASE WHEN status='open' THEN 1 ELSE 0 END) AS open FROM error_entries") as any;
  const volume = volumeLedger(db);
  const weaknessRows = all(db, `SELECT t.id, t.title, t.domain, t.subject, COUNT(a.id) AS attempts, SUM(a.correct) AS correct
    FROM topics t JOIN attempts a ON a.topic_id=t.id GROUP BY t.id HAVING attempts>=3 ORDER BY (1.0*SUM(a.correct)/COUNT(a.id)) ASC LIMIT 3`) as any[];
  const residual = weaknessRows.map((r) => ({ id: r.id, title: r.title, domain: r.domain, subject: r.subject, attempts: Number(r.attempts), correct: Number(r.correct), accuracy: Math.round(100 * Number(r.correct) / Number(r.attempts)) }));
  const finalMock = [...satMocks].sort((a, b) => b.planned_day - a.planned_day)[0] ?? null;
  const cycleDecision = finalMock?.total_score != null
    ? (finalMock.total_score >= 1560
      ? "Day 18 total is at or above 1560: the next cycle targets test-condition polish rather than more content."
      : "Day 18 total is below 1560: the next cycle re-runs the correction weeks with a harder quota table.")
    : "No final dress-rehearsal score recorded yet — the cycle decision appears once the Day 18 (or latest) mock is entered.";
  return {
    honestNote: HONEST_NOTE,
    generatedFor: { todayDay: currentDay(db), date: now() },
    targets: { sat: { total: settings.target_total, acceptable: settings.acceptable_total, stretch: settings.stretch_total }, ielts: { band: settings.ielts_target_band } },
    baseline,
    satTrajectory: satMocks.map((m) => ({ day: m.planned_day, date: m.test_date, total: m.total_score, rw: m.rw_score, math: m.math_score, deltaFromBaseline: m.trajectory })),
    ieltsPicture: {
      latestFullMock: latestIelts,
      suggestedOverall: suggested,
      note: "The suggested overall applies the official averaging and rounding rule (ielts.org, verified 2026-12-09) to your entered component bands. It is a suggestion; always record the band your assessor reported.",
    },
    volume: { planned: volume.planned, delivered: volume.delivered, note: volume.note },
    errors: { total: Number(errors?.total || 0), cleared: Number(errors?.cleared || 0), open: Number(errors?.open || 0), clearRate: Number(errors?.total || 0) > 0 ? Math.round(100 * Number(errors.cleared || 0) / Number(errors.total)) : null },
    residualWeakSpots: residual,
    sharedCoverage: sharedSkillsCoverage(db),
    cycleDecision,
  };
};
