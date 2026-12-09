// Learning engine: topics, lessons, mastery, lesson-read resume tracking, and
// the SAT workspace surfaces (topic grids, overview, progress). Lesson
// completion effects (task completed + learned + revision enrollment) live in
// the shared applyLessonCompletion, invoked by both the task toggle and the
// on-page completion CTA.
import { now } from "../http/respond.ts";

export const applyLessonCompletion = (db: any, topicId: string) => {
  db.prepare("UPDATE mastery SET status=CASE WHEN status='not-started' THEN 'learned' ELSE status END,lesson_completed_at=COALESCE(lesson_completed_at,?) WHERE topic_id=?", now(), topicId);
  db.prepare("INSERT OR IGNORE INTO revision_queue(topic_id,next_due,interval_days,difficulty) VALUES(?,?,1,'normal')").run(topicId, now());
};

export const topicRows = (db: any) =>
  (db.prepare(`SELECT t.*,m.status AS mastery_status,m.attempt_count,m.correct_count,m.hard_attempts,m.last_practice_at,m.mastered_at,m.lesson_completed_at,m.lessons_read
  FROM topics t LEFT JOIN mastery m ON m.topic_id=t.id ORDER BY CASE t.subject WHEN 'Math' THEN 0 ELSE 1 END,t.domain,t.title`).all() as any[])
  .map((t:any)=>({...t,skills:JSON.parse(t.skills_json),prerequisites:JSON.parse(t.prerequisites_json),content:JSON.parse(t.content_json),mastery:{status:t.mastery_status,attempts:t.attempt_count,correct:t.correct_count,hardAttempts:t.hard_attempts,lastPracticeAt:t.last_practice_at,masteredAt:t.mastered_at,lessonCompletedAt:t.lesson_completed_at,lessonsRead:t.lessons_read}}));

export const topicCards = (db: any, subject?: string) => {
  const where = subject === "math" ? "WHERE t.subject='Math'" : subject === "rw" ? "WHERE t.subject='Reading & Writing'" : "";
  return (db.prepare(`SELECT t.id,t.subject,t.domain,t.title,t.summary,t.skills_json,t.prerequisites_json,m.status AS mastery_status,m.attempt_count,m.correct_count,m.lessons_read,
    (SELECT COUNT(*) FROM questions q WHERE q.topic_id=t.id) AS question_count
    FROM topics t LEFT JOIN mastery m ON m.topic_id=t.id ${where}
    ORDER BY CASE t.subject WHEN 'Math' THEN 0 ELSE 1 END,t.domain,t.title`).all() as any[])
    .map((t) => ({ ...t, skills: JSON.parse(t.skills_json), prerequisites: JSON.parse(t.prerequisites_json), mastery: { status: t.mastery_status, attempts: t.attempt_count, correct: t.correct_count, lessonsRead: t.lessons_read } }));
};

export const getTopic = (db: any, id: string) => {
  const topic = db.prepare("SELECT * FROM topics WHERE id=?").get(id);
  if (!topic) return null;
  const mastery = db.prepare("SELECT * FROM mastery WHERE topic_id=?").get(id);
  const questions = (db.prepare("SELECT * FROM questions WHERE topic_id=? ORDER BY CASE difficulty WHEN 'Easy' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END,id").all(id) as any[])
    .map((q:any)=>({...q,choices:JSON.parse(q.choices_json),hints:JSON.parse(q.hints_json),distractors:JSON.parse(q.distractors_json)}));
  const lessons = (db.prepare("SELECT id,page,content_json FROM lessons WHERE topic_id=? ORDER BY CASE page WHEN 'foundation' THEN 0 ELSE 1 END").all(id) as any[])
    .map((l:any)=>({...l,content:JSON.parse(l.content_json)}));
  const related = JSON.parse((topic as any).prerequisites_json).map((pid:string)=>db.prepare("SELECT id,title,domain,subject FROM topics WHERE id=?").get(pid)).filter(Boolean);
  return { topic:{...(topic as any),skills:JSON.parse((topic as any).skills_json),prerequisites:JSON.parse((topic as any).prerequisites_json),content:JSON.parse((topic as any).content_json)},mastery,questions,lessons,related };
};

