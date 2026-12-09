// Analytics engine: the full stats() shape (kept for /api/analytics legacy
// compatibility) plus the decomposed v2 endpoints. Sample-size honesty is
// enforced at the data layer: every percentage carries its n.
import { now } from "../http/respond.ts";
import { topicRows } from "./learning.ts";

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);

// Ported verbatim from 1.2.2 (used by /api/analytics and the bootstrap-era
// tests; no longer embedded in POST responses).
export const stats = (db: any) => {
  const taskCounts = get(db,"SELECT COUNT(*) AS total, SUM(completed) AS completed FROM tasks WHERE active=1");
  const attempts = get(db,"SELECT COUNT(*) AS total, SUM(correct) AS correct FROM attempts");
  const masteryCounts = all(db,"SELECT status,COUNT(*) AS count FROM mastery GROUP BY status");
  const mocks = all(db,"SELECT id,planned_day,test_date,rw_score,math_score,total_score,domain_results_json,notes,submitted_at FROM mock_tests ORDER BY id");
  const due = all(db,"SELECT r.topic_id,t.title,t.subject,t.domain,r.next_due,r.interval_days FROM revision_queue r JOIN topics t ON t.id=r.topic_id WHERE r.next_due<=? ORDER BY r.next_due",now());
  const vocabDue = get(db,"SELECT COUNT(*) AS count FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=?",now());
  const attemptGroups = all(db,`SELECT substr(a.created_at,1,10) AS date,t.id AS topic_id,t.title,t.subject,t.domain,q.difficulty,a.mode,
    COUNT(*) AS attempts,SUM(a.correct) AS correct,ROUND(100.0*SUM(a.correct)/COUNT(*),1) AS accuracy
    FROM attempts a JOIN questions q ON q.id=a.question_id JOIN topics t ON t.id=a.topic_id
    GROUP BY substr(a.created_at,1,10),t.id,q.difficulty,a.mode ORDER BY date DESC,t.subject,t.title LIMIT 1000`);
  return {
    tasks:{total:Number(taskCounts?.total||0),completed:Number(taskCounts?.completed||0)},
    attempts:{total:Number(attempts?.total||0),correct:Number(attempts?.correct||0),accuracy:attempts?.total?Math.round(100*attempts.correct/attempts.total):null},
    mastery:Object.fromEntries(masteryCounts.map((x:any)=>[x.status,Number(x.count)])),
    mocks:mocks.map((m:any)=>({...m,domainResults:JSON.parse(m.domain_results_json||"{}") })),
    dueTopics:due,vocabDue:Number(vocabDue?.count||0),attemptGroups,
  };
};

export const legacyAnalytics = (db: any) => ({
  stats: stats(db), topics: topicRows(db),
  attemptsByDay: all(db,"SELECT substr(created_at,1,10) AS date,COUNT(*) AS attempts,SUM(correct) AS correct FROM attempts GROUP BY substr(created_at,1,10) ORDER BY date"),
  attemptsBySubject: all(db,`SELECT t.subject,COUNT(a.id) AS attempts,SUM(a.correct) AS correct FROM attempts a JOIN topics t ON t.id=a.topic_id GROUP BY t.subject`),
});

