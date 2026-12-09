// IELTS engine: assessment CRUD + validation (logic ported verbatim from the
// 1.2.2 handlers — score scale separation is preserved throughout), the
// workspace overview, and band progress series.
import { now } from "../http/respond.ts";
import { IELTS_CONTENT } from "../../content/packs.ts";

const { IELTS_PILLARS, IELTS_ACTIONS, IELTS_MISSIONS, IELTS_RESOURCES, IELTS_CRITERIA, IELTS_LESSONS, IELTS_BAND_NOTES } = IELTS_CONTENT;

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (db:any, sql:string,...args:any[]) => db.prepare(sql).run(...args);
const runTransaction = (db:any, fn:()=>void) => db.transaction(fn)();

const IELTS_TYPES = ["listening","academic-reading","writing-task-1","writing-task-2","speaking","full-mock"] as const;
const IELTS_COMPONENTS = ["listening","academic-reading","writing-task-1","writing-task-2","speaking","writing","overall"] as const;
const validBand = (value:any) => value===null || value===undefined || (typeof value==="number" && Number.isFinite(value) && value>=0 && value<=9 && Number.isInteger(value*2));
const cleanOptionalText = (value:any,max:number) => value===undefined||value===null||value===""?null:String(value).trim().slice(0,max);

export const validatePayload = (body:any) => {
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

export const listAssessments = (db:any) => all(db,"SELECT * FROM ielts_assessments ORDER BY assessment_date DESC,id DESC").map((assessment:any) => ({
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
  scores:all(db,"SELECT * FROM ielts_assessment_scores WHERE assessment_id=? ORDER BY CASE component WHEN 'listening' THEN 1 WHEN 'academic-reading' THEN 2 WHEN 'writing-task-1' THEN 3 WHEN 'writing-task-2' THEN 4 WHEN 'speaking' THEN 5 WHEN 'writing' THEN 6 ELSE 7 END",assessment.id).map((score:any) => ({
    component:score.component,
    band:score.band,
    rawCorrect:score.raw_correct,
    rawTotal:score.raw_total,
    durationMin:score.duration_min,
    feedback:score.feedback,
    criteria:all(db,"SELECT criterion_key AS criterion,band FROM ielts_criterion_scores WHERE score_id=? ORDER BY criterion_key",score.id)
  }))
}));

export const saveAssessment = (db:any,body:any,id:number|null=null) => {
  const assessmentDate=String(body.assessmentDate);
  const type=String(body.type);
  const values=[assessmentDate,type,cleanOptionalText(body.title,160),cleanOptionalText(body.provider,120),cleanOptionalText(body.sourceRef,240),cleanOptionalText(body.evaluator,120),cleanOptionalText(body.feedback,3000),body.durationMin===""||body.durationMin===undefined||body.durationMin===null?null:Number(body.durationMin),cleanOptionalText(body.resourceUrl,500),cleanOptionalText(body.bookEdition,120),cleanOptionalText(body.testNumber,60),cleanOptionalText(body.sectionPart,100),String(body.completionState||"completed")];
  const write=()=>{
    let assessmentId=id;
    if (assessmentId===null) {
      const result=run(db,"INSERT INTO ielts_assessments(assessment_date,assessment_type,title,provider,source_ref,evaluator,feedback,duration_min,resource_url,book_edition,test_number,section_part,completion_state,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",...values,now(),now());
      assessmentId=Number(result.lastInsertRowid);
    } else {
      run(db,"UPDATE ielts_assessments SET assessment_date=?,assessment_type=?,title=?,provider=?,source_ref=?,evaluator=?,feedback=?,duration_min=?,resource_url=?,book_edition=?,test_number=?,section_part=?,completion_state=?,updated_at=? WHERE id=?",...values,now(),assessmentId);
      run(db,"DELETE FROM ielts_assessment_scores WHERE assessment_id=?",assessmentId);
    }
    for (const score of body.scores) {
      const result=run(db,"INSERT INTO ielts_assessment_scores(assessment_id,component,band,raw_correct,raw_total,duration_min,feedback) VALUES(?,?,?,?,?,?,?)",assessmentId,score.component,Number(score.band),score.rawCorrect===""||score.rawCorrect===undefined||score.rawCorrect===null?null:Number(score.rawCorrect),score.rawTotal===""||score.rawTotal===undefined||score.rawTotal===null?null:Number(score.rawTotal),score.durationMin===""||score.durationMin===undefined||score.durationMin===null?null:Number(score.durationMin),cleanOptionalText(score.feedback,1500));
      const scoreId=Number(result.lastInsertRowid);
      for (const criterion of (score.criteria||[])) run(db,"INSERT INTO ielts_criterion_scores(score_id,criterion_key,band) VALUES(?,?,?)",scoreId,criterion.criterion,Number(criterion.band));
    }
    return assessmentId;
  };
  let resultId:number|null=null;
  runTransaction(db,()=>{resultId=write();});
  return resultId;
};

export const deleteAssessment = (db:any,id:number) => { run(db,"DELETE FROM ielts_assessments WHERE id=?",id); };

// IELTS statics (bootstrap-era contract, served from the content pack).
export const ieltsStatic = () => ({ pillars: IELTS_PILLARS, actions: IELTS_ACTIONS, missions: IELTS_MISSIONS, resources: IELTS_RESOURCES, lessons: IELTS_LESSONS, criteria: IELTS_CRITERIA, bandNotes: IELTS_BAND_NOTES });

export const ieltsOverview = (db:any) => {
  const assessments = listAssessments(db);
  const MODULES = ["listening","academic-reading","writing-task-1","writing-task-2","speaking"] as const;
  const modules = MODULES.map((module) => {
    const relevant = assessments.filter((a:any) => a.type===module || (module.startsWith("writing-task") && a.type===module) || a.type==="full-mock");
    const bandsFor = (component:string) => relevant.flatMap((a:any) => a.scores.filter((s:any) => s.component===component && s.band!==null).map((s:any) => ({ date:a.assessmentDate, band:s.band })));
    const bands = bandsFor(module);
    const lesson = (IELTS_LESSONS as any[]).find((l) => l.module===module);
    return {
      module, lesson: lesson ? { title: lesson.title, principle: lesson.principle } : null,
      lessonsRead: null, assessmentsLogged: relevant.length, latestBand: bands.length ? bands[bands.length-1].band : null,
      bandsTotal: bands.length,
    };
  });
  const missions = (IELTS_MISSIONS as any[]).map((m) => {
    const task = get(db,"SELECT completed,completed_at FROM tasks WHERE id=?",m.id) as any;
    return { ...m, completed: Boolean(task?.completed), completedAt: task?.completed_at || null };
  });
  return {
    boundary: "Rainforce records manually assessed IELTS bands (0–9, half-band steps). It never auto-scores essays or speech, and contains no Cambridge/IDP test content.",
    modules, missions,
    pillars: IELTS_PILLARS, resources: IELTS_RESOURCES,
    assessments: { total: assessments.length, latest: assessments[0] || null },
  };
};

export const ieltsProgress = (db:any) => {
  const assessments = listAssessments(db);
  const COMPONENTS = ["listening","academic-reading","writing","speaking","overall"] as const;
  const series: Record<string, { date:string; band:number }[]> = {};
  for (const component of COMPONENTS) series[component] = [];
  for (const a of assessments) {
    for (const score of (a as any).scores) {
      if ((score as any).band===null || score.band===undefined) continue;
      const component = (score as any).component;
      const key = component === "writing-task-1" || component === "writing-task-2" ? "writing" : component;
      if (series[key]) series[key].push({ date: (a as any).assessmentDate, band: (score as any).band });
    }
  }
  return { series, n: assessments.length, note: "Bands are manually assessed on the 0–9 half-band IELTS scale." };
};
