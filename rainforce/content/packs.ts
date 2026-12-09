// Content pack registry — the only place new curricula register.
// A pack is content with a version; the loader (server/db/content.ts) re-seeds
// only when the version stored in content_packs differs from the version here.
// Content lives in SQLite; progress (attempts, mastery, reviews, tasks) belongs
// to the learner and is never touched by pack updates. Pack content data files
// live in data/ (unchanged paths from 1.2.x).
import { TOPICS, QUESTIONS, DESMOS_LESSONS } from "../data/curriculum.ts";
import { CAMPAIGN, DAY_PLAN, RESOURCES } from "../data/plan.ts";
import { VOCABULARY } from "../data/vocabulary.ts";
import { IELTS_PILLARS, IELTS_ACTIONS, IELTS_MISSIONS, IELTS_RESOURCES, IELTS_CRITERIA, IELTS_LESSONS, IELTS_BAND_NOTES } from "../data/ielts.ts";
import { COLLOCATIONS } from "../data/collocations.ts";
import { blocksForDay, plannedTotals, GATES, CONTINGENCIES } from "../data/day-template.ts";
import { SHARED_SKILLS } from "../data/shared-skills.ts";

export type Pack = {
  id: string;
  version: number;
  kind: string;
  /** DB seeding statements for this pack (idempotent INSERT OR IGNORE / targeted UPDATE). */
  seed: (helpers: SeedHelpers) => void;
};

export type SeedHelpers = {
  db: any; // bun:sqlite Database
  now: () => string;
  dayDate: (day: number) => string;
  slug: (s: string) => string;
};

export const REGISTRY: Pack[] = [
  {
    id: "sat-core",
    version: 2,
    kind: "exam",
    seed(h) {
      seedSatCore(h);
    },
  },
  {
    id: "ielts-academic",
    version: 3,
    kind: "exam",
    seed(h) {
      seedIeltsAcademic(h);
    },
  },
];

// ---------------------------------------------------------------------------
// sat-core: topics, lessons, mastery seeds, questions, the fixed 19-day
// calendar (days + SAT tasks), vocabulary, resources, Desmos mini-course,
// and the two official mock slots. Ported verbatim from the 1.2.2 boot block.
// ---------------------------------------------------------------------------
function seedSatCore({ db, now, dayDate, slug }: SeedHelpers) {
  const byId = new Map(TOPICS.map((t: any) => [t.id, t]));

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
  // 2.1: four official full-length slots — Day 1 baseline, Day 8 and Day 15
  // protected checkpoints, Day 18 final dress rehearsal.
  const mockSlots: [number, number][] = [[3,1],[1,8],[2,15],[4,18]];
  for (const [id, day] of mockSlots) db.prepare("INSERT OR IGNORE INTO mock_tests(id,planned_day,test_date) VALUES(?,?,?)").run(id, day, dayDate(day));
}

// ---------------------------------------------------------------------------
// ielts-academic: the fixed IELTS mission tasks (appended after each day's SAT
// tasks with stable explicit ids) — the mission placement data of the campaign.
// The remaining IELTS content (pillars, actions, resources, criteria, lessons)
// is served directly from this pack's TS modules without DB writes.
// ---------------------------------------------------------------------------
function seedIeltsAcademic({ db, dayDate }: SeedHelpers) {
  const insertTask = db.prepare(`INSERT OR IGNORE INTO tasks(id,day_num,sort_order,kind,title,description,topic_id,href,estimate_min,priority,optional)
VALUES(?,?,?,?,?,?,?,?,?,?,?)`);
  for (const plan of (DAY_PLAN as any[])) {
    const satCount = [
      (plan.day===1?1:0),
      2, // math + reading lessons
      1, // practice / mock slot
      1, // vocabulary
      1, // revision
      (plan.desmos !== undefined && plan.desmos !== null && plan.day !== 19 ? 1 : 0),
      (plan.day === 19 ? 1 : 0), // taper
    ].reduce((a,b)=>a+b,0);
    const ieltsMissions = (IELTS_MISSIONS as readonly any[]).filter(m => m.day === plan.day);
    ieltsMissions.forEach((mission:any, idx:number) => {
      insertTask.run(
        mission.id, plan.day, satCount + idx + 1, mission.kind||"ielts", mission.title, mission.description, null,
        mission.kind==="ielts-mock"?"/ielts/mission/day-12":mission.kind==="ielts-review"?"/ielts/assessments":`/ielts/mission/day-${String(mission.day).padStart(2,"0")}`,
        mission.minutes, mission.kind==="ielts-mock"?1:2, 0,
      );
    });
  }
  // 2.1: the 95-collocation deck joins the shared vocabulary bank (kind=
  // 'collocation'), 5 per day beside the 20 single-word entries. Idempotent
  // INSERT OR IGNORE; existing word rows and their review history untouched.
  const insertCollocation = db.prepare("INSERT OR IGNORE INTO vocabulary(day_num,word,definition,example,kind) VALUES(?,?,?,?,?)");
  for (const item of COLLOCATIONS) {
    if (!db.prepare("SELECT id FROM vocabulary WHERE word=?").get(item.phrase)) {
      insertCollocation.run(item.day, item.phrase, item.meaning, item.example, "collocation");
    }
  }
  void dayDate;
}

// IELTS statics exported for the API layer (bootstrap-era contract preserved
// for the ielts overview endpoint; served from memory, never from the DB).
// The 2.1 program statics (day blocks, gates, contingencies, shared skills,
// band notes, planned volume) are served the same way — no DB rows, so
// steady-state boots stay write-free.
export const IELTS_CONTENT = { IELTS_PILLARS, IELTS_ACTIONS, IELTS_MISSIONS, IELTS_RESOURCES, IELTS_CRITERIA, IELTS_LESSONS, IELTS_BAND_NOTES };
export const PROGRAM_CONTENT = { blocksForDay, plannedTotals, GATES, CONTINGENCIES, SHARED_SKILLS, COLLOCATIONS };
