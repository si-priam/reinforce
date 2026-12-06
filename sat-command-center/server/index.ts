import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { TOPICS, QUESTIONS, DESMOS_LESSONS } from "../data/curriculum.ts";
import { VOCABULARY } from "../data/vocabulary.ts";
import { CAMPAIGN, DAY_PLAN, RESOURCES } from "../data/plan.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PUBLIC = join(ROOT, "public");
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";
const home = process.env.HOME || process.cwd();
const dataRoot = process.env.XDG_DATA_HOME || join(home, ".local", "share");
const DATA_DIR = join(dataRoot, "sat-command-center");
const DB_PATH = process.env.SAT_DB_PATH || join(DATA_DIR, "sat.sqlite");
const IS_BUN = typeof Bun !== "undefined";

await mkdir(DATA_DIR, { recursive: true });
let db: any;
if (IS_BUN) {
  const { Database } = await import("bun:sqlite");
  db = new Database(DB_PATH, { create: true });
} else {
  const { DatabaseSync } = await import("node:sqlite");
  db = new DatabaseSync(DB_PATH);
}

db.exec("PRAGMA foreign_keys = ON;");
if (!IS_BUN) db.exec("PRAGMA journal_mode = WAL;");

db.exec(`
CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK(id=1), deadline TEXT NOT NULL, daily_target_hours REAL NOT NULL,
  target_total INTEGER NOT NULL, target_rw INTEGER NOT NULL, target_math INTEGER NOT NULL,
  acceptable_total INTEGER NOT NULL, stretch_total INTEGER NOT NULL, theme TEXT NOT NULL,
  text_size TEXT NOT NULL, density TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS days (
  day_num INTEGER PRIMARY KEY, date TEXT NOT NULL UNIQUE, phase TEXT NOT NULL, focus TEXT NOT NULL,
  math_topic_id TEXT NOT NULL, reading_topic_id TEXT NOT NULL, mock_number INTEGER, desmos_index INTEGER
);
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY, subject TEXT NOT NULL, domain TEXT NOT NULL, title TEXT NOT NULL,
  skills_json TEXT NOT NULL, prerequisites_json TEXT NOT NULL, summary TEXT NOT NULL,
  content_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY, day_num INTEGER NOT NULL REFERENCES days(day_num), sort_order INTEGER NOT NULL,
  kind TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, topic_id TEXT,
  href TEXT NOT NULL, estimate_min INTEGER NOT NULL DEFAULT 0, priority INTEGER NOT NULL DEFAULT 3,
  optional INTEGER NOT NULL DEFAULT 0, completed INTEGER NOT NULL DEFAULT 0, completed_at TEXT,
  UNIQUE(day_num, sort_order)
);
CREATE INDEX IF NOT EXISTS idx_tasks_day ON tasks(day_num, sort_order);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY, topic_id TEXT NOT NULL REFERENCES topics(id), page TEXT NOT NULL,
  content_json TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY, topic_id TEXT NOT NULL REFERENCES topics(id), domain TEXT NOT NULL,
  difficulty TEXT NOT NULL, stem TEXT NOT NULL, passage TEXT, choices_json TEXT NOT NULL,
  answer_index INTEGER NOT NULL, explanation TEXT NOT NULL, distractors_json TEXT NOT NULL,
  hints_json TEXT NOT NULL, seconds INTEGER NOT NULL, question_type TEXT NOT NULL DEFAULT 'mcq'
);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions(topic_id, difficulty);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, question_id TEXT NOT NULL REFERENCES questions(id),
  topic_id TEXT NOT NULL, selected_answer TEXT NOT NULL, correct INTEGER NOT NULL,
  mode TEXT NOT NULL, time_ms INTEGER NOT NULL DEFAULT 0, confidence TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_topic ON attempts(topic_id, created_at);
CREATE TABLE IF NOT EXISTS mastery (
  topic_id TEXT PRIMARY KEY REFERENCES topics(id), status TEXT NOT NULL DEFAULT 'not-started',
  lesson_completed_at TEXT, attempt_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0, hard_attempts INTEGER NOT NULL DEFAULT 0,
  last_practice_at TEXT, mastered_at TEXT, evidence_json TEXT NOT NULL DEFAULT '{}'
);
CREATE TABLE IF NOT EXISTS vocabulary (
  id INTEGER PRIMARY KEY AUTOINCREMENT, day_num INTEGER NOT NULL, word TEXT NOT NULL UNIQUE,
  definition TEXT NOT NULL, example TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
  next_review TEXT, last_review TEXT, correct_streak INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_vocab_day ON vocabulary(day_num, id);
CREATE INDEX IF NOT EXISTS idx_vocab_due ON vocabulary(next_review);
CREATE TABLE IF NOT EXISTS vocabulary_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT, vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id),
  rating TEXT NOT NULL, reviewed_at TEXT NOT NULL, due_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS revision_queue (
  topic_id TEXT PRIMARY KEY REFERENCES topics(id), next_due TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 2, last_review TEXT, difficulty TEXT NOT NULL DEFAULT 'normal'
);
CREATE TABLE IF NOT EXISTS mock_tests (
  id INTEGER PRIMARY KEY, planned_day INTEGER NOT NULL, test_date TEXT NOT NULL,
  rw_score INTEGER, math_score INTEGER, total_score INTEGER, domain_results_json TEXT NOT NULL DEFAULT '{}',
  notes TEXT, submitted_at TEXT
);
CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, access TEXT NOT NULL,
  supports TEXT NOT NULL, url TEXT NOT NULL, recommended TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS desmos_lessons (
  id TEXT PRIMARY KEY, sort_order INTEGER NOT NULL, title TEXT NOT NULL,
  body TEXT NOT NULL, practice TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS app_state (
  id INTEGER PRIMARY KEY CHECK(id=1), last_route TEXT NOT NULL DEFAULT '/', selected_day INTEGER NOT NULL DEFAULT 1,
  last_anchor TEXT, updated_at TEXT NOT NULL
);
`);

