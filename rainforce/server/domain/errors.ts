// Error-log v2 (2.1): the closed error loop behind the daily tribunal.
//
// Taxonomy (five categories, exactly one per miss):
//   concept       — the knowledge itself was missing
//   trap          — the distractor logic won
//   careless      — misread stem, arithmetic slip, mismatched columns
//   pace          — ran out of time or rushed
//   knowledge-gap — a word or term was unknown
//
// Capture: wrong attempts auto-create an OPEN entry (category null until the
// learner classifies it; 30-second capture). Vocabulary misses recorded via
// reviewVocab('missed') create vocabulary-kind entries the same way.
//
// Exit rule (the part that converts logs into score): an error is cleared
// only after TWO CONSECUTIVE correct re-quizzes on its spaced rungs
// (ladder 2-4-7-14-21 days). Cleared-once is not cleared. Cleared rows are
// retained — history is never erased; only the status flips.
//
// Hypercorrection ordering (Butterfield & Metcalfe 2001; Butler et al.
// 2011): confident-wrong items surface first in the tribunal queue.
import { now } from "../http/respond.ts";

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (db:any, sql:string,...args:any[]) => db.prepare(sql).run(...args);

export const ERROR_CATEGORIES = ["concept", "trap", "careless", "pace", "knowledge-gap"] as const;
const LADDER = [2, 4, 7, 14, 21] as const;

export const captureAttemptError = (db: any, attemptId: number, questionId: string, topicId: string, confidence: string | null) => {
  // One open entry per attempt; idempotent under session retries.
  const existing = get(db, "SELECT id FROM error_entries WHERE attempt_id=?", attemptId);
  if (existing) return Number((existing as any).id);
  const result = run(db, `INSERT INTO error_entries(kind,attempt_id,question_id,topic_id,confidence,status,clean_streak,ladder_step,next_due,created_at,updated_at)
    VALUES('question',?,?,?,?, 'open', 0, 0, ?, ?, ?)`,
    attemptId, questionId, topicId, confidence, new Date(Date.now() + LADDER[0] * 86400000).toISOString(), now(), now());
  return Number(result.lastInsertRowid);
};

export const captureVocabError = (db: any, vocabularyId: number) => {
  // Vocabulary misses already live in the SRS ladder; the tribunal entry only
  // tracks them until two clean re-quizzes, mirroring the question path.
  const open = get(db, "SELECT id FROM error_entries WHERE kind='vocabulary' AND vocabulary_id=? AND status='open'", vocabularyId);
  if (open) return Number((open as any).id);
  const word = get(db, "SELECT next_review FROM vocabulary WHERE id=?", vocabularyId) as any;
  const due = word?.next_review ?? new Date(Date.now() + LADDER[0] * 86400000).toISOString();
  const result = run(db, `INSERT INTO error_entries(kind,vocabulary_id,topic_id,status,clean_streak,ladder_step,next_due,created_at,updated_at)
    VALUES('vocabulary',?,NULL,'open',0,0,?,?,?)`, vocabularyId, due, now(), now());
  return Number(result.lastInsertRowid);
};

const serialize = (row: any) => ({
  id: row.id, kind: row.kind, attemptId: row.attempt_id, vocabularyId: row.vocabulary_id, mockId: row.mock_id,
  questionId: row.question_id, topicId: row.topic_id, category: row.category,
  missedClue: row.missed_clue, correctReasoning: row.correct_reasoning, lesson: row.lesson,
  confidence: row.confidence, status: row.status, cleanStreak: row.clean_streak,
  ladderStep: row.ladder_step, nextDue: row.next_due, clearedAt: row.cleared_at,
  createdAt: row.created_at, updatedAt: row.updated_at,
});