export const markLessonRead = (db: any, key: string) => {
  const lesson = db.prepare("SELECT * FROM lessons WHERE id=?").get(key) as any;
  if (!lesson) return { error: "Lesson not found.", status: 404 as const } as const;
  db.prepare("UPDATE mastery SET lessons_read=? WHERE topic_id=?").run(lesson.page, lesson.topic_id);
  return { ok: true, lessonsRead: lesson.page } as const;
};

// Lesson-key helper for the API: 'topicId-foundation' -> lesson row.
export const parseLessonKey = (key: string) => {
  const match = key.match(/^([^-]+.*?)-(foundation|advanced)$/);
  return match ? { topicId: match[1], page: match[2] } : null;
};

export const satOverview = (db: any) => {
  const topics = topicRows(db);
  const byDomain: Record<string, { total: number; started: number; mastered: number; accuracy: number | null; attempts: number }> = {};
  for (const t of topics) {
    const key = `${t.subject} · ${t.domain}`;
    byDomain[key] ??= { total: 0, started: 0, mastered: 0, accuracy: null, attempts: 0 };
    byDomain[key].total += 1;
    if (t.mastery.status !== "not-started") byDomain[key].started += 1;
    if (t.mastery.status === "mastered") byDomain[key].mastered += 1;
    byDomain[key].attempts += Number(t.mastery.attempts || 0);
  }
  const attemptAgg = (db.prepare(`SELECT t.subject, COUNT(a.id) AS attempts, SUM(a.correct) AS correct FROM attempts a JOIN topics t ON t.id=a.topic_id GROUP BY t.subject`).all() as any[]);
  for (const [key, agg] of Object.entries(byDomain)) {
    const subject = key.split(" · ")[0];
    const row = attemptAgg.find((r) => r.subject === subject);
    agg.accuracy = row && row.attempts ? Math.round(100 * row.correct / row.attempts) : null;
  }
  const resume = topics
    .filter((t) => t.mastery.lessonsRead && !t.mastery.lessonCompletedAt)
    .map((t) => ({ id: t.id, title: t.title, lessonsRead: t.mastery.lessonsRead }));
  const mocks = db.prepare("SELECT id,planned_day,test_date,rw_score,math_score,total_score,submitted_at FROM mock_tests ORDER BY id").all();
  const desmosCount = Number((db.prepare("SELECT COUNT(*) AS n FROM desmos_lessons").get() as any).n);
  const vocabCoverage = (db.prepare("SELECT day_num, COUNT(*) AS total, SUM(CASE WHEN status!='new' THEN 1 ELSE 0 END) AS touched FROM vocabulary GROUP BY day_num ORDER BY day_num").all() as any[])
    .map((v) => ({ day: v.day_num, total: Number(v.total), touched: Number(v.touched || 0) }));
  return { domains: byDomain, resume, mocks, desmosCount, vocabCoverage, topicCount: topics.length };
};

export const satProgress = (db: any) => {
  const topics = topicRows(db);
  const counts: Record<string, number> = {};
  for (const t of topics) counts[t.mastery.status] = (counts[t.mastery.status] || 0) + 1;
  const domainDifficulty = (db.prepare(`SELECT t.domain, q.difficulty, COUNT(a.id) AS attempts, SUM(a.correct) AS correct
    FROM attempts a JOIN questions q ON q.id=a.question_id JOIN topics t ON t.id=a.topic_id GROUP BY t.domain,q.difficulty ORDER BY t.domain,q.difficulty`).all() as any[])
    .map((r) => ({ domain: r.domain, difficulty: r.difficulty, attempts: Number(r.attempts), accuracy: r.attempts ? Math.round(100 * r.correct / r.attempts) : null }));
  const needingWork = topics
    .filter((t) => t.mastery.attempts >= 3 && (t.mastery.correct / Math.max(1, t.mastery.attempts)) < 0.7)
    .map((t) => ({ id: t.id, title: t.title, domain: t.domain, attempts: t.mastery.attempts, correct: t.mastery.correct }));
  return { counts, domainDifficulty, needingWork, topics: topics.map((t) => ({ id: t.id, title: t.title, domain: t.domain, subject: t.subject, status: t.mastery.status, attempts: t.mastery.attempts, correct: t.mastery.correct })) };
};