export const summary = (db: any) => {
  const attempts = get(db,"SELECT COUNT(*) AS total, SUM(correct) AS correct, AVG(time_ms) AS avgMs FROM attempts") as any;
  const learning = get(db,"SELECT COUNT(*) AS n, AVG(time_ms) AS avgMs FROM attempts WHERE mode='learning'") as any;
  const exam = get(db,"SELECT COUNT(*) AS n, AVG(time_ms) AS avgMs FROM attempts WHERE mode='exam'") as any;
  const masteryCounts = Object.fromEntries((all(db,"SELECT status,COUNT(*) AS count FROM mastery GROUP BY status") as any[]).map((x)=>[x.status,Number(x.count)]));
  const streakDays = activeDayCount(db);
  const coverage = get(db,"SELECT COUNT(DISTINCT topic_id) AS topics FROM attempts") as any;
  return {
    attempts: { total: Number(attempts?.total || 0), correct: Number(attempts?.correct || 0), accuracy: attempts?.total ? Math.round(100 * attempts.correct / attempts.total) : null, n: Number(attempts?.total || 0) },
    pace: {
      learning: { secondsPerQuestion: learning?.n ? Math.round(Number(learning.avgMs) / 1000) : null, n: Number(learning?.n || 0) },
      exam: { secondsPerQuestion: exam?.n ? Math.round(Number(exam.avgMs) / 1000) : null, n: Number(exam?.n || 0) },
    },
    mastery: masteryCounts,
    streakDays,
    coverage: { topicsPractised: Number(coverage?.topics || 0), topicsTotal: 26 },
    honesty: "Accuracy and pace figures carry their sample size (n); early values are unstable.",
  };
};