export const listErrors = (db: any, url: URL) => {
  const status = url.searchParams.get("status");
  const category = url.searchParams.get("category");
  const topic = url.searchParams.get("topic");
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get("pageSize") || 50)));
  const clauses: string[] = []; const args: any[] = [];
  if (status) { clauses.push("e.status=?"); args.push(status); }
  if (category) { clauses.push("e.category=?"); args.push(category); }
  if (topic) { clauses.push("e.topic_id=?"); args.push(topic); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const total = Number((get(db, `SELECT COUNT(*) AS n FROM error_entries e ${where}`, ...args) as any).n || 0);
  const items = (all(db, `
    SELECT e.*, t.title AS topic_title, q.stem AS question_stem, v.word AS vocab_word
    FROM error_entries e
    LEFT JOIN topics t ON t.id = e.topic_id
    LEFT JOIN questions q ON q.id = e.question_id
    LEFT JOIN vocabulary v ON v.id = e.vocabulary_id
    ${where} ORDER BY e.status='open' DESC, e.updated_at DESC LIMIT ? OFFSET ?`, ...args, pageSize, (page - 1) * pageSize) as any[])
    .map((row) => ({ ...serialize(row), topicTitle: row.topic_title, questionStem: row.question_stem, vocabWord: row.vocab_word }));
  return { items, page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
};

export const classifyError = (db: any, id: number, body: any) => {
  const row = get(db, "SELECT * FROM error_entries WHERE id=?", id) as any;
  if (!row) return { error: "Error entry not found.", status: 404 } as const;
  const category = body?.category;
  if (category !== null && category !== undefined && !(ERROR_CATEGORIES as readonly string[]).includes(String(category))) {
    return { error: "Category must be one of: concept, trap, careless, pace, knowledge-gap.", status: 400 } as const;
  }
  const missedClue = body?.missedClue !== undefined && body?.missedClue !== null ? String(body.missedClue).trim().slice(0, 400) : row.missed_clue;
  const correctReasoning = body?.correctReasoning !== undefined && body?.correctReasoning !== null ? String(body.correctReasoning).trim().slice(0, 400) : row.correct_reasoning;
  const lesson = body?.lesson !== undefined && body?.lesson !== null ? String(body.lesson).trim().slice(0, 300) : row.lesson;
  if (lesson && !/^when i see .+, i will .+/i.test(lesson) && lesson.length > 0) {
    // One-line lesson rule: keep it actionable. Soft guidance, not a rejection.
    void 0;
  }
  run(db, "UPDATE error_entries SET category=?,missed_clue=?,correct_reasoning=?,lesson=?,updated_at=? WHERE id=?",
    category === undefined ? row.category : category === null ? null : String(category),
    missedClue, correctReasoning, lesson, now(), id);
  return { ok: true, entry: serialize(get(db, "SELECT * FROM error_entries WHERE id=?", id)) } as const;
};

// Re-quiz verdict on an open error. Correct advances the ladder; two clean in
// a row clears it. A wrong re-quiz resets the streak and shortens the rung.
export const requizError = (db: any, id: number, correct: boolean) => {
  const row = get(db, "SELECT * FROM error_entries WHERE id=?", id) as any;
  if (!row) return { error: "Error entry not found.", status: 404 } as const;
  if (row.status === "cleared") return { error: "This error is already cleared.", status: 400 } as const;
  const step = Number(row.ladder_step);
  if (correct) {
    const streak = Number(row.clean_streak) + 1;
    if (streak >= 2) {
      // Exit rule satisfied: two consecutive clean re-quizzes.
      run(db, "UPDATE error_entries SET clean_streak=?,status='cleared',cleared_at=?,next_due=NULL,updated_at=? WHERE id=?", streak, now(), now(), id);
      return { ok: true, status: "cleared", cleanStreak: streak, note: "Exit rule met: two consecutive clean re-quizzes. The entry is retained as history." } as const;
    }
    const nextStep = Math.min(step + 1, LADDER.length - 1);
    const due = new Date(Date.now() + LADDER[nextStep] * 86400000).toISOString();
    run(db, "UPDATE error_entries SET clean_streak=?,ladder_step=?,next_due=?,updated_at=? WHERE id=?", streak, nextStep, due, now(), id);
    return { ok: true, status: "open", cleanStreak: streak, nextDue: due, note: "One clean re-quiz. A second consecutive clean re-quiz clears the error." } as const;
  }
  const due = new Date(Date.now() + LADDER[0] * 86400000).toISOString();
  run(db, "UPDATE error_entries SET clean_streak=0,ladder_step=0,next_due=?,updated_at=? WHERE id=?", due, now(), id);
  return { ok: true, status: "open", cleanStreak: 0, nextDue: due, note: "Wrong re-quiz: the streak resets and the error returns to the first rung." } as const;
};

// The tribunal queue: open errors, confident-wrong first (hypercorrection
// ordering), then by due date. Plus the queue stats the daily block needs.
export const tribunal = (db: any) => {
  const open = (all(db, `
    SELECT e.*, t.title AS topic_title, q.stem AS question_stem, v.word AS vocab_word
    FROM error_entries e
    LEFT JOIN topics t ON t.id = e.topic_id
    LEFT JOIN questions q ON q.id = e.question_id
    LEFT JOIN vocabulary v ON v.id = e.vocabulary_id
    WHERE e.status='open'
    ORDER BY CASE e.confidence WHEN 'sure' THEN 0 WHEN 'guess' THEN 1 WHEN 'unsure' THEN 2 ELSE 3 END, e.next_due ASC`) as any[])
    .map((row) => ({ ...serialize(row), topicTitle: row.topic_title, questionStem: row.question_stem, vocabWord: row.vocab_word }));
  const dueNow = open.filter((e) => e.nextDue && new Date(e.nextDue) <= new Date(nowIso()));
  const stats = get(db, "SELECT COUNT(*) AS total, SUM(CASE WHEN status='cleared' THEN 1 ELSE 0 END) AS cleared, SUM(CASE WHEN status='open' THEN 1 ELSE 0 END) AS open, SUM(CASE WHEN status='open' AND category IS NULL THEN 1 ELSE 0 END) AS unclassified FROM error_entries") as any;
  const byCategory: Record<string, number> = {};
  for (const row of all(db, "SELECT category, COUNT(*) AS n FROM error_entries WHERE category IS NOT NULL GROUP BY category") as any[]) byCategory[row.category] = Number(row.n);
  return {
    queue: dueNow,
    openAll: open,
    stats: {
      total: Number(stats?.total || 0), cleared: Number(stats?.cleared || 0), open: Number(stats?.open || 0),
      unclassified: Number(stats?.unclassified || 0), dueNow: dueNow.length,
      clearRate: Number(stats?.total || 0) > 0 ? Math.round(100 * Number(stats.cleared || 0) / Number(stats.total)) : null,
    },
    byCategory,
    note: "Tribunal order: confident-wrong first (hypercorrection), then by due date. No error leaves the log until it has been answered correctly twice in a row on two different rungs.",
  };
};

// Re-quiz material for a queue item: the question card (learning view) or the
// vocabulary item, without revealing the answer.
export const requizCard = (db: any, id: number) => {
  const row = get(db, "SELECT * FROM error_entries WHERE id=?", id) as any;
  if (!row) return { error: "Error entry not found.", status: 404 } as const;
  if (row.kind === "question") {
    const q = get(db, "SELECT id, topic_id, stem, passage, question_type, choices_json, difficulty FROM questions WHERE id=?", row.question_id) as any;
    if (!q) return { error: "The question for this error no longer exists.", status: 404 } as const;
    return { kind: "question", questionId: q.id, topicId: q.topic_id, stem: q.stem, passage: q.passage || null, questionType: q.question_type,
      choices: q.question_type === "mcq" ? JSON.parse(q.choices_json) : [], difficulty: q.difficulty } as const;
  }
  if (row.kind === "vocabulary") {
    const v = get(db, "SELECT id, word, definition, example FROM vocabulary WHERE id=?", row.vocabulary_id) as any;
    if (!v) return { error: "The vocabulary item for this error no longer exists.", status: 404 } as const;
    return { kind: "vocabulary", vocabularyId: v.id, word: v.word } as const;
  }
  return { kind: "mock", note: "Mock errors are classified and reviewed with the score report; there is no in-app re-quiz card." } as const;
};

const nowIso = () => new Date().toISOString();
