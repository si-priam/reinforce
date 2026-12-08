import { mkdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { TOPICS, QUESTIONS, DESMOS_LESSONS } from "../data/curriculum.ts";
import { VOCABULARY } from "../data/vocabulary.ts";
import { CAMPAIGN, DAY_PLAN, RESOURCES } from "../data/plan.ts";
import { IELTS_PILLARS, IELTS_ACTIONS, IELTS_MISSIONS, IELTS_RESOURCES, IELTS_CRITERIA, IELTS_LESSONS } from "../data/ielts.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PUBLIC = join(ROOT, "public");
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";
const home = process.env.HOME || process.cwd();
const dataRoot = process.env.XDG_DATA_HOME || join(home, ".local", "share");
const DATA_DIR = join(dataRoot, "rainforce");
const DB_PATH = process.env.RAINFORCE_DB_PATH || process.env.SAT_DB_PATH || join(DATA_DIR, "rainforce.sqlite");

await mkdir(DATA_DIR, { recursive: true });
const { Database } = await import("bun:sqlite");
const db = new Database(DB_PATH, { create: true });

db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");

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

// Version 2 is additive: preserve SAT records, retire only the obsolete generated
// drill rows, and add isolated IELTS assessment storage.
if (!db.prepare("SELECT version FROM schema_migrations WHERE version=2").get()) {
  const applyV2 = () => {
    const taskColumns = db.prepare("PRAGMA table_info(tasks)").all();
    if (!taskColumns.some((column:any) => column.name === "active")) {
      db.exec("ALTER TABLE tasks ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))");
    }
    db.exec(`
      CREATE TABLE IF NOT EXISTS ielts_assessments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        assessment_date TEXT NOT NULL,
        assessment_type TEXT NOT NULL CHECK(assessment_type IN ('listening','academic-reading','writing-task-1','writing-task-2','speaking','full-mock')),
        title TEXT, provider TEXT, source_ref TEXT, evaluator TEXT, feedback TEXT,
        duration_min INTEGER CHECK(duration_min IS NULL OR duration_min BETWEEN 1 AND 600),
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_ielts_assessments_date ON ielts_assessments(assessment_date DESC,id DESC);
      CREATE TABLE IF NOT EXISTS ielts_assessment_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        assessment_id INTEGER NOT NULL REFERENCES ielts_assessments(id) ON DELETE CASCADE,
        component TEXT NOT NULL CHECK(component IN ('listening','academic-reading','writing-task-1','writing-task-2','speaking','writing','overall')),
        band REAL CHECK(band IS NULL OR (band >= 0 AND band <= 9 AND band * 2 = CAST(band * 2 AS INTEGER))),
        raw_correct INTEGER CHECK(raw_correct IS NULL OR raw_correct >= 0),
        raw_total INTEGER CHECK(raw_total IS NULL OR raw_total >= 1),
        duration_min INTEGER CHECK(duration_min IS NULL OR duration_min BETWEEN 1 AND 600),
        feedback TEXT,
        UNIQUE(assessment_id,component),
        CHECK((raw_correct IS NULL) = (raw_total IS NULL)),
        CHECK(raw_correct IS NULL OR raw_correct <= raw_total)
      );
      CREATE TABLE IF NOT EXISTS ielts_criterion_scores (
        score_id INTEGER NOT NULL REFERENCES ielts_assessment_scores(id) ON DELETE CASCADE,
        criterion_key TEXT NOT NULL CHECK(criterion_key IN ('task-achievement','task-response','coherence-cohesion','lexical-resource','grammatical-range-accuracy','fluency-coherence','pronunciation')),
        band REAL NOT NULL CHECK(band >= 0 AND band <= 9 AND band * 2 = CAST(band * 2 AS INTEGER)),
        PRIMARY KEY(score_id,criterion_key)
      );
    `);
    // Keep old generated-drill completion as history, but remove those rows from
    // the active calendar and free their order slots for fixed IELTS missions.
    db.prepare("UPDATE tasks SET active=0,sort_order=999 WHERE kind='practice-extension'").run();
    // Day 1 has elapsed in this campaign. Preserve later user day selections.
    db.prepare("UPDATE app_state SET selected_day=2,updated_at=? WHERE id=1 AND selected_day=1").run(now());
    db.prepare("INSERT INTO schema_migrations(version,applied_at) VALUES(2,?)").run(now());
  };
  db.transaction(applyV2)();
}

// Version 3 completes the resource-tracking contract. Existing result rows receive
// a default completed state; all columns are additive and safe on v1/v2 databases.
if (!db.prepare("SELECT version FROM schema_migrations WHERE version=3").get()) {
  const applyV3 = () => {
    const columns = db.prepare("PRAGMA table_info(ielts_assessments)").all();
    const additions:any[] = [
      ["resource_url", "TEXT"],
      ["book_edition", "TEXT"],
      ["test_number", "TEXT"],
      ["section_part", "TEXT"],
      ["completion_state", "TEXT NOT NULL DEFAULT 'completed' CHECK(completion_state IN ('planned','completed','reviewed'))"]
    ];
    for (const [name, declaration] of additions) {
      if (!columns.some((column:any) => column.name === name)) db.exec(`ALTER TABLE ielts_assessments ADD COLUMN ${name} ${declaration}`);
    }
    db.prepare("INSERT INTO schema_migrations(version,applied_at) VALUES(3,?)").run(now());
  };
  db.transaction(applyV3)();
}

db.prepare(`INSERT OR IGNORE INTO settings(id, deadline, daily_target_hours, target_total, target_rw, target_math, acceptable_total, stretch_total, theme, text_size, density, updated_at)
VALUES(1, ?, ?, ?, ?, ?, ?, ?, 'system', 'comfortable', 'standard', ?)`).run(
  CAMPAIGN.deadline, CAMPAIGN.dailyTargetHours, CAMPAIGN.targetTotal, CAMPAIGN.targetReadingWriting,
  CAMPAIGN.targetMath, CAMPAIGN.acceptableTotal, CAMPAIGN.stretchTotal, now()
);
db.prepare("INSERT OR IGNORE INTO app_state(id,last_route,selected_day,updated_at) VALUES(1,'/',2,?)").run(now());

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
  const isIeltsMockDay = plan.day === 12;
  const tasks:any[] = [
    ...(plan.day===1?[{kind:"orientation",title:"Digital SAT orientation · format, modules, and navigation",description:"Learn the current section timing, module structure, two-stage routing, flag/review limits, and no-penalty guessing rule. This is instruction, not a diagnostic test.",topic:null,href:"/resources",minutes:25,priority:0,optional:false}]:[]),
    {kind:"lesson",title:isTaper?`Math recall · ${math.title}`:`Math · ${math.title}`,description:isTaper?"Use short retrieval prompts and one representative example. Do not start new material on the final day.":`Learn the concept from foundations, study the worked example, then complete the checkpoint. ${plan.focus}`,topic:plan.math,href:`/math/${slug(math.domain)}/${plan.math}/${isTaper?"advanced":"foundation"}`,minutes:isTaper?35:isCheckpoint?80:isIeltsMockDay?70:90,priority:1,optional:false},
    {kind:"lesson",title:isTaper?`Reading & Writing recall · ${reading.title}`:`Reading & Writing · ${reading.title}`,description:isTaper?"Recall the core evidence or grammar rule and complete a short check. No heavy new content.":"Read the concise explanation, inspect the worked example, and complete the skill checkpoint.",topic:plan.reading,href:`/reading/${slug(reading.domain)}/${plan.reading}/${isTaper?"advanced":"foundation"}`,minutes:isTaper?35:isCheckpoint?80:isIeltsMockDay?70:90,priority:1,optional:false},
    isTaper ? {kind:"practice",title:"Short mixed retrieval set",description:"Complete a brief, low-pressure set across both sections. Stop while fresh; this is consolidation, not a final cramming session.",topic:plan.math,href:`/practice?math=${plan.math}&reading=${plan.reading}`,minutes:30,priority:2,optional:false}
      : plan.mock ? {kind:"mock",title:`Official Bluebook Practice Test ${plan.mock}`,description:`Complete one official full-length adaptive test in Bluebook. Use your approved physical device; do not use a virtual machine. Take the official break and record the section scores afterward. This checkpoint does not reorder the fixed curriculum.`,topic:null,href:`/mocks/day-${plan.day}`,minutes:144,priority:0,optional:false}
      : {kind:"practice",title:"Mixed practice · Math + Reading & Writing",description:"Attempt original SAT-style questions for today's two anchor topics. Use Learning Mode first, then an untimed or timed set as accuracy allows.",topic:plan.math,href:`/practice?math=${plan.math}&reading=${plan.reading}`,minutes:plan.day===1?95:isIeltsMockDay?45:plan.day===18?120:110,priority:2,optional:false},
    {kind:"vocabulary",title:isTaper?"Vocabulary · fast recall review":"Academic vocabulary · 20 new words",description:isTaper?"Review the week's most uncertain words. Do not add a large new memorization burden today.":"Study today's 20 words in sentence context, then retrieve earlier words that are due. Mark each as Known, Unsure, or Missed. Exposure is not mastery.",topic:null,href:`/vocabulary/day-${String(plan.day).padStart(2,"0")}`,minutes:isTaper?25:isCheckpoint?40:isIeltsMockDay?25:45,priority:2,optional:false},
    {kind:"revision",title:isTaper?"Final recall · formulas, grammar, and personal notes":plan.mock?"Mock review · record scores and factual observations":"Spaced revision · due topics and vocabulary",description:isTaper?"Review your own notebook, core formulas, grammar rules, and only the highest-value recurring errors. Protect recovery.":plan.mock?"Record the official score report and factual domain information. The remaining curriculum and mission order stay fixed.":"Retrieve key rules and formulas from topics due for review. Prioritise missed or uncertain material; do not re-read entire lessons by default.",topic:null,href:plan.mock?"/mocks":"/revision",minutes:isTaper?45:plan.day===15?110:isCheckpoint?80:isIeltsMockDay?35:75,priority:2,optional:false},
  ];
  if (plan.desmos !== undefined && plan.desmos !== null && !isTaper) {
    const d = DESMOS_LESSONS[plan.desmos] as any;
    tasks.push({kind:"desmos",title:`Desmos mini-course · ${d.title.replace(/^\d+\. /,"")}`,description:d.body,topic:null,href:`/desmos/${d.id}`,minutes:isCheckpoint?26:30,priority:3,optional:plan.day>7});
  }
  if (isTaper) {
    tasks.push({kind:"taper",title:"Final taper · light recall and recovery",description:"Review your own notebook, key formulas, grammar rules, and feedback notes. Keep practice short. Do not begin a new heavy topic or trade away sleep.",topic:null,href:"/revision",minutes:60,priority:1,optional:false});
  }
  // Each IELTS activity is statically authored in data/ielts.ts. It replaces
  // the former generated 30-minute drill slot instead of stacking on top.
  const ieltsMissions = (IELTS_MISSIONS as readonly any[]).filter(m => m.day === plan.day);
  for (const mission of ieltsMissions) {
    tasks.push({id:mission.id,kind:mission.kind||"ielts",title:mission.title,description:mission.description,topic:null,href:mission.kind==="ielts-mock"?"/ielts/mission/day-12":mission.kind==="ielts-review"?"/ielts/assessments":`/ielts/mission/day-${String(mission.day).padStart(2,"0")}`,minutes:mission.minutes,priority:mission.kind==="ielts-mock"?1:2,optional:false});
  }
  tasks.forEach((task:any,idx:number)=>insertTask.run(task.id||`d${String(plan.day).padStart(2,"0")}-${task.kind}-${idx+1}`,plan.day,idx+1,task.kind,task.title,task.description,task.topic,task.href,task.minutes,task.priority,task.optional?1:0));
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
const runTransaction = (fn:()=>void) => db.transaction(fn)();
const IELTS_TYPES = ["listening","academic-reading","writing-task-1","writing-task-2","speaking","full-mock"] as const;
const IELTS_COMPONENTS = ["listening","academic-reading","writing-task-1","writing-task-2","speaking","writing","overall"] as const;
const validBand = (value:any) => value===null || value===undefined || (typeof value==="number" && Number.isFinite(value) && value>=0 && value<=9 && Number.isInteger(value*2));
const cleanOptionalText = (value:any,max:number) => value===undefined||value===null||value===""?null:String(value).trim().slice(0,max);
const validateIeltsPayload = (body:any) => {
  if (!body || typeof body!=="object" || Array.isArray(body)) return "Assessment payload must be an object.";
  if (Object.keys(body).some((key:string)=>/(essay|audio|recording|transcript)/i.test(key))) return "Essay bodies, transcripts, and audio/recording data are not accepted.";
  const type=String(body.type||"");
  if (!(IELTS_TYPES as readonly string[]).includes(type)) return "Choose a valid IELTS assessment type.";
  const date=String(body.assessmentDate||"");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0,10)!==date) return "Enter a valid assessment date.";
  const duration=body.durationMin===undefined||body.durationMin===null||body.durationMin===""?null:Number(body.durationMin);
  if (duration!==null && (!Number.isInteger(duration)||duration<1||duration>600)) return "Duration must be between 1 and 600 minutes.";
  const completionState=String(body.completionState||"completed");
  if (!["planned","completed","reviewed"].includes(completionState)) return "Choose planned, completed, or reviewed status.";
  const resourceUrl=String(body.resourceUrl||"").trim();
  if (resourceUrl) { try { const parsed=new URL(resourceUrl); if (!["http:","https:"].includes(parsed.protocol)) return "Resource URL must use HTTPS or HTTP."; } catch { return "Enter a valid resource URL."; } }
  for (const key of ["title","provider","sourceRef","evaluator","feedback","bookEdition","testNumber","sectionPart"]) {
    if (body[key]!==undefined && body[key]!==null && typeof body[key]!=="string") return `${key} must be text.`;
  }
  if (!Array.isArray(body.scores)) return "Assessment scores must be an array.";
  if (completionState==="planned" && body.scores.length===0) return null;
  if (completionState!=="planned" && body.scores.length===0) return "Enter the manually assessed band values before marking this activity complete.";
  const scoreComponents=body.scores.map((score:any)=>String(score?.component||""));
  if (new Set(scoreComponents).size!==scoreComponents.length) return "Each assessment component can appear only once.";
  const expected:string[]=type==="full-mock"?["listening","academic-reading","writing","speaking","overall"]:[type];
  if (expected.some(component=>!scoreComponents.includes(component)) || scoreComponents.some((component:string)=>!expected.includes(component))) return type==="full-mock"?"A full mock requires Listening, Academic Reading, Writing, Speaking, and overall bands.":"The score component must match the assessment type.";
  for (const score of body.scores) {
    if (!(IELTS_COMPONENTS as readonly string[]).includes(String(score.component))) return "Invalid score component.";
    if (!validBand(score.band) || score.band===null || score.band===undefined || score.band==="") return "Enter a manual IELTS band from 0 to 9 in half-band increments.";
    const rawCorrect=score.rawCorrect===undefined||score.rawCorrect===null||score.rawCorrect===""?null:Number(score.rawCorrect);
    const rawTotal=score.rawTotal===undefined||score.rawTotal===null||score.rawTotal===""?null:Number(score.rawTotal);
    if ((rawCorrect===null)!==(rawTotal===null) || (rawCorrect!==null && (rawTotal===null||!Number.isInteger(rawCorrect)||!Number.isInteger(rawTotal)||rawCorrect<0||rawTotal<1||rawCorrect>rawTotal))) return "Raw correct and total must be valid non-negative/positive whole numbers, with correct not exceeding total.";
    if (rawCorrect!==null && !["listening","academic-reading"].includes(score.component)) return "Raw correct/total counts are only supported for Listening and Academic Reading.";
    if (score.criteria!==undefined && !Array.isArray(score.criteria)) return "Criterion scores must be an array.";
    const allowed=(IELTS_CRITERIA as any)[type] || [];
    const criteria=score.criteria||[];
    const keys=criteria.map((c:any)=>String(c?.criterion||""));
    if (new Set(keys).size!==keys.length) return "Each assessment criterion can appear only once.";
    if (criteria.some((c:any)=>!allowed.includes(c.criterion)||!validBand(c.band)||c.band===null||c.band===undefined)) return "Criterion scores must use the four criteria for this IELTS activity and a 0–9 half-band value.";
    if (allowed.length && score.component===type && criteria.length>allowed.length) return "Too many criterion scores were supplied.";
  }
  return null;
};
const listIeltsAssessments = () => all("SELECT * FROM ielts_assessments ORDER BY assessment_date DESC,id DESC").map((assessment:any) => ({
  id:assessment.id,
  assessmentDate:assessment.assessment_date,
  type:assessment.assessment_type,
  title:assessment.title,
  provider:assessment.provider,
  sourceRef:assessment.source_ref,
  resourceUrl:assessment.resource_url,
  bookEdition:assessment.book_edition,
  testNumber:assessment.test_number,
  sectionPart:assessment.section_part,
  completionState:assessment.completion_state,
  evaluator:assessment.evaluator,
  feedback:assessment.feedback,
  durationMin:assessment.duration_min,
  createdAt:assessment.created_at,
  updatedAt:assessment.updated_at,
  scores:all("SELECT * FROM ielts_assessment_scores WHERE assessment_id=? ORDER BY CASE component WHEN 'listening' THEN 1 WHEN 'academic-reading' THEN 2 WHEN 'writing-task-1' THEN 3 WHEN 'writing-task-2' THEN 4 WHEN 'speaking' THEN 5 WHEN 'writing' THEN 6 ELSE 7 END",assessment.id).map((score:any) => ({
    component:score.component,
    band:score.band,
    rawCorrect:score.raw_correct,
    rawTotal:score.raw_total,
    durationMin:score.duration_min,
    feedback:score.feedback,
    criteria:all("SELECT criterion_key AS criterion,band FROM ielts_criterion_scores WHERE score_id=? ORDER BY criterion_key",score.id)
  }))
}));
const saveIeltsAssessment = (body:any,id:number|null=null) => {
  const assessmentDate=String(body.assessmentDate);
  const type=String(body.type);
  const values=[assessmentDate,type,cleanOptionalText(body.title,160),cleanOptionalText(body.provider,120),cleanOptionalText(body.sourceRef,240),cleanOptionalText(body.evaluator,120),cleanOptionalText(body.feedback,3000),body.durationMin===""||body.durationMin===undefined||body.durationMin===null?null:Number(body.durationMin),cleanOptionalText(body.resourceUrl,500),cleanOptionalText(body.bookEdition,120),cleanOptionalText(body.testNumber,60),cleanOptionalText(body.sectionPart,100),String(body.completionState||"completed")];
  const write=()=>{
    let assessmentId=id;
    if (assessmentId===null) {
      const result=run("INSERT INTO ielts_assessments(assessment_date,assessment_type,title,provider,source_ref,evaluator,feedback,duration_min,resource_url,book_edition,test_number,section_part,completion_state,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",...values,now(),now());
      assessmentId=Number(result.lastInsertRowid);
    } else {
      run("UPDATE ielts_assessments SET assessment_date=?,assessment_type=?,title=?,provider=?,source_ref=?,evaluator=?,feedback=?,duration_min=?,resource_url=?,book_edition=?,test_number=?,section_part=?,completion_state=?,updated_at=? WHERE id=?",...values,now(),assessmentId);
      run("DELETE FROM ielts_assessment_scores WHERE assessment_id=?",assessmentId);
    }
    for (const score of body.scores) {
      const result=run("INSERT INTO ielts_assessment_scores(assessment_id,component,band,raw_correct,raw_total,duration_min,feedback) VALUES(?,?,?,?,?,?,?)",assessmentId,score.component,Number(score.band),score.rawCorrect===""||score.rawCorrect===undefined||score.rawCorrect===null?null:Number(score.rawCorrect),score.rawTotal===""||score.rawTotal===undefined||score.rawTotal===null?null:Number(score.rawTotal),score.durationMin===""||score.durationMin===undefined||score.durationMin===null?null:Number(score.durationMin),cleanOptionalText(score.feedback,1500));
      const scoreId=Number(result.lastInsertRowid);
      for (const criterion of (score.criteria||[])) run("INSERT INTO ielts_criterion_scores(score_id,criterion_key,band) VALUES(?,?,?)",scoreId,criterion.criterion,Number(criterion.band));
    }
    return assessmentId;
  };
  let resultId:number|null=null;
  runTransaction(()=>{resultId=write();});
  return resultId;
};
const stats = () => {
  const taskCounts = get("SELECT COUNT(*) AS total, SUM(completed) AS completed FROM tasks WHERE active=1");
  const attempts = get("SELECT COUNT(*) AS total, SUM(correct) AS correct FROM attempts");
  const masteryCounts = all("SELECT status,COUNT(*) AS count FROM mastery GROUP BY status");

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
    mocks:mocks.map((m:any)=>({...m,domainResults:JSON.parse(m.domain_results_json||"{}") })),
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
    if (path==="/api/health" && req.method==="GET") return json({ok:true,host:HOST,dbPath:DB_PATH,runtime:"bun",topicCount:TOPICS.length,questionCount:QUESTIONS.length,vocabularyCount:VOCABULARY.length});
    if (path==="/api/bootstrap" && req.method==="GET") {
      const settings=get("SELECT * FROM settings WHERE id=1");
      const state=get("SELECT * FROM app_state WHERE id=1");
      const days=all("SELECT * FROM days ORDER BY day_num").map((d:any)=>({
        ...d, tasks:all("SELECT * FROM tasks WHERE day_num=? AND active=1 ORDER BY sort_order",d.day_num).map((t:any)=>({...t,completed:Boolean(t.completed),optional:Boolean(t.optional)}))
      }));
      const vocabDay=Number(url.searchParams.get("day")||state.selected_day||currentDay());
      const vocab=all("SELECT id,day_num,word,definition,example,status,next_review,last_review,correct_streak FROM vocabulary WHERE day_num=? ORDER BY id",vocabDay);
      const dueVocab=all("SELECT id,day_num,word,definition,example,status,next_review,last_review,correct_streak FROM vocabulary WHERE next_review IS NOT NULL AND next_review<=? ORDER BY next_review LIMIT 40",now());
      const topics=topicRows();
      const resources=all("SELECT * FROM resources ORDER BY kind,name");
      const desmos=all("SELECT * FROM desmos_lessons ORDER BY sort_order");
      return json({campaign:CAMPAIGN,settings,state:{...state,selected_day:Number(state.selected_day)},todayDay:currentDay(),days,topics,vocabulary:{day:vocabDay,words:vocab,due:dueVocab},resources,desmos,ielts:{pillars:IELTS_PILLARS,actions:IELTS_ACTIONS,missions:IELTS_MISSIONS,resources:IELTS_RESOURCES,lessons:IELTS_LESSONS},stats:stats()});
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
    if (path==="/api/ielts/assessments" && req.method==="GET") {
      return json({assessments:listIeltsAssessments()});
    }
    if (path==="/api/ielts/assessments" && req.method==="POST") {
      const body=await parseBody(req); const validation=validateIeltsPayload(body); if(validation) return err(validation);
      const id=saveIeltsAssessment(body);
      return json({ok:true,assessment:listIeltsAssessments().find((item:any)=>item.id===id)},201);
    }
    if (path.startsWith("/api/ielts/assessments/") && (req.method==="PUT"||req.method==="DELETE")) {
      const id=Number(path.split("/").at(-1)); if(!Number.isInteger(id)||id<1) return err("Assessment ID is invalid.");
      if(!get("SELECT id FROM ielts_assessments WHERE id=?",id)) return err("IELTS assessment not found.",404);
      if(req.method==="DELETE") { run("DELETE FROM ielts_assessments WHERE id=?",id); return json({ok:true}); }
      const body=await parseBody(req); const validation=validateIeltsPayload(body); if(validation) return err(validation);
      saveIeltsAssessment(body,id);
      return json({ok:true,assessment:listIeltsAssessments().find((item:any)=>item.id===id)});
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
      const body=await parseBody(req); const route=String(body.route||"/").slice(0,500); const day=Math.max(1,Math.min(19,Number(body.selectedDay)||2)); const anchor=body.anchor?String(body.anchor).slice(0,180):null;
      run("UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",route,day,anchor,now());
      return json({ok:true});
    }
    if (path.startsWith("/api/tasks/") && req.method==="POST") {
      const id=decodeURIComponent(path.split("/").at(-1)||""); const body=await parseBody(req);
      const complete=body.completed!==false; const task=get("SELECT * FROM tasks WHERE id=? AND active=1",id); if(!task) return err("Task not found.",404);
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
      const tables=["settings","app_state","tasks","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests","ielts_assessments","ielts_assessment_scores","ielts_criterion_scores"];
      const payload:any={schemaVersion:2,exportedAt:now(),application:"Rainforce SAT + IELTS Study System",tables:{}};
      for (const table of tables) payload.tables[table]=all(`SELECT * FROM ${table}`);
      return new Response(JSON.stringify(payload,null,2),{headers:{"content-type":"application/json; charset=utf-8","content-disposition":"attachment; filename=rainforce-study-backup.json"}});
    }
    if (path==="/api/import" && req.method==="POST") {
      const body=await parseBody(req);
      const version=Number(body.schemaVersion);
      const isV2=version===2;
      if(![1,2].includes(version)||!body.tables||typeof body.tables!=="object"||Array.isArray(body.tables)) return err("This is not a supported Rainforce backup.");
      const allowed:any={
        settings:["id","deadline","daily_target_hours","target_total","target_rw","target_math","acceptable_total","stretch_total","theme","text_size","density","updated_at"],
        app_state:["id","last_route","selected_day","last_anchor","updated_at"],
        tasks:["id","completed","completed_at"],
        attempts:["question_id","topic_id","selected_answer","correct","mode","time_ms","confidence","created_at"],
        mastery:["topic_id","status","lesson_completed_at","attempt_count","correct_count","hard_attempts","last_practice_at","mastered_at","evidence_json"],
        vocabulary:["id","status","next_review","last_review","correct_streak"],
        vocabulary_reviews:["vocabulary_id","rating","reviewed_at","due_at"],
        revision_queue:["topic_id","next_due","interval_days","last_review","difficulty"],
        mock_tests:["id","rw_score","math_score","total_score","domain_results_json","notes","submitted_at"],
        ielts_assessments:["id","assessment_date","assessment_type","title","provider","source_ref","evaluator","feedback","duration_min","created_at","updated_at","resource_url","book_edition","test_number","section_part","completion_state"],
        ielts_assessment_scores:["id","assessment_id","component","band","raw_correct","raw_total","duration_min","feedback"],
        ielts_criterion_scores:["score_id","criterion_key","band"]
      };
      for(const [table] of Object.entries(allowed)) {
        const rows=body.tables[table];
        if(rows!==undefined&&(!Array.isArray(rows)||rows.some((row:any)=>!row||typeof row!=="object"||Array.isArray(row)))) return err(`Backup table ${table} is invalid.`);
      }
      const ieltsTables=["ielts_assessments","ielts_assessment_scores","ielts_criterion_scores"];
      if(isV2&&ieltsTables.some(table=>!Array.isArray(body.tables[table]))) return err("Version 2 backups must include all IELTS assessment tables.");
      const required:any={
        ielts_assessments:["id","assessment_date","assessment_type","created_at","updated_at"],
        ielts_assessment_scores:["id","assessment_id","component"],
        ielts_criterion_scores:["score_id","criterion_key","band"]
      };
      if(isV2) for(const table of ieltsTables) for(const row of body.tables[table]) {
        if(required[table].some((key:string)=>row[key]===undefined||row[key]===null)) return err(`Backup table ${table} contains an incomplete row.`);
      }
      const transaction=()=>{
        for(const table of ["attempts","vocabulary_reviews","revision_queue"]) run(`DELETE FROM ${table}`);
        if(isV2) {
          run("DELETE FROM ielts_criterion_scores");
          run("DELETE FROM ielts_assessment_scores");
          run("DELETE FROM ielts_assessments");
        }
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
        if(isV2) for(const table of ieltsTables) {
          for(const row of body.tables[table]) {
            const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
            run(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
          }
        }
        for(const row of body.tables.settings||[]) if(row.id===1) run("UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,acceptable_total=?,stretch_total=?,theme=?,text_size=?,density=?,updated_at=? WHERE id=1",row.deadline,row.daily_target_hours,row.target_total,row.target_rw,row.target_math,row.acceptable_total,row.stretch_total,row.theme,row.text_size,row.density,now());
        for(const row of body.tables.app_state||[]) if(row.id===1) run("UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",row.last_route,row.selected_day,row.last_anchor,now());
      };
      db.transaction(transaction)();
      return json({ok:true,message:isV2?"SAT and IELTS backup restored.":"Legacy SAT backup restored; existing IELTS assessment records were left untouched.",ieltsRestored:isV2});
    }
    if (path==="/api/reset" && req.method==="POST") {
      const body=await parseBody(req); if(body.confirm!=="RESET STUDY PROGRESS") return err("Confirmation text did not match.");
      db.exec("DELETE FROM attempts; DELETE FROM vocabulary_reviews; DELETE FROM revision_queue; DELETE FROM ielts_assessments; UPDATE tasks SET completed=0,completed_at=NULL; UPDATE mastery SET status='not-started',lesson_completed_at=NULL,attempt_count=0,correct_count=0,hard_attempts=0,last_practice_at=NULL,mastered_at=NULL,evidence_json='{}'; UPDATE vocabulary SET status='new',next_review=NULL,last_review=NULL,correct_streak=0; UPDATE mock_tests SET rw_score=NULL,math_score=NULL,total_score=NULL,domain_results_json='{}',notes=NULL,submitted_at=NULL;");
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

Bun.serve({hostname:HOST,port:PORT,fetch:fetchHandler});
console.log(`Rainforce listening at http://${HOST}:${PORT} (Bun)`);
console.log(`Database: ${DB_PATH}`);