const now = () => new Date().toISOString();
const dayDate = (day:number) => new Date(Date.UTC(2026, 11, 6 + day)).toISOString().slice(0, 10);
const slug = (s:string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const byId = new Map(TOPICS.map((t:any) => [t.id, t]));

const migration = db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)");
migration.run(now());

db.prepare(`INSERT OR IGNORE INTO settings(id, deadline, daily_target_hours, target_total, target_rw, target_math, acceptable_total, stretch_total, theme, text_size, density, updated_at)
VALUES(1, ?, ?, ?, ?, ?, ?, ?, 'system', 'comfortable', 'standard', ?)`).run(
  CAMPAIGN.deadline, CAMPAIGN.dailyTargetHours, CAMPAIGN.targetTotal, CAMPAIGN.targetReadingWriting,
  CAMPAIGN.targetMath, CAMPAIGN.acceptableTotal, CAMPAIGN.stretchTotal, now()
);
db.prepare("INSERT OR IGNORE INTO app_state(id,last_route,selected_day,updated_at) VALUES(1,'/',1,?)").run(now());

const insertTopic = db.prepare(`INSERT OR IGNORE INTO topics(id,subject,domain,title,skills_json,prerequisites_json,summary,content_json)
VALUES(?,?,?,?,?,?,?,?)`);
const updateTopic = db.prepare(`UPDATE topics SET subject=?, domain=?, title=?, skills_json=?, prerequisites_json=?, summary=?, content_json=? WHERE id=?`);
for (const topic of TOPICS as any[]) {
  const row = [topic.subject, topic.domain, topic.title, JSON.stringify(topic.skills), JSON.stringify(topic.prerequisites), topic.summary, JSON.stringify(topic)];
  insertTopic.run(topic.id, ...row);
  updateTopic.run(...row, topic.id);
  db.prepare("INSERT OR IGNORE INTO mastery(topic_id,status) VALUES(?,'not-started')").run(topic.id);
  for (const page of ["foundation", "advanced"]) {
    const key = `${topic.id}-${page}`;
    const content = page === "foundation"
      ? { sections: topic.foundation, example: topic.example, title: `${topic.title}: Foundation + Intermediate` }
      : { sections: topic.advanced, example: topic.advancedExample, title: `${topic.title}: Advanced + Complete Revision` };
    db.prepare("INSERT OR IGNORE INTO lessons(id,topic_id,page,content_json,updated_at) VALUES(?,?,?,?,?)")
      .run(key, topic.id, page, JSON.stringify(content), now());
    db.prepare("UPDATE lessons SET content_json=?,updated_at=? WHERE id=?")
      .run(JSON.stringify(content), now(), key);
  }
}