const activeDayCount = (db: any) => {
  const days = new Set((all(db, "SELECT DISTINCT substr(created_at,1,10) AS d FROM attempts") as any[]).map((r) => r.d));
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const cursor = new Date();
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1); // a streak may end yesterday
  let streak = 0;
  while (days.has(key(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return streak;
};

export const trend = (db: any) => {
  const rows = all(db,`SELECT substr(created_at,1,10) AS date, COUNT(*) AS attempts, SUM(correct) AS correct,
    ROUND(100.0*SUM(correct)/COUNT(*),1) AS accuracy FROM attempts GROUP BY date ORDER BY date`) as any[];
  // 7-day rolling accuracy (n attached).
  const series = rows.map((r, i) => {
    const window = rows.slice(Math.max(0, i - 6), i + 1);
    const n = window.reduce((s, w) => s + Number(w.attempts), 0);
    const c = window.reduce((s, w) => s + Number(w.correct), 0);
    return { date: r.date, attempts: Number(r.attempts), correct: Number(r.correct), accuracy: Number(r.accuracy), rolling7: n ? Math.round(100 * c / n) : null, n };
  });
  return { series };
};

export const domains = (db: any) => {
  const byDomain = all(db,`SELECT t.subject,t.domain, COUNT(a.id) AS attempts, SUM(a.correct) AS correct,
    (SELECT m.status FROM mastery m WHERE m.topic_id=t.id LIMIT 1) AS status
    FROM topics t LEFT JOIN attempts a ON a.topic_id=t.id GROUP BY t.id ORDER BY t.subject,t.domain,t.title`);
  const heat: any[] = [];
  for (const row of byDomain as any[]) {
    const entry = heat.find((h) => h.subject === row.subject && h.domain === row.domain);
    if (!entry) heat.push({ subject: row.subject, domain: row.domain, attempts: Number(row.attempts), correct: Number(row.correct || 0), accuracy: row.attempts ? Math.round(100 * row.correct / row.attempts) : null, topics: 1 });
    else { entry.attempts += Number(row.attempts); entry.correct += Number(row.correct || 0); entry.topics += 1; entry.accuracy = entry.attempts ? Math.round(100 * entry.correct / entry.attempts) : null; }
  }
  return { domains: heat };
};

export const weakness = (db: any) => {
  const rows = all(db,`SELECT t.id,t.title,t.domain,t.subject,
    COUNT(a.id) AS attempts, SUM(a.correct) AS correct,
    SUM(CASE WHEN a.created_at >= datetime('now','-14 days') THEN 1 ELSE 0 END) AS recent,
    AVG(CASE q.difficulty WHEN 'Hard' THEN 1.3 WHEN 'Medium' THEN 1.0 ELSE 0.7 END) AS difficultyWeight
    FROM topics t JOIN attempts a ON a.topic_id=t.id JOIN questions q ON q.id=a.question_id
    GROUP BY t.id HAVING attempts>=3 ORDER BY (1.0*SUM(a.correct)/COUNT(a.id)) ASC LIMIT 20`) as any[];
  const ranked = rows.map((r) => {
    const n = Number(r.attempts); const c = Number(r.correct);
    const accuracy = Math.round(100 * c / n);
    const volume = Math.min(n, 10) / 10;
    const recency = (Number(r.recent) + 1) / (n + 1);
    const weight = Number(r.difficultyWeight || 1);
    return { id: r.id, title: r.title, domain: r.domain, subject: r.subject, attempts: n, correct: c, accuracy, score: Math.round(((1 - accuracy / 100) * volume * recency * weight) * 1000) / 1000 };
  }).sort((a, b) => b.score - a.score);
  return { weakness: ranked, note: "Score = (1 - accuracy) x volume x recency x difficulty weight; requires at least 3 attempts." };
};

export const pace = (db: any) => {
  const rows = all(db,`SELECT mode, time_ms FROM attempts WHERE time_ms>0`) as any[];
  const buckets = [0, 0, 0, 0, 0]; // <15, 15-30, 30-45, 45-60, >60s
  const perMode: Record<string, { n: number; total: number }> = { learning: { n: 0, total: 0 }, exam: { n: 0, total: 0 } };
  for (const r of rows) {
    const seconds = Number(r.time_ms) / 1000;
    const bucket = seconds < 15 ? 0 : seconds < 30 ? 1 : seconds < 45 ? 2 : seconds < 60 ? 3 : 4;
    buckets[bucket]++;
    perMode[r.mode] ??= { n: 0, total: 0 };
    perMode[r.mode].n++; perMode[r.mode].total += seconds;
  }
  return {
    distribution: { under15: buckets[0], from15to30: buckets[1], from30to45: buckets[2], from45to60: buckets[3], over60: buckets[4] },
    byMode: Object.fromEntries(Object.entries(perMode).map(([mode, v]) => [mode, { n: v.n, avgSeconds: v.n ? Math.round(v.total / v.n) : null }])),
    n: rows.length,
  };
};

export const history = (db: any, url: URL) => {
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get("pageSize") || 25)));
  const topic = url.searchParams.get("topic");
  const mode = url.searchParams.get("mode");
  const outcome = url.searchParams.get("outcome");
  const clauses: string[] = []; const args: any[] = [];
  if (topic) { clauses.push("a.topic_id=?"); args.push(topic); }
  if (mode) { clauses.push("a.mode=?"); args.push(mode); }
  if (outcome === "correct") clauses.push("a.correct=1");
  if (outcome === "wrong") clauses.push("a.correct=0");
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = Number((get(db,`SELECT COUNT(*) AS n FROM attempts a ${where}`, ...args) as any).n || 0);
  const items = (all(db,`SELECT a.id,a.question_id,a.topic_id,t.title AS topic_title,t.subject,a.selected_answer,a.correct,a.mode,a.time_ms,a.confidence,a.created_at,
    q.stem FROM attempts a JOIN questions q ON q.id=a.question_id JOIN topics t ON t.id=a.topic_id ${where} ORDER BY a.id DESC LIMIT ? OFFSET ?`, ...args, pageSize, (page - 1) * pageSize) as any[])
    .map((r) => ({ id: r.id, questionId: r.question_id, topicId: r.topic_id, topicTitle: r.topic_title, subject: r.subject, stem: r.stem, selectedAnswer: r.selected_answer, correct: Boolean(r.correct), mode: r.mode, timeMs: r.time_ms, seconds: Math.round(Number(r.time_ms || 0) / 1000), confidence: r.confidence, createdAt: r.created_at }));
  return { items, page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
};

export const mocks = (db: any) => {
  const rows = all(db,"SELECT id,planned_day,test_date,rw_score,math_score,total_score,domain_results_json,notes,submitted_at FROM mock_tests ORDER BY id") as any[];
  return { mocks: rows.map((m) => ({ ...m, domainResults: JSON.parse(m.domain_results_json || "{}") })) };
};
