// Server-side practice/exam sessions: resumable, server-authoritative timing.
// Learning sessions reveal verdicts per question; exam sessions reveal nothing
// until finish. Official module composition constants are pinned here:
// 27 R&W questions / 32 minutes; 22 Math questions / 35 minutes.
import { now } from "../http/respond.ts";
import { recordAttempt } from "./practice.ts";

export const EXAM_MODULES = [
  { id: "rw", label: "Reading & Writing", questions: 27, minutes: 32 },
  { id: "math", label: "Math", questions: 22, minutes: 35 },
] as const;

const shuffle = <T>(list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const questionCards = (db: any, ids: string[], mode: "learning" | "exam") =>
  (db.prepare(`SELECT q.*, t.title AS topic_title, t.domain AS topic_domain, t.subject FROM questions q JOIN topics t ON t.id=q.topic_id WHERE q.id IN (${ids.map(() => "?").join(",")})`).all(...ids) as any[])
  .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  .map((q) => mode === "learning"
    ? { id: q.id, topicId: q.topic_id, topicTitle: q.topic_title, domain: q.topic_domain, subject: q.subject, difficulty: q.difficulty,
        stem: q.stem, passage: q.passage || null, questionType: q.question_type, choices: JSON.parse(q.choices_json),
        hints: JSON.parse(q.hints_json), seconds: q.seconds }
    : { id: q.id, topicId: q.topic_id, topicTitle: q.topic_title, domain: q.topic_domain, subject: q.subject, difficulty: q.difficulty,
        stem: q.stem, passage: q.passage || null, questionType: q.question_type,
        choices: q.question_type === "mcq" ? JSON.parse(q.choices_json) : [] }); // exam cards: no answers, hints, or explanations

export const createSession = (db: any, body: any) => {
  const mode = body.mode === "exam" ? "exam" : "learning";
  const filters = (body.filters && typeof body.filters === "object" && !Array.isArray(body.filters)) ? body.filters : {};

  let ids: string[];
  let examState: string | null = null;

  if (Array.isArray(body.questionIds) && body.questionIds.length) {
    ids = body.questionIds.map((q: any) => String(q));
    const real = (db.prepare(`SELECT id FROM questions WHERE id IN (${ids.map(() => "?").join(",")})`).all(...ids) as any[]).map((r) => r.id);
    ids = ids.filter((id) => real.includes(id));
    if (!ids.length) return { error: "No valid questions were selected.", status: 400 as const } as const;
    if (mode === "exam") {
      const minutes = Number(body.examMinutes);
      const module = EXAM_MODULES.find((m) => m.minutes === minutes) || EXAM_MODULES.find((m) => m.id === body.examModule);
      const mins = module ? module.minutes : (Number.isFinite(minutes) && minutes >= 5 && minutes <= 60 ? minutes : 32);
      examState = JSON.stringify({ startedAt: now(), endsAt: new Date(Date.now() + mins * 60000).toISOString(), flags: {}, submittedAt: null, minutes: mins });
    }
  } else if (mode === "exam") {
    const subject = body.subject === "math" ? "Math" : body.subject === "rw" ? "Reading & Writing" : String(body.subject || "");
    const moduleId = subject === "Math" ? "math" : subject === "Reading & Writing" ? "rw" : String(body.examModule || "rw");
    const module = EXAM_MODULES.find((m) => m.id === moduleId) || EXAM_MODULES[0];
    const pool = (db.prepare(`SELECT q.id FROM questions q JOIN topics t ON t.id=q.topic_id WHERE t.subject=? ORDER BY q.id`).all(module.id === "math" ? "Math" : "Reading & Writing") as any[]).map((r) => r.id);
    ids = shuffle(pool).slice(0, module.questions);
    examState = JSON.stringify({ startedAt: now(), endsAt: new Date(Date.now() + module.minutes * 60000).toISOString(), flags: {}, submittedAt: null, minutes: module.minutes, module: module.id });
  } else {
    const clauses: string[] = []; const args: any[] = [];
    if (filters.topic) { clauses.push("q.topic_id=?"); args.push(filters.topic); }
    if (filters.subject) { clauses.push("t.subject=?"); args.push(filters.subject); }
    if (filters.domain) { clauses.push("q.domain=?"); args.push(filters.domain); }
    if (filters.difficulty) { clauses.push("q.difficulty=?"); args.push(filters.difficulty); }
    const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
    const size = Math.max(1, Math.min(40, Number(body.size || filters.size || 10)));
    const pool = (db.prepare(`SELECT q.id FROM questions q JOIN topics t ON t.id=q.topic_id ${where} ORDER BY q.id`).all(...args) as any[]).map((r) => r.id);
    if (!pool.length) return { error: "No questions match the selected filters.", status: 400 as const } as const;
    ids = shuffle(pool).slice(0, Math.min(size, pool.length));
  }

  const result = db.prepare("INSERT INTO practice_sessions(mode,filters_json,question_ids_json,current_index,exam_state_json,started_at,updated_at) VALUES(?,?,?,?,?,?,?)")
    .run(mode, JSON.stringify(filters), JSON.stringify(ids), 0, examState, now(), now());
  const sessionId = Number(result.lastInsertRowid);
  return { sessionId, questions: questionCards(db, ids, mode as "learning" | "exam"), ...(mode === "exam" && examState ? { exam: JSON.parse(examState) } : {}) } as const;
};

export const getSession = (db: any, id: number) => {
  const session = db.prepare("SELECT * FROM practice_sessions WHERE id=?").get(id) as any;
  if (!session) return { error: "Practice session not found.", status: 404 as const } as const;
  const ids: string[] = JSON.parse(session.question_ids_json);
  const attempts = (db.prepare(`SELECT a.id,a.question_id,a.selected_answer,a.correct,a.confidence,a.time_ms,a.created_at FROM attempts a WHERE a.id IN (
      SELECT attempt_id FROM session_attempts WHERE session_id=?)`).all(id) as any[]);
  return {
    session: {
      id: session.id, mode: session.mode, filters: JSON.parse(session.filters_json), currentIndex: session.current_index,
      questionIds: ids, exam: session.exam_state_json ? JSON.parse(session.exam_state_json) : null,
      startedAt: session.started_at, finishedAt: session.finished_at,
    },
    questions: questionCards(db, ids, session.mode),
    answered: attempts,
  } as const;
};

export const sessionAttempt = (db: any, id: number, body: any) => {
  const session = db.prepare("SELECT * FROM practice_sessions WHERE id=?").get(id) as any;
  if (!session) return { error: "Practice session not found.", status: 404 as const } as const;
  if (session.finished_at) return { error: "This session is already finished.", status: 400 as const } as const;
  const ids: string[] = JSON.parse(session.question_ids_json);
  const questionId = String(body.questionId || "");
  const index = ids.indexOf(questionId);
  if (index === -1) return { error: "Question is not part of this session.", status: 400 as const } as const;
  if (session.mode === "exam") {
    const exam = JSON.parse(session.exam_state_json || "{}");
    if (new Date() > new Date(exam.endsAt)) {
      // Server-authoritative window enforcement: late attempts are recorded
      // as expired rather than silently accepted.
      return { error: "The examination window has ended. Submit the module to see your results.", status: 409 as const } as const;
    }
  }
  const verdict = recordAttempt(db, { ...body, mode: session.mode === "exam" ? "exam" : "learning" });
  if ("error" in (verdict as any)) return verdict as any;
  db.prepare("INSERT INTO session_attempts(session_id,attempt_id,question_id,answered_at) VALUES(?,?,?,?)").run(id, (verdict as any).attemptId, questionId, now());
  db.prepare("UPDATE practice_sessions SET current_index=?,updated_at=? WHERE id=?").run(index + 1, now(), id);
  if (session.mode === "learning") {
    return { ok: true, recorded: true, ...(verdict as any) } as const;
  }
  // Examination mode: no reveal before submit.
  return { ok: true, recorded: true, questionIndex: index } as const;
};


export const finishSession = (db: any, id: number) => {
  const session = db.prepare("SELECT * FROM practice_sessions WHERE id=?").get(id) as any;
  if (!session) return { error: "Practice session not found.", status: 404 as const } as const;
  if (session.finished_at) return { error: "This session is already finished.", status: 400 as const } as const;
  const ids: string[] = JSON.parse(session.question_ids_json);
  const links = (db.prepare("SELECT attempt_id,question_id FROM session_attempts WHERE session_id=? ORDER BY id").all(id) as any[]);
  const attemptIds = links.map((l) => l.attempt_id);
  const attempts = attemptIds.length
    ? (db.prepare(`SELECT a.*,q.stem,q.choices_json,q.answer_index,q.explanation,q.question_type,q.difficulty FROM attempts a JOIN questions q ON q.id=a.question_id WHERE a.id IN (${attemptIds.map(() => "?").join(",")})`).all(...attemptIds) as any[])
    : [];
  const perQuestion = ids.map((qid) => {
    const attempt = attempts.find((a) => a.question_id === qid);
    if (!attempt) return { questionId: qid, answered: false };
    return {
      questionId: qid, answered: true, selectedAnswer: attempt.selected_answer, correct: Boolean(attempt.correct),
      answer: attempt.question_type === "spr" ? JSON.parse(attempt.choices_json)[0] : attempt.answer_index,
      explanation: attempt.explanation, difficulty: attempt.difficulty, timeMs: attempt.time_ms, confidence: attempt.confidence,
    };
  });
  const correct = perQuestion.filter((q) => q.correct).length;
  const answered = perQuestion.filter((q) => q.answered).length;
  let timing: any = null;
  if (session.mode === "exam" && session.exam_state_json) {
    const exam = JSON.parse(session.exam_state_json);
    const finishedAt = now();
    timing = { startedAt: exam.startedAt, endsAt: exam.endsAt, finishedAt, withinWindow: new Date(finishedAt) <= new Date(exam.endsAt) };
  }
  const summary = {
    mode: session.mode, questions: ids.length, answered, correct,
    accuracy: answered ? Math.round(100 * correct / answered) : null,
    totalSeconds: attempts.reduce((n: number, a: any) => n + Math.round(Number(a.time_ms || 0) / 1000), 0),
    timing,
  };
  db.prepare("UPDATE practice_sessions SET finished_at=?,updated_at=?,exam_state_json=? WHERE id=?").run(now(), now(), session.mode === "exam" && session.exam_state_json ? JSON.stringify({ ...JSON.parse(session.exam_state_json), submittedAt: now() }) : session.exam_state_json, id);
  return { ok: true, summary, questions: perQuestion } as const;
};

// Defensive for databases migrated before session links existed (normally
// created by the v4 migration DDL).
export function ensureSessionLinks(db: any) {
  db.exec(`CREATE TABLE IF NOT EXISTS session_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES practice_sessions(id),
    attempt_id INTEGER NOT NULL,
    question_id TEXT NOT NULL,
    answered_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_session_attempts_session ON session_attempts(session_id);`);
}