const insertQuestion = db.prepare(`INSERT OR IGNORE INTO questions(id,topic_id,domain,difficulty,stem,passage,choices_json,answer_index,explanation,distractors_json,hints_json,seconds,question_type)
VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const updateQuestion = db.prepare(`UPDATE questions SET topic_id=?,domain=?,difficulty=?,stem=?,passage=?,choices_json=?,answer_index=?,explanation=?,distractors_json=?,hints_json=?,seconds=?,question_type=? WHERE id=?`);
for (const q of QUESTIONS as any[]) {
  const vals = [q.topicId,q.domain,q.difficulty,q.stem,q.passage || null,JSON.stringify(q.choices),q.answer,q.explanation,JSON.stringify(q.distractors),JSON.stringify(q.hints),q.seconds,q.type || "mcq"];
  insertQuestion.run(q.id, ...vals);
  updateQuestion.run(...vals, q.id);
}

const insertDay = db.prepare(`INSERT OR IGNORE INTO days(day_num,date,phase,focus,math_topic_id,reading_topic_id,mock_number,desmos_index)
VALUES(?,?,?,?,?,?,?,?)`);
const updateDay = db.prepare(`UPDATE days SET date=?,phase=?,focus=?,math_topic_id=?,reading_topic_id=?,mock_number=?,desmos_index=? WHERE day_num=?`);
const insertTask = db.prepare(`INSERT OR IGNORE INTO tasks(id,day_num,sort_order,kind,title,description,topic_id,href,estimate_min,priority,optional)
VALUES(?,?,?,?,?,?,?,?,?,?,?)`);
for (const plan of DAY_PLAN as any[]) {
  const date = dayDate(plan.day);
  insertDay.run(plan.day,date,plan.phase,plan.focus,plan.math,plan.reading,plan.mock || null,plan.desmos ?? null);
  updateDay.run(date,plan.phase,plan.focus,plan.math,plan.reading,plan.mock || null,plan.desmos ?? null,plan.day);
  const math = byId.get(plan.math) as any;
  const reading = byId.get(plan.reading) as any;
  const isTaper = plan.day === 19;
  const isCheckpoint = Boolean(plan.mock);
  const tasks = [
    ...(plan.day===1?[{kind:"orientation",title:"Digital SAT orientation · format, modules, and navigation",description:"Learn the current section timing, module structure, two-stage routing, flag/review limits, and no-penalty guessing rule. This is instruction, not a diagnostic test.",topic:null,href:"/resources",minutes:25,priority:0,optional:false}]:[]),
    {kind:"lesson",title:isTaper?`Math recall · ${math.title}`:`Math · ${math.title}`,description:isTaper?"Use short retrieval prompts and one representative example. Do not start new material on the final day.":`Learn the concept from foundations, study the worked example, then complete the checkpoint. ${plan.focus}`,topic:plan.math,href:`/math/${slug(math.domain)}/${plan.math}/${isTaper?"advanced":"foundation"}`,minutes:isTaper?35:isCheckpoint?80:90,priority:1,optional:false},
    {kind:"lesson",title:isTaper?`Reading & Writing recall · ${reading.title}`:`Reading & Writing · ${reading.title}`,description:isTaper?"Recall the core evidence or grammar rule and complete a short check. No heavy new content.":`Read the concise explanation, inspect the worked example, and complete the skill checkpoint.`,topic:plan.reading,href:`/reading/${slug(reading.domain)}/${plan.reading}/${isTaper?"advanced":"foundation"}`,minutes:isTaper?35:isCheckpoint?80:90,priority:1,optional:false},
    isTaper ? {kind:"practice",title:"Short mixed retrieval set",description:"Complete a brief, low-pressure set across both sections. Stop while fresh; this is consolidation, not a final cramming session.",topic:plan.math,href:`/practice?math=${plan.math}&reading=${plan.reading}`,minutes:30,priority:2,optional:false}
      : plan.mock ? {kind:"mock",title:`Official Bluebook Practice Test ${plan.mock}`,description:`Complete one official full-length adaptive test in Bluebook. Use your approved physical device; do not use a virtual machine. Take the official break and record the section scores afterward.`,topic:null,href:`/mocks/day-${plan.day}`,minutes:144,priority:0,optional:false}
      : {kind:"practice",title:"Mixed practice · Math + Reading & Writing",description:`Attempt original SAT-style questions for today's two anchor topics. Use Learning Mode first, then an untimed or timed set as accuracy allows.`,topic:plan.math,href:`/practice?math=${plan.math}&reading=${plan.reading}`,minutes:plan.day===1?95:120,priority:2,optional:false},
    {kind:"vocabulary",title:isTaper?"Vocabulary · fast recall review":"Academic vocabulary · 20 new words",description:isTaper?"Review the week's most uncertain words. Do not add a large new memorization burden today.":`Study today's 20 words in sentence context, then retrieve earlier words that are due. Mark each as Known, Unsure, or Missed. Exposure is not mastery.`,topic:null,href:`/vocabulary/day-${String(plan.day).padStart(2,"0")}`,minutes:isTaper?25:isCheckpoint?40:45,priority:2,optional:false},
    {kind:"revision",title:isTaper?"Final recall · formulas, grammar, and personal error patterns":plan.mock ? "Mock review · record scores and identify priorities" : "Spaced revision · due topics and vocabulary",description:isTaper?"Review your own notebook, core formulas, grammar rules, and only the highest-value recurring errors. Protect recovery.":plan.mock ? "Use the official score report, record section and domain information, then select the two or three highest-impact priorities. Do not invent a scaled score." : "Retrieve key rules and formulas from topics due for review. Prioritize missed or uncertain material; do not re-read entire lessons by default.",topic:null,href:plan.mock?"/mocks":"/revision",minutes:isTaper?45:isCheckpoint?80:75,priority:2,optional:false},
  ];
  if (plan.desmos !== undefined && plan.desmos !== null && !isTaper) {
    const d = DESMOS_LESSONS[plan.desmos] as any;
    tasks.push({kind:"desmos",title:`Desmos mini-course · ${d.title.replace(/^\d+\. /,"")}`,description:d.body,topic:null,href:`/desmos/${d.id}`,minutes:isCheckpoint?26:30,priority:3,optional:plan.day>7});
  }
  if (isTaper) {
    tasks.push({kind:"taper",title:"Final taper · light recall and recovery",description:"Review your own notebook, key formulas, grammar rules, and error patterns. Keep practice short. Do not begin a new heavy topic or trade away sleep.",topic:null,href:"/revision",minutes:60,priority:1,optional:false});
  } else {
    tasks.push({kind:"practice-extension",title:"Targeted drill · close one weak-skill gap",description:"Use the analytics or today's checkpoint to choose one weakness. Work a short, focused set; do not repeat questions mechanically.",topic:plan.reading,href:"/practice",minutes:isCheckpoint?30:30,priority:2,optional:false});
  }
  tasks.forEach((task:any,idx:number)=>insertTask.run(`d${String(plan.day).padStart(2,"0")}-${task.kind}-${idx+1}`,plan.day,idx+1,task.kind,task.title,task.description,task.topic,task.href,task.minutes,task.priority,task.optional?1:0));
}

const insertVocab = db.prepare("INSERT OR IGNORE INTO vocabulary(day_num,word,definition,example) VALUES(?,?,?,?)");
for (const item of VOCABULARY as any[]) insertVocab.run(item.day,item.word,item.definition,item.example);
const insertResource = db.prepare("INSERT OR IGNORE INTO resources(id,name,kind,access,supports,url,recommended) VALUES(?,?,?,?,?,?,?)");
for (const item of RESOURCES as any[]) insertResource.run(item.id,item.name,item.kind,item.access,item.supports,item.url,item.recommended);
const updateResource = db.prepare("UPDATE resources SET name=?,kind=?,access=?,supports=?,url=?,recommended=? WHERE id=?");
for (const item of RESOURCES as any[]) updateResource.run(item.name,item.kind,item.access,item.supports,item.url,item.recommended,item.id);
const insertDesmos = db.prepare("INSERT OR IGNORE INTO desmos_lessons(id,sort_order,title,body,practice) VALUES(?,?,?,?,?)");
for (const [idx,item] of (DESMOS_LESSONS as any[]).entries()) insertDesmos.run(item.id,idx+1,item.title,item.body,item.practice);
for (const n of [1,2]) db.prepare("INSERT OR IGNORE INTO mock_tests(id,planned_day,test_date) VALUES(?,?,?)").run(n,n===1?8:15,dayDate(n===1?8:15));

