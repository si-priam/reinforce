// Practice engine: question listing, attempt recording (logic ported verbatim
// from 1.2.2, including the numeric SPR parser), and the mistake library feed.
// Session lifecycle lives in sessions.ts. 2.1: wrong attempts also open an
// error-log entry for the daily tribunal (capture, then classify).
import { now } from "../http/respond.ts";
import { captureAttemptError } from "./errors.ts";

// Ported verbatim from the 1.2.2 /api/practice/attempt handler.
export const parseNumericAnswer = (value: string): number | null => {
  const text = value.replace(/[−–]/g, "-").replace(/,/g, "").replace(/[$%\s]/g, "");
  const fraction = text.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fraction) { const denominator = Number(fraction[2]); return denominator === 0 ? null : Number(fraction[1]) / denominator; }
  const number = Number(text);
  return text !== "" && Number.isFinite(number) ? number : null;
};

export const questionsList = (db: any, url: URL) => {
  const filters: any = {};
  if (url.searchParams.get("topic")) filters.topic = url.searchParams.get("topic");
  if (url.searchParams.get("subject")) filters.subject = url.searchParams.get("subject");
  if (url.searchParams.get("domain")) filters.domain = url.searchParams.get("domain");
  if (url.searchParams.get("difficulty")) filters.difficulty = url.searchParams.get("difficulty");
  const clauses: string[] = []; const args: any[] = [];
  if (filters.topic) { clauses.push("q.topic_id=?"); args.push(filters.topic); }
  if (filters.subject) { clauses.push("t.subject=?"); args.push(filters.subject); }
  if (filters.domain) { clauses.push("q.domain=?"); args.push(filters.domain); }
  if (filters.difficulty) { clauses.push("q.difficulty=?"); args.push(filters.difficulty); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const limit = Math.max(1, Math.min(120, Number(url.searchParams.get("limit") || 120)));
  const rows = (db.prepare(`SELECT q.* FROM questions q JOIN topics t ON t.id=q.topic_id ${where} ORDER BY q.id LIMIT ${limit}`).all(...args) as any[])
    .map((q: any) => ({ ...q, choices: JSON.parse(q.choices_json), hints: JSON.parse(q.hints_json), distractors: JSON.parse(q.distractors_json) }));
  return { questions: rows, filters, count: rows.length, notice: "Original SAT-style items authored for this application; they are not official College Board questions." };
};

// The shared attempt-recording path: validation, correctness, mastery update,
// revision enrollment. Returns the verdict response pieces; session vs.
// standalone endpoints only differ in envelope.
export const recordAttempt = (db: any, body: any) => {
  const question = db.prepare("SELECT * FROM questions WHERE id=?").get(String(body.questionId || "")) as any;
  if (!question) return { error: "Question not found.", status: 404 as const } as const;
  const selected = String(body.selectedAnswer ?? "").trim();
  if (!selected) return { error: "Enter or select an answer before submitting.", status: 400 as const } as const;
  const isSpr = question.question_type === "spr";
  const accepted = JSON.parse(question.choices_json);
  const entered = parseNumericAnswer(selected);
  const correct = isSpr ? (entered !== null && Math.abs(entered - Number(accepted[0])) < 1e-8) : selected === String(question.answer_index);
  const mode = body.mode === "exam" ? "exam" : "learning";
  const timeMs = Math.max(0, Math.min(3600000, Number(body.timeMs) || 0));
  const confidence = ["sure", "unsure", "guess", null].includes(body.confidence) ? body.confidence : null;
  db.prepare("INSERT INTO attempts(question_id,topic_id,selected_answer,correct,mode,time_ms,confidence,created_at) VALUES(?,?,?,?,?,?,?,?)")
    .run(question.id, question.topic_id, selected, correct ? 1 : 0, mode, timeMs, confidence, now());
  const attemptId = Number((db.prepare("SELECT id FROM attempts ORDER BY id DESC LIMIT 1").get() as any).id);
  if (!correct) {
    // Error-log v2: every wrong attempt opens a tribunal entry (idempotent;
    // the 30-second classification happens later in the tribunal). Exam
    // misses are captured the same way — the tribunal runs after submit.
    captureAttemptError(db, attemptId, question.id, question.topic_id, confidence ?? null);
  }
  const rows = db.prepare("SELECT COUNT(*) AS n,SUM(correct) AS c,SUM(CASE WHEN q.difficulty='Hard' AND a.correct=1 THEN 1 ELSE 0 END) AS hard,MIN(a.created_at) AS first_at,MAX(a.created_at) AS last_at FROM attempts a JOIN questions q ON q.id=a.question_id WHERE a.topic_id=?").get(question.topic_id) as any;
  const n = Number(rows.n || 0), c = Number(rows.c || 0), hard = Number(rows.hard || 0);
  const retention = rows.first_at && rows.last_at && (new Date(rows.last_at).getTime() - new Date(rows.first_at).getTime() >= 86400000);
  let status = "practised", masteredAt: string | null = null;
  const existing = db.prepare("SELECT lesson_completed_at FROM mastery WHERE topic_id=?").get(question.topic_id) as any;
  if (existing?.lesson_completed_at && n >= 6 && c / n >= 0.85 && hard >= 1 && retention) { status = "mastered"; masteredAt = now(); }
  db.prepare("UPDATE mastery SET status=?,attempt_count=?,correct_count=?,hard_attempts=?,last_practice_at=?,mastered_at=COALESCE(mastered_at,?),evidence_json=? WHERE topic_id=?")
    .run(status, n, c, hard, now(), masteredAt, JSON.stringify({ accuracy: c / n, hardCorrect: hard, retentionCheck: Boolean(retention) }), question.topic_id);
  const dueAt = new Date(Date.now() + 2 * 86400000).toISOString();
  db.prepare("INSERT OR IGNORE INTO revision_queue(topic_id,next_due,interval_days,difficulty) VALUES(?,?,2,'normal')").run(question.topic_id, dueAt);
  return {
    ok: true, correct, attemptId,
    correctAnswer: isSpr ? accepted[0] : question.answer_index,
    answerType: isSpr ? "spr" : "mcq",
    explanation: question.explanation,
    distractors: JSON.parse(question.distractors_json),
    hints: JSON.parse(question.hints_json),
    mastery: { status, attempts: n, correct: c, accuracy: Math.round(100 * c / n), hardCorrect: hard, retentionCheck: Boolean(retention) },
  } as const;
};

// Mistake library feed: wrong or low-confidence attempts + missed/uncertain
// vocabulary items, one paged list, re-quiz-able.
export const mistakesFeed = (db: any, url: URL) => {
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.max(1, Math.min(100, Number(url.searchParams.get("pageSize") || 25)));
  const topic = url.searchParams.get("topic");
  const mode = url.searchParams.get("mode");
  const clauses: string[] = ["(a.correct=0 OR a.confidence IN ('unsure','guess'))"];
  const args: any[] = [];
  if (topic) { clauses.push("t.id=?"); args.push(topic); }
  if (mode) { clauses.push("a.mode=?"); args.push(mode); }
  const where = `WHERE ${clauses.join(" AND ")}`;
  const attemptRows = (db.prepare(`SELECT a.id,a.question_id,a.topic_id,t.title AS topic_title,t.domain,a.selected_answer,a.correct,a.mode,a.time_ms,a.confidence,a.created_at,
      q.stem,q.choices_json,q.answer_index,q.explanation,q.question_type,q.difficulty
    FROM attempts a JOIN questions q ON q.id=a.question_id JOIN topics t ON t.id=a.topic_id
    ${where} ORDER BY a.created_at DESC`).all(...args) as any[]);
  const vocabRows = (db.prepare(`SELECT id,word,definition,example,status,next_review,last_review FROM vocabulary WHERE status IN ('uncertain','missed') ORDER BY next_review`).all() as any[]);
  const items: any[] = [];
  for (const r of attemptRows) {
    items.push({ kind: "attempt", attemptId: r.id, questionId: r.question_id, topicId: r.topic_id, topicTitle: r.topic_title, domain: r.domain,
      stem: r.stem, questionType: r.question_type, choices: JSON.parse(r.choices_json), answerIndex: r.answer_index, explanation: r.explanation,
      selectedAnswer: r.selected_answer, correct: Boolean(r.correct), mode: r.mode, confidence: r.confidence, timeMs: r.time_ms, createdAt: r.created_at });
  }
  for (const v of vocabRows) {
    items.push({ kind: "vocabulary", wordId: v.id, word: v.word, definition: v.definition, example: v.example, status: v.status, nextReview: v.next_review });
  }
  const total = items.length;
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
};
