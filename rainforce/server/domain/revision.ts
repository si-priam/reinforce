// Revision engine: queue, topic ratings (extended ladder), the vocabulary
// deck with FTS search + pagination, and SRS v2 vocabulary reviews.
// 2.1: a "missed" vocabulary review also opens an error-log entry so the
// daily tribunal covers vocabulary alongside question misses.
import { now } from "../http/respond.ts";
import { nextVocabState, nextTopicInterval } from "../../src/shared/srs.ts";
import { ftsAvailable } from "../db/migrations.ts";
import { captureVocabError } from "./errors.ts";

export const revisionQueue = (db: any) => {
  const due = (db.prepare("SELECT r.topic_id,t.title,t.subject,t.domain,r.next_due,r.interval_days,r.difficulty FROM revision_queue r JOIN topics t ON t.id=r.topic_id WHERE r.next_due<=? ORDER BY r.next_due").all(now()) as any[]);
  const upcoming = (db.prepare("SELECT r.topic_id,t.title,t.subject,t.domain,r.next_due,r.interval_days,r.difficulty FROM revision_queue r JOIN topics t ON t.id=r.topic_id WHERE r.next_due>? ORDER BY r.next_due").all(now()) as any[]);
  const vocabDue = Number((db.prepare("SELECT COUNT(*) AS count FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=?").get(now()) as any).count || 0);
  // 7-day due histogram for the scheduler dashboard.
  const byDay: Record<string, number> = {};
  for (const topic of [...due, ...upcoming]) {
    const dayKey = String(topic.next_due).slice(0, 10);
    byDay[dayKey] = (byDay[dayKey] || 0) + 1;
  }
  const vocabByDay: Record<string, number> = {};
  for (const row of (db.prepare("SELECT substr(next_review,1,10) AS d, COUNT(*) AS n FROM vocabulary WHERE next_review IS NOT NULL GROUP BY d").all() as any[])) {
    vocabByDay[row.d] = Number(row.n);
  }
  return { dueTopics: due, upcomingTopics: upcoming, vocabDue, byDay, vocabByDay };
};

export const rateTopic = (db: any, topicId: string, rating: string) => {
  if (!db.prepare("SELECT id FROM topics WHERE id=?").get(topicId)) return { error: "Topic not found.", status: 404 as const } as const;
  if (!["known", "unsure", "missed"].includes(rating)) return { error: "Choose remembered, unsure, or missed.", status: 400 as const } as const;
  const current = db.prepare("SELECT * FROM revision_queue WHERE topic_id=?").get(topicId) as any;
  const interval = nextTopicInterval(Number(current?.interval_days || 2), rating as any);
  const dueAt = new Date(Date.now() + interval * 86400000).toISOString();
  const difficulty = rating === "missed" ? "needs-work" : rating === "unsure" ? "uncertain" : "normal";
  db.prepare(`INSERT INTO revision_queue(topic_id,next_due,interval_days,last_review,difficulty) VALUES(?,?,?,?,?)
    ON CONFLICT(topic_id) DO UPDATE SET next_due=excluded.next_due,interval_days=excluded.interval_days,last_review=excluded.last_review,difficulty=excluded.difficulty`)
    .run(topicId, dueAt, interval, now(), difficulty);
  return { ok: true, intervalDays: interval, nextDue: dueAt, rating } as const;
};

export const vocabularyDeck = (db: any, url: URL) => {
  const q = (url.searchParams.get("q") || "").trim();
  const day = url.searchParams.get("day");
  const status = url.searchParams.get("status");
  const due = url.searchParams.get("due");
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get("pageSize") || 25)));
  const clauses: string[] = []; const args: any[] = [];
  const useFts = q && ftsAvailable(db);
  if (useFts) {
    clauses.push("v.id IN (SELECT rowid FROM vocabulary_fts WHERE vocabulary_fts MATCH ?)");
    args.push(`"${q.replace(/"/g, '""')}"`);
  } else if (q) {
    clauses.push("(v.word LIKE ? OR v.definition LIKE ? OR v.example LIKE ?)");
    args.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (day) { clauses.push("v.day_num=?"); args.push(Number(day) || 1); }
  if (status) { clauses.push("v.status=?"); args.push(status); }
  if (due === "true" || due === "1") { clauses.push("v.next_review IS NOT NULL AND v.next_review<=?"); args.push(now()); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = Number((db.prepare(`SELECT COUNT(*) AS n FROM vocabulary v ${where}`).get(...args) as any).n || 0);
  const items = (db.prepare(`SELECT v.id,v.day_num,v.word,v.definition,v.example,v.status,v.next_review,v.last_review,v.correct_streak,v.ease,v.reps,v.lapse FROM vocabulary v ${where} ORDER BY v.day_num,v.id LIMIT ? OFFSET ?`).all(...args, pageSize, (page - 1) * pageSize) as any[]);
  return { items, page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)), fts: useFts ? "fts5" : (q ? "like" : null) };
};

export const reviewVocab = (db: any, body: any) => {
  const id = Number(body.id); const rating = String(body.rating);
  if (!["known", "unsure", "missed"].includes(rating)) return { error: "Rating must be known, unsure, or missed.", status: 400 as const } as const;
  const item = db.prepare("SELECT * FROM vocabulary WHERE id=?").get(id) as any;
  if (!item) return { error: "Vocabulary item not found.", status: 404 as const } as const;
  // SRS v2: derive the current interval from the most recent review when present.
  const lastReview = db.prepare("SELECT reviewed_at, due_at FROM vocabulary_reviews WHERE vocabulary_id=? ORDER BY id DESC LIMIT 1").get(id) as any;
  const intervalDays = lastReview?.reviewed_at && lastReview?.due_at
    ? Math.max(0.25, (new Date(lastReview.due_at).getTime() - new Date(lastReview.reviewed_at).getTime()) / 86400000)
    : 0;
  const next = nextVocabState({ ease: Number(item.ease), reps: Number(item.reps), lapse: Number(item.lapse), intervalDays }, rating as any);
  const due = new Date(Date.now() + next.intervalDays * 86400000).toISOString();
  const status = rating === "known" ? "learned" : rating === "unsure" ? "uncertain" : "missed";
  const streak = rating === "known" ? Number(item.correct_streak) + 1 : 0;
  db.prepare("UPDATE vocabulary SET status=?,next_review=?,last_review=?,correct_streak=?,ease=?,reps=?,lapse=? WHERE id=?")
    .run(status, due, now(), streak, next.ease, next.reps, next.lapse, id);
  db.prepare("INSERT INTO vocabulary_reviews(vocabulary_id,rating,reviewed_at,due_at,ease_after) VALUES(?,?,?,?,?)").run(id, rating, now(), due, next.ease);
  if (rating === "missed") captureVocabError(db, id);
  return { ok: true, item: db.prepare("SELECT * FROM vocabulary WHERE id=?").get(id), dueAt: due, srs: { ease: next.ease, reps: next.reps, lapse: next.lapse, intervalDays: next.intervalDays } } as const;
};

export const vocabularyDay = (db: any, url: URL) => {
  const day = Number(url.searchParams.get("day") || 1);
  const kind = url.searchParams.get("kind");
  const clauses = ["day_num=?"]; const args: any[] = [day];
  if (kind === "word" || kind === "collocation") { clauses.push("kind=?"); args.push(kind); }
  return { day, words: db.prepare(`SELECT * FROM vocabulary WHERE ${clauses.join(" AND ")} ORDER BY id`).all(...args), due: db.prepare("SELECT * FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=? ORDER BY next_review LIMIT 50").all(now()) };
};