const json = (data:any,status=200,headers:Record<string,string>={}) => new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8",...headers}});
const err = (message:string,status=400) => json({error:message},status);
const parseBody = async (req:Request) => {
  try { return await req.json(); } catch { throw new Error("Request body must be valid JSON."); }
};
const all = (sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (sql:string,...args:any[]) => db.prepare(sql).run(...args);
const stats = () => {
  const taskCounts = get("SELECT COUNT(*) AS total, SUM(completed) AS completed FROM tasks");
  const attempts = get("SELECT COUNT(*) AS total, SUM(correct) AS correct FROM attempts");
  const masteryCounts = all("SELECT status,COUNT(*) AS count FROM mastery GROUP BY status");
  const weak = all(`SELECT t.id,t.title,t.subject,t.domain,m.attempt_count,m.correct_count,
    ROUND(100.0*m.correct_count/NULLIF(m.attempt_count,0),1) AS accuracy
    FROM mastery m JOIN topics t ON t.id=m.topic_id WHERE m.attempt_count>=3
    ORDER BY accuracy ASC,m.attempt_count DESC LIMIT 5`);
  const mocks = all("SELECT id,planned_day,test_date,rw_score,math_score,total_score,domain_results_json,notes,submitted_at FROM mock_tests ORDER BY id");
  const due = all("SELECT r.topic_id,t.title,t.subject,t.domain,r.next_due,r.interval_days FROM revision_queue r JOIN topics t ON t.id=r.topic_id WHERE r.next_due<=? ORDER BY r.next_due",now());
  const vocabDue = get("SELECT COUNT(*) AS count FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=?",now());
  const attemptGroups = all(`SELECT substr(a.created_at,1,10) AS date,t.id AS topic_id,t.title,t.subject,t.domain,q.difficulty,a.mode,
    COUNT(*) AS attempts,SUM(a.correct) AS correct,ROUND(100.0*SUM(a.correct)/COUNT(*),1) AS accuracy
    FROM attempts a JOIN questions q ON q.id=a.question_id JOIN topics t ON t.id=a.topic_id
    GROUP BY substr(a.created_at,1,10),t.id,q.difficulty,a.mode ORDER BY date DESC,t.subject,t.title LIMIT 1000`);
  return {
    tasks:{total:Number(taskCounts?.total||0),completed:Number(taskCounts?.completed||0)},
    attempts:{total:Number(attempts?.total||0),correct:Number(attempts?.correct||0),accuracy:attempts?.total?Math.round(100*attempts.correct/attempts.total):null},
    mastery:Object.fromEntries(masteryCounts.map((x:any)=>[x.status,Number(x.count)])),
    weakTopics:weak,mocks:mocks.map((m:any)=>({...m,domainResults:JSON.parse(m.domain_results_json||"{}") })),
    dueTopics:due,vocabDue:Number(vocabDue?.count||0),attemptGroups,
  };
};
const currentDay = () => {
  const nowDate = new Date();
  const start = new Date("2026-12-07T00:00:00");
  const diff = Math.floor((new Date(nowDate.toDateString()).getTime()-start.getTime())/86400000)+1;
  return Math.max(1,Math.min(19,diff));
};
const topicRows = () => all(`SELECT t.*,m.status AS mastery_status,m.attempt_count,m.correct_count,m.hard_attempts,m.last_practice_at,m.mastered_at
  FROM topics t LEFT JOIN mastery m ON m.topic_id=t.id ORDER BY CASE t.subject WHEN 'Math' THEN 0 ELSE 1 END,t.domain,t.title`)
  .map((t:any)=>({...t,skills:JSON.parse(t.skills_json),prerequisites:JSON.parse(t.prerequisites_json),content:JSON.parse(t.content_json),mastery:{status:t.mastery_status,attempts:t.attempt_count,correct:t.correct_count,hardAttempts:t.hard_attempts,lastPracticeAt:t.last_practice_at,masteredAt:t.mastered_at}}));

async function api(req:Request,url:URL):Promise<Response> {
  const path=url.pathname;
  try {
    if (path==="/api/health" && req.method==="GET") return json({ok:true,host:HOST,dbPath:DB_PATH,runtime:IS_BUN?"bun":"node-compat",topicCount:TOPICS.length,questionCount:QUESTIONS.length,vocabularyCount:VOCABULARY.length});
    if (path==="/api/bootstrap" && req.method==="GET") {
      const settings=get("SELECT * FROM settings WHERE id=1");
      const state=get("SELECT * FROM app_state WHERE id=1");
      const days=all("SELECT * FROM days ORDER BY day_num").map((d:any)=>({
        ...d, tasks:all("SELECT * FROM tasks WHERE day_num=? ORDER BY sort_order",d.day_num).map((t:any)=>({...t,completed:Boolean(t.completed),optional:Boolean(t.optional)}))
      }));
      const vocabDay=Number(url.searchParams.get("day")||state.selected_day||currentDay());
      const vocab=all("SELECT id,day_num,word,definition,example,status,next_review,last_review,correct_streak FROM vocabulary WHERE day_num=? ORDER BY id",vocabDay);
      const dueVocab=all("SELECT id,day_num,word,definition,example,status,next_review,last_review,correct_streak FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=? ORDER BY next_review LIMIT 40",now());
      const topics=topicRows();
      const resources=all("SELECT * FROM resources ORDER BY kind,name");
      const desmos=all("SELECT * FROM desmos_lessons ORDER BY sort_order");
      return json({campaign:CAMPAIGN,settings,state:{...state,selected_day:Number(state.selected_day)},todayDay:currentDay(),days,topics,vocabulary:{day:vocabDay,words:vocab,due:dueVocab},resources,desmos,stats:stats()});
    }
    if (path.startsWith("/api/topic/") && req.method==="GET") {
      const id=decodeURIComponent(path.split("/").at(-1)||"");
      const topic=get("SELECT * FROM topics WHERE id=?",id); if(!topic) return err("Topic not found.",404);
      const mastery=get("SELECT * FROM mastery WHERE topic_id=?",id);
      const questions=all("SELECT * FROM questions WHERE topic_id=? ORDER BY CASE difficulty WHEN 'Easy' THEN 0 WHEN 'Medium' THEN 1 ELSE 2 END,id",id)
        .map((q:any)=>({...q,choices:JSON.parse(q.choices_json),hints:JSON.parse(q.hints_json),distractors:JSON.parse(q.distractors_json)}));
      const lessons=all("SELECT id,page,content_json FROM lessons WHERE topic_id=? ORDER BY CASE page WHEN 'foundation' THEN 0 ELSE 1 END",id).map((l:any)=>({...l,content:JSON.parse(l.content_json)}));
      const related=JSON.parse(topic.prerequisites_json).map((pid:string)=>get("SELECT id,title,domain,subject FROM topics WHERE id=?",pid)).filter(Boolean);
      return json({topic:{...topic,skills:JSON.parse(topic.skills_json),prerequisites:JSON.parse(topic.prerequisites_json),content:JSON.parse(topic.content_json)},mastery,questions,lessons,related});
    }
    if (path==="/api/vocabulary" && req.method==="GET") {
      const day=Number(url.searchParams.get("day")||1);
      return json({day,words:all("SELECT * FROM vocabulary WHERE day_num=? ORDER BY id",day),due:all("SELECT * FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=? ORDER BY next_review LIMIT 50",now())});
    }
    if (path==="/api/questions" && req.method==="GET") {
      const filters:any={};
      if(url.searchParams.get("topic")) filters.topic=url.searchParams.get("topic");
      if(url.searchParams.get("subject")) filters.subject=url.searchParams.get("subject");
      if(url.searchParams.get("domain")) filters.domain=url.searchParams.get("domain");
      if(url.searchParams.get("difficulty")) filters.difficulty=url.searchParams.get("difficulty");
      const clauses:string[]=[]; const args:any[]=[];
      if(filters.topic){clauses.push("q.topic_id=?");args.push(filters.topic);}
      if(filters.subject){clauses.push("t.subject=?");args.push(filters.subject);}
      if(filters.domain){clauses.push("q.domain=?");args.push(filters.domain);}
      if(filters.difficulty){clauses.push("q.difficulty=?");args.push(filters.difficulty);}
      const where=clauses.length?`WHERE ${clauses.join(" AND ")}`:"";
      const limit=Math.max(1,Math.min(120,Number(url.searchParams.get("limit")||120)));
      const rows=all(`SELECT q.* FROM questions q JOIN topics t ON t.id=q.topic_id ${where} ORDER BY q.id LIMIT ${limit}`,...args)
        .map((q:any)=>({...q,choices:JSON.parse(q.choices_json),hints:JSON.parse(q.hints_json),distractors:JSON.parse(q.distractors_json)}));
      return json({questions:rows,filters,count:rows.length,notice:"Original SAT-style items authored for this application; they are not official College Board questions."});
    }
    if (path==="/api/analytics" && req.method==="GET") {
      return json({stats:stats(),topics:topicRows(),attemptsByDay:all("SELECT substr(created_at,1,10) AS date,COUNT(*) AS attempts,SUM(correct) AS correct FROM attempts GROUP BY substr(created_at,1,10) ORDER BY date"),attemptsBySubject:all(`SELECT t.subject,COUNT(a.id) AS attempts,SUM(a.correct) AS correct FROM attempts a JOIN topics t ON t.id=a.topic_id GROUP BY t.subject`)});
    }
    if (path==="/api/recovery" && req.method==="GET") {
      const items=all(`SELECT id,day_num,kind,title,description,topic_id,href,estimate_min,priority,optional FROM tasks
        WHERE completed=0 AND optional=0 AND day_num<? ORDER BY priority ASC,day_num ASC,sort_order ASC LIMIT 8`,currentDay())
        .map((t:any)=>({...t,reason:t.kind==="lesson"?"Prerequisite / core learning task":t.kind==="vocabulary"?"Daily retrieval target":"Unfinished high-priority mission"}));
      return json({items,policy:"Original calendar dates and mock checkpoints remain fixed. Essential carryover is ranked; optional enrichment is deferred instead of doubling tomorrow's load."});
    }
    if (path==="/api/settings" && req.method==="PATCH") {
      const body=await parseBody(req);
      const allowed:any={deadline:/^20\d\d-\d\d-\d\d$/,dailyTargetHours:(v:any)=>Number.isFinite(v)&&v>=1&&v<=16,targetTotal:(v:any)=>Number.isInteger(v)&&v>=400&&v<=1600,targetRW:(v:any)=>Number.isInteger(v)&&v>=200&&v<=800,targetMath:(v:any)=>Number.isInteger(v)&&v>=200&&v<=800,theme:["system","light","dark"],textSize:["comfortable","large"],density:["standard","compact"]};
      const current=get("SELECT * FROM settings WHERE id=1"); const next:any={...current,deadline:current.deadline,dailyTargetHours:current.daily_target_hours,targetTotal:current.target_total,targetRW:current.target_rw,targetMath:current.target_math,theme:current.theme,textSize:current.text_size,density:current.density};
      for (const [key,value] of Object.entries(body)) {
        if (!(key in allowed)) continue;
        const rule=allowed[key]; const valid=rule instanceof RegExp?rule.test(String(value)):Array.isArray(rule)?rule.includes(value):rule(value);
        if (!valid) return err(`Invalid setting: ${key}`);
        next[key]=value;
      }
      if (next.targetRW+next.targetMath!==next.targetTotal && ("targetRW" in body || "targetMath" in body || "targetTotal" in body)) return err("Section targets must add up to the total target.");
      run(`UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,theme=?,text_size=?,density=?,updated_at=? WHERE id=1`,next.deadline,next.dailyTargetHours,next.targetTotal,next.targetRW,next.targetMath,next.theme,next.textSize,next.density,now());
      return json({ok:true,settings:get("SELECT * FROM settings WHERE id=1")});
    }
    if (path==="/api/state/route" && req.method==="POST") {
      const body=await parseBody(req); const route=String(body.route||"/").slice(0,500); const day=Math.max(1,Math.min(19,Number(body.selectedDay)||1)); const anchor=body.anchor?String(body.anchor).slice(0,180):null;
      run("UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",route,day,anchor,now());
      return json({ok:true});
    }
    if (path.startsWith("/api/tasks/") && req.method==="POST") {
      const id=decodeURIComponent(path.split("/").at(-1)||""); const body=await parseBody(req);
      const complete=body.completed!==false; const task=get("SELECT * FROM tasks WHERE id=?",id); if(!task) return err("Task not found.",404);
      run("UPDATE tasks SET completed=?,completed_at=? WHERE id=?",complete?1:0,complete?now():null,id);
      if (complete && task.kind==="lesson" && task.topic_id) {
        run("UPDATE mastery SET status=CASE WHEN status='not-started' THEN 'learned' ELSE status END,lesson_completed_at=COALESCE(lesson_completed_at,?) WHERE topic_id=?",now(),task.topic_id);
        run("INSERT OR IGNORE INTO revision_queue(topic_id,next_due,interval_days,difficulty) VALUES(?,?,1,'normal')",task.topic_id,now());
      }
      return json({ok:true,task:get("SELECT * FROM tasks WHERE id=?",id),stats:stats()});
    }
    if (path==="/api/practice/attempt" && req.method==="POST") {
      const body=await parseBody(req); const question=get("SELECT * FROM questions WHERE id=?",String(body.questionId||"")); if(!question) return err("Question not found.",404);
      const selected=String(body.selectedAnswer??"").trim(); if(!selected) return err("Enter or select an answer before submitting.");
      const isSpr=question.question_type==="spr";
      const accepted=JSON.parse(question.choices_json);
      const parseNumeric=(value:string):number|null=>{
        const text=value.replace(/[−–]/g,"-").replace(/,/g,"").replace(/[$%\s]/g,"");
        const fraction=text.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
        if(fraction){const denominator=Number(fraction[2]);return denominator===0?null:Number(fraction[1])/denominator;}
        const number=Number(text);return text!==""&&Number.isFinite(number)?number:null;
      };
      const entered=parseNumeric(selected);
      const correct=isSpr?(entered!==null&&Math.abs(entered-Number(accepted[0]))<1e-8):selected===String(question.answer_index);
      const mode=body.mode==="exam"?"exam":"learning";
      const timeMs=Math.max(0,Math.min(3600000,Number(body.timeMs)||0));
      const confidence=["sure","unsure","guess",null].includes(body.confidence)?body.confidence:null;
      run("INSERT INTO attempts(question_id,topic_id,selected_answer,correct,mode,time_ms,confidence,created_at) VALUES(?,?,?,?,?,?,?,?)",question.id,question.topic_id,selected,correct?1:0,mode,timeMs,confidence,now());
      const rows=get("SELECT COUNT(*) AS n,SUM(correct) AS c,SUM(CASE WHEN q.difficulty='Hard' AND a.correct=1 THEN 1 ELSE 0 END) AS hard,MIN(a.created_at) AS first_at,MAX(a.created_at) AS last_at FROM attempts a JOIN questions q ON q.id=a.question_id WHERE a.topic_id=?",question.topic_id);
      const n=Number(rows.n||0), c=Number(rows.c||0), hard=Number(rows.hard||0);
      const retention=rows.first_at&&rows.last_at&&(new Date(rows.last_at).getTime()-new Date(rows.first_at).getTime()>=86400000);
      let status="practised", masteredAt=null;
      const existing=get("SELECT lesson_completed_at FROM mastery WHERE topic_id=?",question.topic_id);
      if (existing?.lesson_completed_at && n>=6 && c/n>=0.85 && hard>=1 && retention) { status="mastered"; masteredAt=now(); }
      run("UPDATE mastery SET status=?,attempt_count=?,correct_count=?,hard_attempts=?,last_practice_at=?,mastered_at=COALESCE(mastered_at,?),evidence_json=? WHERE topic_id=?",status,n,c,hard,now(),masteredAt,JSON.stringify({accuracy:c/n,hardCorrect:hard,retentionCheck:Boolean(retention)}),question.topic_id);
      const dueAt=new Date(Date.now()+2*86400000).toISOString();
      run("INSERT OR IGNORE INTO revision_queue(topic_id,next_due,interval_days,difficulty) VALUES(?,?,2,'normal')",question.topic_id,dueAt);
      return json({ok:true,correct,correctAnswer:isSpr?accepted[0]:question.answer_index,answerType:isSpr?"spr":"mcq",explanation:question.explanation,distractors:JSON.parse(question.distractors_json),hints:JSON.parse(question.hints_json),mastery:{status,attempts:n,correct:c,accuracy:Math.round(100*c/n),hardCorrect:hard,retentionCheck:Boolean(retention)},stats:stats()});
    }
    if (path.startsWith("/api/revision/") && req.method==="POST") {
      const topicId=decodeURIComponent(path.split("/").at(-1)||"");
      if(!get("SELECT id FROM topics WHERE id=?",topicId)) return err("Topic not found.",404);
      const body=await parseBody(req); const rating=String(body.rating||"");
      if(!["known","unsure","missed"].includes(rating)) return err("Choose remembered, unsure, or missed.");
      const current=get("SELECT * FROM revision_queue WHERE topic_id=?",topicId);
      const interval=rating==="known"?Math.min(7,Math.max(2,Number(current?.interval_days||1)*2)):rating==="unsure"?1:0.25;
      const dueAt=new Date(Date.now()+interval*86400000).toISOString();
      const difficulty=rating==="missed"?"needs-work":rating==="unsure"?"uncertain":"normal";
      run(`INSERT INTO revision_queue(topic_id,next_due,interval_days,last_review,difficulty) VALUES(?,?,?,?,?)
        ON CONFLICT(topic_id) DO UPDATE SET next_due=excluded.next_due,interval_days=excluded.interval_days,last_review=excluded.last_review,difficulty=excluded.difficulty`,topicId,dueAt,interval,now(),difficulty);
      return json({ok:true,intervalDays:interval,nextDue:dueAt,rating});
    }
    if (path==="/api/vocabulary/review" && req.method==="POST") {
      const body=await parseBody(req); const id=Number(body.id); const rating=String(body.rating);
      if (!["known","unsure","missed"].includes(rating)) return err("Rating must be known, unsure, or missed.");
      const item=get("SELECT * FROM vocabulary WHERE id=?",id); if(!item) return err("Vocabulary item not found.",404);
      const intervals:any={known:7,unsure:1,missed:0.25}; const due=new Date(Date.now()+intervals[rating]*86400000).toISOString();
      const status=rating==="known"?"learned":rating==="unsure"?"uncertain":"missed";
      const streak=rating==="known"?Number(item.correct_streak)+1:0;
      run("UPDATE vocabulary SET status=?,next_review=?,last_review=?,correct_streak=? WHERE id=?",status,due,now(),streak,id);
      run("INSERT INTO vocabulary_reviews(vocabulary_id,rating,reviewed_at,due_at) VALUES(?,?,?,?)",id,rating,now(),due);
      return json({ok:true,item:get("SELECT * FROM vocabulary WHERE id=?",id),dueAt:due});
    }
    if (path==="/api/mock" && req.method==="POST") {
      const body=await parseBody(req); const id=Number(body.id); if (![1,2].includes(id)) return err("Mock test ID must be 1 or 2.");
      const rw=Number(body.rwScore), math=Number(body.mathScore);
      if (!Number.isInteger(rw)||!Number.isInteger(math)||rw<200||rw>800||math<200||math>800) return err("Enter official section scores from 200 to 800.");
      const domains=body.domainResults&&typeof body.domainResults==="object"?JSON.stringify(body.domainResults):"{}";
      const notes=String(body.notes||"").slice(0,2000);
      run("UPDATE mock_tests SET rw_score=?,math_score=?,total_score=?,domain_results_json=?,notes=?,submitted_at=? WHERE id=?",rw,math,rw+math,domains,notes,now(),id);
      return json({ok:true,mock:get("SELECT * FROM mock_tests WHERE id=?",id),stats:stats()});
    }
    if (path==="/api/export" && req.method==="GET") {
      const tables=["settings","app_state","tasks","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests"];
      const payload:any={schemaVersion:1,exportedAt:now(),application:"SAT Command Center",tables:{}};
      for (const table of tables) payload.tables[table]=all(`SELECT * FROM ${table}`);
      return new Response(JSON.stringify(payload,null,2),{headers:{"content-type":"application/json; charset=utf-8","content-disposition":"attachment; filename=sat-command-center-backup.json"}});
    }
    if (path==="/api/import" && req.method==="POST") {
      const body=await parseBody(req); if(body.schemaVersion!==1||!body.tables||typeof body.tables!=="object") return err("This is not a supported SAT Command Center backup.");
      const allowed:any={settings:["id","deadline","daily_target_hours","target_total","target_rw","target_math","acceptable_total","stretch_total","theme","text_size","density","updated_at"],app_state:["id","last_route","selected_day","last_anchor","updated_at"],tasks:["id","completed","completed_at"],attempts:["question_id","topic_id","selected_answer","correct","mode","time_ms","confidence","created_at"],mastery:["topic_id","status","lesson_completed_at","attempt_count","correct_count","hard_attempts","last_practice_at","mastered_at","evidence_json"],vocabulary:["id","status","next_review","last_review","correct_streak"],vocabulary_reviews:["vocabulary_id","rating","reviewed_at","due_at"],revision_queue:["topic_id","next_due","interval_days","last_review","difficulty"],mock_tests:["id","rw_score","math_score","total_score","domain_results_json","notes","submitted_at"]};
      for(const [table,columns] of Object.entries(allowed)) if(body.tables[table]!==undefined && !Array.isArray(body.tables[table])) return err(`Backup table ${table} is invalid.`);
      const transaction=()=>{
        for(const table of ["attempts","vocabulary_reviews","revision_queue"]) run(`DELETE FROM ${table}`);
        run("UPDATE tasks SET completed=0,completed_at=NULL");
        for(const table of ["attempts","vocabulary_reviews"]) {
          for(const row of body.tables[table]||[]) {
            const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
            if(!cols.length) continue;
            run(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
          }
        }
        for(const row of body.tables.tasks||[]) if(typeof row.id==="string") run("UPDATE tasks SET completed=?,completed_at=? WHERE id=?",row.completed?1:0,row.completed_at||null,row.id);
        for(const table of ["mastery","vocabulary","revision_queue","mock_tests"]) {
          for(const row of body.tables[table]||[]) {
            const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
            if(!cols.length) continue;
            if(table==="revision_queue") {
              run("INSERT INTO revision_queue(topic_id,next_due,interval_days,last_review,difficulty) VALUES(?,?,?,?,?) ON CONFLICT(topic_id) DO UPDATE SET next_due=excluded.next_due,interval_days=excluded.interval_days,last_review=excluded.last_review,difficulty=excluded.difficulty",
                row.topic_id,row.next_due,row.interval_days??2,row.last_review??null,row.difficulty??"normal");
              continue;
            }
            const updates=cols.filter((c:string)=>c!=="id"&&c!=="topic_id"&&c!=="vocabulary_id");
            const key=cols.includes("topic_id")?"topic_id":cols.includes("id")?"id":"vocabulary_id";
            if(updates.length) run(`UPDATE ${table} SET ${updates.map((c:string)=>`${c}=?`).join(",")} WHERE ${key}=?`,...updates.map((c:string)=>row[c]),row[key]);
          }
        }
        for(const row of body.tables.settings||[]) if(row.id===1) run("UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,acceptable_total=?,stretch_total=?,theme=?,text_size=?,density=?,updated_at=? WHERE id=1",row.deadline,row.daily_target_hours,row.target_total,row.target_rw,row.target_math,row.acceptable_total,row.stretch_total,row.theme,row.text_size,row.density,now());
        for(const row of body.tables.app_state||[]) if(row.id===1) run("UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",row.last_route,row.selected_day,row.last_anchor,now());
      };
      if(IS_BUN) db.transaction(transaction)(); else db.exec("BEGIN IMMEDIATE");
      if(!IS_BUN) { try { transaction(); db.exec("COMMIT"); } catch(e) { db.exec("ROLLBACK"); throw e; } }
      return json({ok:true,message:"Backup imported. Reloaded local progress and settings."});
    }
    if (path==="/api/reset" && req.method==="POST") {
      const body=await parseBody(req); if(body.confirm!=="RESET STUDY PROGRESS") return err("Confirmation text did not match.");
      db.exec("DELETE FROM attempts; DELETE FROM vocabulary_reviews; DELETE FROM revision_queue; UPDATE tasks SET completed=0,completed_at=NULL; UPDATE mastery SET status='not-started',lesson_completed_at=NULL,attempt_count=0,correct_count=0,hard_attempts=0,last_practice_at=NULL,mastered_at=NULL,evidence_json='{}'; UPDATE vocabulary SET status='new',next_review=NULL,last_review=NULL,correct_streak=0; UPDATE mock_tests SET rw_score=NULL,math_score=NULL,total_score=NULL,domain_results_json='{}',notes=NULL,submitted_at=NULL;");
      return json({ok:true});
    }
    return err("API endpoint not found.",404);
  } catch (error:any) {
    console.error("API error:",error);
    return err(error?.message || "Unexpected server error.",500);
  }
}

const mime:Record<string,string>={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".json":"application/json; charset=utf-8",".png":"image/png",".ico":"image/x-icon"};
async function fetchHandler(req:Request):Promise<Response> {
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")) return api(req,url);
  let requested=decodeURIComponent(url.pathname);
  if(requested==="/") requested="/index.html";
  let file=resolve(PUBLIC,`.${normalize(requested)}`);
  if(file!==PUBLIC&&!file.startsWith(PUBLIC+sep)) return new Response("Forbidden",{status:403});
  try {
    const body=await readFile(file);
    return new Response(body,{headers:{"content-type":mime[extname(file)]||"application/octet-stream","cache-control":file.includes("/assets/")?"no-cache":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"}});
  } catch {
    // History API deep links resolve to the application shell; unknown static assets remain 404.
    if(!extname(requested)||requested.endsWith(".html")) {
      try { return new Response(await readFile(join(PUBLIC,"index.html")),{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"}}); } catch {}
    }
    return new Response("Not found",{status:404});
  }
}

if(IS_BUN) {
  Bun.serve({hostname:HOST,port:PORT,fetch:fetchHandler});
} else {
  const server=createServer(async(req:any,res:any)=>{
    const chunks:Uint8Array[]=[];
    for await (const chunk of req) chunks.push(chunk);
    const body=chunks.length?Buffer.concat(chunks):undefined;
    const headers=new Headers();
    for(const [key,value] of Object.entries(req.headers)) if(value) headers.set(key,Array.isArray(value)?value.join(", "):String(value));
    const request=new Request(`http://${HOST}:${PORT}${req.url||"/"}`,{method:req.method||"GET",headers,...(body?{body,duplex:"half" as any}:{})});
    try {
      const response=await fetchHandler(request); res.statusCode=response.status;
      response.headers.forEach((v,k)=>res.setHeader(k,v));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch(e:any) { res.statusCode=500; res.end(e?.message||"Internal server error"); }
  });
  server.listen(PORT,HOST,()=>console.log(`SAT Command Center listening at http://${HOST}:${PORT} (Node compatibility mode)`));
}

console.log(`Database: ${DB_PATH}`);
