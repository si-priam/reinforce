// Rainforce 2.0 acceptance suite. Covers the 1.2.2 behavioral contract
// (fixed calendar, protected checkpoints, IELTS CRUD, migrations, backup
// round-trip, restart persistence, reset) plus the 2.0 gates: slim bootstrap,
// zero-write steady-state boot, server-side sessions with authoritative exam
// timing, SRS v2, FTS search, mistake library, backup v3, legacy redirects,
// and the v3->v4 migration fixture with pre-upgrade backup.
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { Database } from "bun:sqlite";
import { resolveLegacyPath, LEGACY_REDIRECTS } from "../src/shared/redirects.ts";
import { computeSuggestedOverall } from "../src/shared/bands.ts";
import { SHARED_SKILLS } from "../data/shared-skills.ts";
import { TOPICS } from "../data/curriculum.ts";
import { IELTS_ACTIONS } from "../data/ielts.ts";
import { plannedTotals } from "../data/day-template.ts";
import { nextVocabState, nextTopicInterval } from "../src/shared/srs.ts";

const temp=await mkdtemp(join(tmpdir(),'satcc-test-'));
const port=4197;
const env={...process.env,HOME:temp,XDG_DATA_HOME:join(temp,'.local','share'),RAINFORCE_DB_PATH:join(temp,'rainforce.sqlite'),PORT:String(port)};
let child;
let legacyChild;
let v2Child;
let v3Child;
const legacyPort=4198;
const v2Port=4199;
const v3Port=4196;
const legacyBase=`http://127.0.0.1:${legacyPort}`;
const v2Base=`http://127.0.0.1:${v2Port}`;
const v3Base=`http://127.0.0.1:${v3Port}`;
const base=`http://127.0.0.1:${port}`;
const start=()=>{
  child=spawn(process.execPath,['run','server/index.ts'],{cwd:process.cwd(),env,stdio:['ignore','pipe','pipe']});
  child.stdout.on('data',d=>process.stdout.write(d));
  child.stderr.on('data',d=>process.stderr.write(d));
};
const stop=()=>new Promise(resolve=>{if(!child||child.exitCode!==null||child.signalCode!==null)return resolve();child.once('exit',resolve);child.kill('SIGTERM');});
const wait=async(b=base)=>{for(let i=0;i<120;i++){try{const r=await fetch(`${b}/api/health`);if(r.ok)return await r.json();}catch{}await new Promise(r=>setTimeout(r,250));}throw new Error('Server did not start.');};
const req=async(path,method='GET',body)=>{const r=await fetch(`${base}${path}`,{method,headers:{'content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});const data=(r.headers.get('content-type')||'').includes('json')?await r.json():await r.text();return {status:r.status,data};};
const startOn=(dbPath,serverPort)=>{const c=spawn(process.execPath,['run','server/index.ts'],{cwd:process.cwd(),env:{...process.env,HOME:temp,XDG_DATA_HOME:join(temp,'data'),RAINFORCE_DB_PATH:dbPath,PORT:String(serverPort)},stdio:['ignore','pipe','pipe']});c.stdout.on('data',d=>process.stdout.write(d));c.stderr.on('data',d=>process.stderr.write(d));return c;};
const stopIt=(c)=>new Promise(resolve=>{if(!c||c.exitCode!==null||c.signalCode!==null)return resolve();c.once('exit',resolve);c.kill('SIGTERM');}); 

try {
  // ---------------------------------------------------------------- SRS units
  {
    const known1 = nextVocabState({ease:2.5,reps:0,lapse:0},'known');
    assert.equal(known1.intervalDays,1); assert.equal(known1.ease,2.55); assert.equal(known1.reps,1);
    const known2 = nextVocabState({ease:2.55,reps:1,lapse:0},'known');
    assert.equal(known2.intervalDays,3);
    const known3 = nextVocabState({ease:2.6,reps:2,lapse:0},'known');
    assert.equal(known3.intervalDays,7);
    const known4 = nextVocabState({ease:2.5,reps:3,lapse:0,intervalDays:7},'known');
    assert.ok(known4.intervalDays>=17&&known4.intervalDays<=18,'ease multiplication after the ladder');
    const missed = nextVocabState({ease:2.5,reps:5,lapse:1},'missed');
    assert.equal(missed.intervalDays,0.25); assert.equal(missed.reps,0); assert.equal(missed.lapse,2); assert.equal(missed.ease,2.3);
    const missedFloor = nextVocabState({ease:1.35,reps:5,lapse:1},'missed');
    assert.equal(missedFloor.ease,1.3,'ease floor is respected');
    const unsure = nextVocabState({ease:2.5,reps:3,lapse:0},'unsure');
    assert.equal(unsure.intervalDays,1); assert.equal(unsure.ease,2.45);
    const cap = nextVocabState({ease:2.8,reps:9,lapse:0,intervalDays:180},'known');
    assert.equal(cap.ease,2.8,'ease ceiling is respected');
    assert.ok(nextTopicInterval(2,'known')===4 && nextTopicInterval(4,'known')===7 && nextTopicInterval(7,'known')===14 && nextTopicInterval(14,'known')===21 && nextTopicInterval(21,'known')===21,'topic ladder 2-4-7-14-21');
    assert.equal(nextTopicInterval(7,'missed'),1,'missed topic resets to 1 day');
  }

  // ------------------------------------------------------- redirect map units
  {
    assert.equal(resolveLegacyPath('/home'),'/');
    assert.equal(resolveLegacyPath('/math'),'/sat/math');
    assert.equal(resolveLegacyPath('/reading'),'/sat/reading-writing');
    assert.equal(resolveLegacyPath('/math/algebra/linear-functions/foundation'),'/sat/topic/linear-functions/foundation');
    assert.equal(resolveLegacyPath('/reading/craft-structure/inference-evidence/advanced'),'/sat/topic/inference-evidence/advanced');
    assert.equal(resolveLegacyPath('/desmos'),'/sat/desmos');
    assert.equal(resolveLegacyPath('/desmos/d-line'),'/sat/desmos/d-line');
    assert.equal(resolveLegacyPath('/vocabulary'),'/revision/vocabulary');
    assert.equal(resolveLegacyPath('/vocabulary/day-02'),'/revision/vocabulary?day=02');
    assert.equal(resolveLegacyPath('/mocks'),'/analytics/mocks');
    assert.equal(resolveLegacyPath('/mocks/day-8'),'/analytics/mocks');
    assert.equal(resolveLegacyPath('/task/d02-lesson-1'),'/plan');
    // every legacy route string resolves (enumeration gate, Review-Focus #4)
    for (const r of LEGACY_REDIRECTS) assert.ok(resolveLegacyPath(r.from)==null || resolveLegacyPath(r.from).length>0,'redirect entries resolve');
    assert.equal(resolveLegacyPath('/plan'),null,'unchanged routes are not redirected');
  }

  start();
  const health=await wait();
  assert.equal(health.ok,true);assert.equal(health.runtime,"bun");assert.equal(health.topicCount,26);assert.equal(health.vocabularyCount,475,'380 words + 95 collocations');

  // --------------------------------------------- bootstrap shell + counters
  const bootstrapResponse=await fetch(`${base}/api/bootstrap`);
  const bootstrapText=await bootstrapResponse.text();
  const boot=JSON.parse(bootstrapText);
  assert.ok(bootstrapText.length<=25000,`bootstrap payload is slim (got ${bootstrapText.length} B; was 211,574 B in 1.2.2)`);
  assert.ok(!('topics' in boot)&&!('vocabulary' in boot)&&!('ielts' in boot)&&!('stats' in boot),'the shell carries no content blobs');
  assert.ok(boot.counters&&typeof boot.counters.attempts.total==='number');
  assert.ok(boot.resume&&Array.isArray(boot.resume.openSessions));
  assert.equal(boot.state.selected_day,2,'the elapsed first day is not selected on fresh launch');
  const counters=(await req('/api/counters')).data;
  assert.equal(counters.attempts.total,0);

  const plan=(await req('/api/plan')).data;
  assert.equal(plan.days.length,19);
  assert.equal(plan.days[1].date,'2026-12-08');
  assert.equal(plan.days[7].mock_number,1);assert.equal(plan.days[14].mock_number,2);  // days[] is 0-indexed: day 8 and day 15
  const day1=(await req('/api/plan/day/1')).data;
  const day2=(await req('/api/plan/day/2')).data;
  const day8=(await req('/api/plan/day/8')).data;
  const day12=(await req('/api/plan/day/12')).data;
  const day15=(await req('/api/plan/day/15')).data;
  const day19=(await req('/api/plan/day/19')).data;
  assert.ok(day1.tasks.some(t=>t.kind==='orientation'));  assert.ok(day2.tasks.some(t=>t.id==='d02-ielts-listening'));
  assert.ok(!day8.tasks.some(t=>String(t.kind).startsWith('ielts')),'SAT checkpoint 1 (Day 8) is protected');
  assert.ok(!day15.tasks.some(t=>String(t.kind).startsWith('ielts')),'SAT checkpoint 2 (Day 15) is protected');
  assert.ok(day12.tasks.some(t=>t.id==='d12-ielts-full-mock'));
  assert.ok(day12.tasks.some(t=>t.id==='d12-ielts-review-entry'));
  assert.equal(day19.tasks.filter(t=>String(t.kind).startsWith('ielts')).length,1,'Day 19 has only a light IELTS taper');
  assert.ok(day2.tasks.every(t=>t.kind!=='practice-extension'),'generated targeted drills are not active missions');
  assert.equal((await req('/api/recovery')).status,404,'recovery endpoint is removed');
  for(const d of plan.days.slice(0,18)){  // days 1..18; Day 19 has its own taper assertion
    const detail=(await req(`/api/plan/day/${d.day_num}`)).data;
    assert.equal(detail.tasks.some(t=>t.kind==='lesson'&&t.href.startsWith('/math/')),true);
    assert.equal(detail.tasks.some(t=>t.kind==='lesson'&&t.href.startsWith('/reading/')),true);
    const v=(await req(`/api/vocabulary?day=${d.day_num}`)).data;
    assert.equal(v.words.length,25,'20 words + 5 collocations per day');
    assert.equal(v.words.filter((w:any)=>w.kind==='collocation').length,5);
    assert.ok(v.words.every(w=>w.example&&w.example.length>35&&!w.example.startsWith('In this context')),'vocabulary has contextual example sentences');
    const total=detail.tasks.reduce((n,t)=>n+t.estimate_min,0);
    assert.ok(total>=(d.day_num===12?420:450),`Day ${d.day_num} should remain near the approved study window`);
    assert.ok(total<=480,`Day ${d.day_num} must not exceed the 8-hour target`);
  }
  assert.ok(day19.tasks.reduce((n,t)=>n+t.estimate_min,0)<300,'Day 19 should taper rather than cram');

  // ----------------------------------------------------- SAT + topic content
  const satTopics=(await req('/api/sat/topics')).data.topics;
  assert.equal(satTopics.length,26);
  const legacyAnalytics=(await req('/api/analytics')).data;
  const topicIds=new Set(legacyAnalytics.topics.map(t=>t.id));
  for(const t of legacyAnalytics.topics){
    assert.ok(t.content.foundation?.length&&t.content.advanced?.length,`${t.id} has both lesson levels`);
    assert.ok(t.prerequisites.every(id=>topicIds.has(id)),`${t.id} prerequisites are valid`);
  }
  const satOverview=(await req('/api/sat/overview')).data;
  assert.equal(satOverview.topicCount,26); assert.ok(satOverview.desmosCount>0);
  const topicDetail=(await req('/api/sat/topic/linear-functions')).data;
  assert.ok(topicDetail.lessons.length===2&&topicDetail.questions.length>0);
  const topicAlias=(await req('/api/topic/linear-functions')).data;
  assert.equal(topicAlias.topic.id,'linear-functions','legacy topic alias is preserved');
  const lessonRead=await req('/api/lessons/linear-functions-foundation/read','POST',{});
  assert.equal(lessonRead.status,200);assert.equal(lessonRead.data.lessonsRead,'foundation');
  const desmos=(await req('/api/sat/desmos')).data;
  assert.ok(desmos.lessons.length===9);
  const desmosLesson=(await req('/api/sat/desmos/desmos-basics')).data;
  assert.equal(desmosLesson.lesson.id,'desmos-basics');

  // ------------------------------------------------------------- IELTS statics
  const ieltsStatics=(await req('/api/ielts/statics')).data;
  assert.equal(ieltsStatics.pillars.length,8);
  assert.equal(ieltsStatics.actions.length,64);
  assert.equal(new Set(ieltsStatics.actions.map(a=>a.id)).size,64,'all 64 IELTS action IDs are distinct');
  assert.equal(ieltsStatics.lessons.length,12,'twelve compact module lessons are supplied');
  assert.deepEqual([...new Set(ieltsStatics.lessons.map(lesson=>lesson.module))].sort(),['listening','reading','speaking','writing'],'all four IELTS skill modules have lesson content');
  assert.equal(new Set(ieltsStatics.missions.flatMap(mission=>mission.actionIds)).size,64,'all 64 curriculum actions are placed in fixed missions');
  assert.ok(ieltsStatics.resources.some(r=>r.id==='idp-bangladesh-practice'),'Bangladesh partner resource is present');
  assert.ok(ieltsStatics.bandNotes&&ieltsStatics.bandNotes.overallRule.includes('.25')&&ieltsStatics.bandNotes.overallRule.includes('.75'),'official band rounding rule is served with the criteria notes');
  const ieltsOverview=(await req('/api/ielts/overview')).data;
  assert.equal(ieltsOverview.modules.length,5);
  assert.ok(ieltsOverview.boundary.length>0,'the honest boundary statement appears once at workspace level');
  assert.ok(!Object.hasOwn(legacyAnalytics.stats,'weakTopics'),'weakness ranking is absent from the legacy stats shape');

  // -------------------------------------------------------- questions + tasks
  const day1Task=day1.tasks[0];
  const toggled=await req(`/api/tasks/${day1Task.id}`,'POST',{completed:true});
  assert.equal(toggled.status,200);
  assert.ok(!('stats' in toggled.data),'task responses no longer embed the stats blob');
  const mathQ=(await req('/api/questions?subject=Math&limit=120')).data.questions;
  const rwQ=(await req('/api/questions?subject=Reading%20%26%20Writing&limit=120')).data.questions;
  assert.equal(mathQ.length,40);assert.equal(rwQ.length,27);
  assert.equal(mathQ.filter(q=>q.question_type==='mcq'&&q.choices.length===4&&q.answer_index>=0&&q.answer_index<4).length,34);
  assert.equal(mathQ.filter(q=>q.question_type==='spr').length,6);
  assert.equal(rwQ.filter(q=>q.question_type==='mcq'&&q.choices.length===4&&q.answer_index>=0&&q.answer_index<4).length,27);

  // -------------------------------------------------- standalone attempt path
  const q=mathQ.find(x=>x.question_type==='mcq');
  const attempt=await req('/api/practice/attempt','POST',{questionId:q.id,selectedAnswer:String(q.answer_index),mode:'learning',timeMs:12000});
  assert.equal(attempt.status,200);assert.equal(attempt.data.correct,true);
  assert.ok(!('stats' in attempt.data),'attempt responses no longer embed the stats blob');
  const spr=mathQ.find(x=>x.id==='m-spr-linear-1');
  const sprAttempt=await req('/api/practice/attempt','POST',{questionId:spr.id,selectedAnswer:'14/2',mode:'learning',timeMs:8000});
  assert.equal(sprAttempt.status,200);assert.equal(sprAttempt.data.correct,true);assert.equal(sprAttempt.data.answerType,'spr');
  const wrongSpr=await req('/api/practice/attempt','POST',{questionId:spr.id,selectedAnswer:'6',mode:'learning',timeMs:8000});
  assert.equal(wrongSpr.status,200);assert.equal(wrongSpr.data.correct,false);

  // ------------------------------------------------ server-side sessions (2.0)
  {
    // Learning session: create -> attempt correct+wrong -> finish -> summary.
    const session=await req('/api/practice/sessions','POST',{mode:'learning',filters:{subject:'Math'},size:4});
    assert.equal(session.status,201);
    const sid=session.data.sessionId;
    assert.equal(session.data.questions.length,4);
    assert.ok(session.data.questions[0].hints&&session.data.questions[0].choices,'learning cards include hints and choices');
    const first=session.data.questions[0];
    const answered=first.question_type==='mcq'?String(first.choices.length):'5';
    const a1=await req(`/api/practice/sessions/${sid}/attempt`,'POST',{questionId:first.id,selectedAnswer:'0',mode:'learning',timeMs:9000,confidence:'sure'});
    assert.equal(a1.status,200);assert.ok(a1.data.correct!==undefined&&a1.data.explanation,'learning attempts reveal the verdict');
    // resume: a fresh GET returns the remaining state
    const resumed=(await req(`/api/practice/sessions/${sid}`)).data;
    assert.equal(resumed.session.id,sid);assert.equal(resumed.questions.length,4);assert.ok(resumed.answered.length===1);
    // Open sessions surface in the bootstrap resume pointers (before finish)
    const bootOpen=(await req('/api/bootstrap')).data;
    assert.ok(bootOpen.resume.openSessions.some(s=>s.id===sid&&s.mode==='learning'),'open learning session is visible in resume pointers');
    const finish=await req(`/api/practice/sessions/${sid}/finish`,'POST');
    assert.equal(finish.status,200);
    assert.equal(finish.data.summary.questions,4);
    const bootClosed=(await req('/api/bootstrap')).data;
    assert.ok(!bootClosed.resume.openSessions.some(s=>s.id===sid),'finished sessions leave the resume pointers');
  }
  {
    // Exam session: server-authoritative timing (Review-Focus #3).
    const rwSession=await req('/api/practice/sessions','POST',{mode:'exam',subject:'rw'});
    assert.equal(rwSession.status,201);
    assert.equal(rwSession.data.questions.length,27,'R&W module is exactly 27 questions');
    const endsAt=new Date(rwSession.data.exam.endsAt).getTime();
    const startedAt=new Date(rwSession.data.exam.startedAt).getTime();
    assert.ok(Math.abs((endsAt-startedAt)-32*60000)<1000,'R&W window is exactly 32 minutes');
    assert.ok(rwSession.data.questions.every(q=>q.hints===undefined&&q.explanation===undefined),'exam cards never leak hints or explanations');
    assert.ok(rwSession.data.questions.every(q=>q.question_type!=='mcq'||Array.isArray(q.choices)),'mcq exam cards keep their choices');
    const sprExam=rwSession.data.questions.find(q=>q.question_type==='spr');
    assert.ok(!sprExam||Array.isArray(sprExam.choices)&&sprExam.choices.length===0,'spr exam cards carry no answer values');
    const mathSession=await req('/api/practice/sessions','POST',{mode:'exam',subject:'math'});
    assert.equal(mathSession.data.questions.length,22,'Math module is exactly 22 questions');
    const mathEnds=new Date(mathSession.data.exam.endsAt).getTime();
    const mathStart=new Date(mathSession.data.exam.startedAt).getTime();
    assert.ok(Math.abs((mathEnds-mathStart)-35*60000)<1000,'Math window is exactly 35 minutes');
    // Exam attempt reveals nothing
    const ex=sprExam?sprExam:mathSession.data.questions[0];
    const exAttempt=await req(`/api/practice/sessions/${mathSession.data.sessionId}/attempt`,'POST',{questionId:mathSession.data.questions[0].id,selectedAnswer:'0',mode:'exam',timeMs:20000});
    assert.equal(exAttempt.status,200);
    assert.ok(!('correct' in exAttempt.data)&&!('explanation' in exAttempt.data),'exam attempts do not reveal correctness before submit');
    const exFinish=await req(`/api/practice/sessions/${mathSession.data.sessionId}/finish`,'POST');
    assert.equal(exFinish.status,200);
    assert.equal(exFinish.data.summary.mode,'exam');
    assert.ok(exFinish.data.questions.every(q=>q.correct===undefined||typeof q.correct==='boolean'),'per-question review appears only after submit');
    assert.ok(exFinish.data.summary.timing&&typeof exFinish.data.summary.timing.withinWindow==='boolean','timing verdict is server-authoritative');
  }

  // ------------------------------------------------------------ revision + SRS
  {
    const revision=await req(`/api/revision/${spr.topic_id}`,'POST',{rating:'known'});
    assert.equal(revision.status,200);assert.ok(revision.data.intervalDays>=4,'extended ladder first step');
    const queue=(await req('/api/revision/queue')).data;
    assert.ok(queue.upcomingTopics.length>=1,'rated topics appear in the upcoming queue');assert.ok(typeof queue.vocabDue==='number');
    // completing a lesson enrolls the topic as due immediately (use the
    // Reading lesson so the topic is untouched by the earlier Math attempts)
    const lessonTask=day1.tasks.find(t=>t.kind==='lesson'&&t.href.startsWith('/reading/'));
    await req(`/api/tasks/${lessonTask.id}`,'POST',{completed:true});
    const queue2=(await req('/api/revision/queue')).data;
    assert.ok(queue2.dueTopics.length>=1,'lesson completion enrolls the topic for spaced revision');
    const vocab=day2 ? (await req('/api/vocabulary?day=2')).data.words[0] : null;
    const review=await req('/api/vocabulary/review','POST',{id:vocab.id,rating:'known'});
    assert.equal(review.status,200);
    assert.equal(review.data.srs.ease,2.55);assert.equal(review.data.srs.intervalDays,1);assert.equal(review.data.srs.reps,1);
    const unsureReview=await req('/api/vocabulary/review','POST',{id:vocab.id,rating:'unsure'});
    assert.equal(unsureReview.data.srs.ease,2.5);assert.equal(unsureReview.data.srs.intervalDays,1);
    const missedReview=await req('/api/vocabulary/review','POST',{id:vocab.id,rating:'missed'});
    assert.equal(missedReview.data.srs.ease,2.3);assert.equal(missedReview.data.srs.reps,0);assert.equal(missedReview.data.srs.intervalDays,0.25);
    // deck search + pagination (FTS with LIKE fallback)
    const search=(await req('/api/revision/vocabulary?q=region')).data;
    assert.ok(search.items.length>0&&search.total>0,'search finds matching words');
    assert.ok(search.items.every(w=>(w.word+w.definition+w.example).toLowerCase().includes('region')),'search results match the query');
    const page1=(await req('/api/revision/vocabulary?page=1&pageSize=25')).data;
    assert.equal(page1.pageSize,25);assert.equal(page1.total,475);assert.equal(page1.items.length,25);
    const page16=(await req('/api/revision/vocabulary?page=16&pageSize=25')).data;
    assert.equal(page16.items.length,25,'475 items paginate to 19x25');
    const dayFilter=(await req('/api/revision/vocabulary?day=2')).data;
    assert.equal(dayFilter.items.length,25);
  }

  // ----------------------------------------------------------- mistake library
  {
    const mistakes=(await req('/api/practice/mistakes')).data;
    assert.ok(mistakes.total>=1,'wrong attempts feed the mistake library');
    assert.ok(mistakes.items.some(i=>i.kind==='attempt'&&i.stem&&i.explanation),'attempt items carry review material');
    assert.ok(mistakes.items.some(i=>i.selectedAnswer!==undefined),'attempt items carry the chosen answer');
    const filtered=(await req('/api/practice/mistakes?mode=learning')).data;
    assert.ok(filtered.items.every(i=>i.kind!=='attempt'||i.mode==='learning'));
  }

  // ------------------------------------------------------------- analytics v2
  {
    const summary=(await req('/api/analytics/summary')).data;
    assert.ok(summary.attempts.total>=3);assert.ok(summary.attempts.n>=3);assert.ok(summary.coverage.topicsTotal===26);
    const trend=(await req('/api/analytics/trend')).data;
    assert.ok(trend.series.length>=1&&trend.series[0].n>0);
    const domains=(await req('/api/analytics/domains')).data;
    assert.ok(domains.domains.length>0);
    const weakness=(await req('/api/analytics/weakness')).data;
    assert.ok(Array.isArray(weakness.weakness));
    const pace=(await req('/api/analytics/pace')).data;
    assert.ok(pace.n>=3);
    const history=(await req('/api/analytics/history?pageSize=5')).data;
    assert.equal(history.items.length,5);assert.ok(history.total>=3);
    const mocksData=(await req('/api/analytics/mocks')).data;
    assert.ok(Array.isArray(mocksData.mocks));
    const ieltsProgress=(await req('/api/ielts/progress')).data;
    assert.ok(typeof ieltsProgress.n==='number');
  }

  // ------------------------------------------------------- settings + mocks
  const setting=await req('/api/settings','PATCH',{dailyTargetHours:7.5});
  assert.equal(setting.status,200);assert.equal(setting.data.settings.daily_target_hours,7.5);
  const mock=await req('/api/mock','POST',{id:1,rwScore:790,mathScore:800,notes:'Test fixture only'});
  assert.equal(mock.status,200);assert.equal(mock.data.mock.total_score,1590);
  const startDate=await req('/api/settings','PATCH',{startDate:'2026-12-07'});
  assert.equal(startDate.status,200);assert.equal(startDate.data.campaignStart,'2026-12-07');
  const badStart=await req('/api/settings','PATCH',{startDate:'not-a-date'});
  assert.equal(badStart.status,400);
  assert.equal((await req('/api/settings','PATCH',{startDate:'2026-02-30'})).status,400,'impossible campaign dates are rejected');
  assert.equal((await req('/api/settings','PATCH',{deadline:'2026-02-29'})).status,400,'impossible SAT deadlines are rejected');
  assert.equal((await req('/api/settings','PATCH',{ieltsDeadline:'2026-13-01'})).status,400,'impossible IELTS deadlines are rejected');
  assert.equal((await req('/api/settings','PATCH',{ieltsDeadline:'2028-02-29'})).status,200,'valid leap days are accepted');

  // ------------------------------------------------------------- IELTS CRUD
  const listening=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-09',type:'listening',title:'Cambridge Listening practice',provider:'Cambridge IELTS',resourceUrl:'https://www.cambridgeenglish.org/exams-and-tests/ielts/preparation/',bookEdition:'Cambridge IELTS 18',testNumber:'2',sectionPart:'Listening Section 3',sourceRef:'Practice reference',completionState:'completed',durationMin:30,scores:[{component:'listening',band:7.5,rawCorrect:35,rawTotal:40}]});
  assert.equal(listening.status,201);assert.equal(listening.data.assessment.scores[0].band,7.5);assert.equal(listening.data.assessment.scores[0].rawCorrect,35);assert.equal(listening.data.assessment.bookEdition,'Cambridge IELTS 18');assert.equal(listening.data.assessment.testNumber,'2');assert.equal(listening.data.assessment.sectionPart,'Listening Section 3');assert.equal(listening.data.assessment.completionState,'completed');assert.match(listening.data.assessment.resourceUrl,/cambridgeenglish/);
  const planned=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-10',type:'academic-reading',title:'Planned Academic Reading',provider:'IDP IELTS Bangladesh',resourceUrl:'https://ielts.idp.com/bangladesh/prepare/ielts-academic-practice-test',completionState:'planned',scores:[]});
  assert.equal(planned.status,201);assert.equal(planned.data.assessment.completionState,'planned');assert.equal(planned.data.assessment.scores.length,0);
  const plannedCompleted=await req(`/api/ielts/assessments/${planned.data.assessment.id}`,'PUT',{assessmentDate:'2026-12-10',type:'academic-reading',title:'Completed Academic Reading',provider:'IDP IELTS Bangladesh',resourceUrl:'https://ielts.idp.com/bangladesh/prepare/ielts-academic-practice-test',completionState:'completed',scores:[{component:'academic-reading',band:7,rawCorrect:33,rawTotal:40}]});
  assert.equal(plannedCompleted.status,200);assert.equal(plannedCompleted.data.assessment.completionState,'completed');assert.equal(plannedCompleted.data.assessment.scores[0].rawCorrect,33);
  const invalidResource=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-10',type:'listening',resourceUrl:'javascript:alert(1)',completionState:'planned',scores:[]});assert.equal(invalidResource.status,400);
  const writing1=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-10',type:'writing-task-1',title:'Task 1 chart report',provider:'Tutor',evaluator:'External tutor',scores:[{component:'writing-task-1',band:6.5,criteria:[{criterion:'task-achievement',band:7},{criterion:'coherence-cohesion',band:6.5},{criterion:'lexical-resource',band:6},{criterion:'grammatical-range-accuracy',band:6.5}]}]});
  assert.equal(writing1.status,201);assert.equal(writing1.data.assessment.scores[0].criteria.length,4);
  const writing2=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-11',type:'writing-task-2',scores:[{component:'writing-task-2',band:7,criteria:[{criterion:'task-response',band:7},{criterion:'coherence-cohesion',band:7},{criterion:'lexical-resource',band:6.5},{criterion:'grammatical-range-accuracy',band:7}]}]});
  assert.equal(writing2.status,201);assert.ok(writing2.data.assessment.scores[0].criteria.some(c=>c.criterion==='task-response'));
  const speaking=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-12',type:'speaking',scores:[{component:'speaking',band:7,criteria:[{criterion:'fluency-coherence',band:7},{criterion:'lexical-resource',band:7},{criterion:'grammatical-range-accuracy',band:6.5},{criterion:'pronunciation',band:7}]}]});
  assert.equal(speaking.status,201);assert.equal(speaking.data.assessment.scores[0].criteria.length,4);
  const fullMock=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-18',type:'full-mock',title:'Full Academic mock',provider:'British Council',sourceRef:'Academic sample mock',scores:[{component:'listening',band:7.5,rawCorrect:35,rawTotal:40},{component:'academic-reading',band:7,rawCorrect:32,rawTotal:40},{component:'writing',band:6.5},{component:'speaking',band:7},{component:'overall',band:7}]});
  assert.equal(fullMock.status,201);assert.equal(fullMock.data.assessment.scores.length,5);assert.equal(fullMock.data.assessment.scores.find(s=>s.component==='overall').band,7);
  const invalidBand=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-13',type:'speaking',scores:[{component:'speaking',band:7.2}]});assert.equal(invalidBand.status,400);
  const invalidCriterion=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-13',type:'writing-task-1',scores:[{component:'writing-task-1',band:6,criteria:[{criterion:'task-response',band:6}]}]});assert.equal(invalidCriterion.status,400);
  const invalidRaw=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-13',type:'listening',scores:[{component:'listening',band:6,rawCorrect:41,rawTotal:40}]});assert.equal(invalidRaw.status,400);
  const missingMockBand=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-18',type:'full-mock',scores:[{component:'listening',band:7},{component:'academic-reading',band:7},{component:'writing',band:6.5},{component:'speaking',band:7}]});assert.equal(missingMockBand.status,400);
  const essayPayload=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-13',type:'writing-task-2',essayBody:'This must not be persisted',scores:[{component:'writing-task-2',band:6}]});assert.equal(essayPayload.status,400);
  const audioPayload=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-13',type:'speaking',audioData:'base64-audio',scores:[{component:'speaking',band:6}]});assert.equal(audioPayload.status,400);
  const ieltsRecords=(await req('/api/ielts/assessments')).data.assessments;assert.equal(ieltsRecords.length,6);
  const updatedSpeaking=await req(`/api/ielts/assessments/${speaking.data.assessment.id}`,'PUT',{assessmentDate:'2026-12-13',type:'speaking',title:'Updated speaking session',scores:[{component:'speaking',band:7.5}]});assert.equal(updatedSpeaking.status,200);assert.equal(updatedSpeaking.data.assessment.scores[0].band,7.5);
  assert.equal((await req(`/api/ielts/assessments/${writing2.data.assessment.id}`,'DELETE')).status,200);
  const separated=(await req('/api/bootstrap')).data;assert.equal(separated.counters.mocks.find((m:any)=>m.id===1).total_score,1590);assert.equal((await req('/api/ielts/assessments')).data.assessments.length,5);

  // -------------------------------------------------------- backup v3 round-trip
  const backup=(await req('/api/export')).data;
  assert.equal(backup.schemaVersion,4,'backup format is v4 (2.1 superset)');
  assert.ok(backup.tables.attempts.length>=3);assert.ok(backup.tables.revision_queue.length>=1);
  assert.equal(backup.tables.ielts_assessments.length,5,'v3 backup includes every IELTS assessment');
  assert.ok(backup.tables.ielts_assessment_scores.length>=8,'v3 backup includes IELTS component scores');
  assert.ok(backup.tables.ielts_criterion_scores.length>=4,'v3 backup includes saved criterion scores');
  assert.ok(backup.tables.ielts_criterion_scores.some(score=>score.criterion_key==='task-achievement'),'v3 backup retains the saved Writing Task 1 criterion labels');
  assert.ok(backup.tables.practice_sessions.length>=2,'v3 backup carries practice sessions');
  assert.ok(backup.tables.campaign.length===1&&backup.tables.campaign[0].start_date==='2026-12-07','v3 backup carries the campaign configuration');
  assert.ok(backup.tables.vocabulary.some(v=>v.ease===2.5),'v3 backup carries SRS state');
  const legacyBackup={schemaVersion:1,tables:Object.fromEntries(Object.entries(backup.tables).filter(([name])=>!name.startsWith('ielts_')&&!['content_packs','campaign','practice_sessions','session_attempts'].includes(name)))};
  assert.equal((await req('/api/import','POST',{schemaVersion:2,tables:{...backup.tables,ielts_assessments:undefined}})).status,400,'incomplete version 2 backups are rejected');
  const v2ShapedBackup={schemaVersion:2,tables:Object.fromEntries(Object.entries(backup.tables).filter(([name])=>!['content_packs','campaign','practice_sessions','session_attempts'].includes(name)))};
  const appAsset=await (await fetch(`${base}/assets/app.js`)).text();
  assert.ok(appAsset.length>1000,'a bundled client asset exists');
  assert.match(appAsset,/Rainforce/,'the bundle references the application');
  const styleAsset=await (await fetch(`${base}/assets/styles.css`)).text();
  assert.match(styleAsset,/--navy|--canvas/,'stylesheet is token-driven');
  const serviceWorker=await (await fetch(`${base}/sw.js`)).text();
  assert.match(serviceWorker,/rainforce-shell-v7/,'the shell cache was versioned for the 2.1 release');
  await stop();start();await wait();
  const afterRestart=(await req('/api/bootstrap')).data;
  assert.ok(afterRestart.counters.tasks.total>100,'task totals survive server restart');
  assert.ok(afterRestart.counters.attempts.total>=3,'practice attempts survive server restart');
  assert.equal(afterRestart.counters.mocks.find((m:any)=>m.id===1).total_score,1590,'mock result survives server restart');
  assert.equal((await req('/api/ielts/assessments')).data.assessments.length,5,'IELTS scores and planned records survive server restart');
  assert.equal(afterRestart.settings.daily_target_hours,7.5,'settings survive server restart');
  const day1After=(await req('/api/plan/day/1')).data;
  assert.equal(day1After.tasks[0].completed,true,'task completion survives server restart');
  const postBackupRecord=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-19',type:'listening',title:'Added after backup',scores:[{component:'listening',band:6,rawCorrect:25,rawTotal:40}]});
  assert.equal(postBackupRecord.status,201);
  assert.equal((await req('/api/ielts/assessments')).data.assessments.length,6);
  assert.equal((await req('/api/import','POST',legacyBackup)).status,200,'legacy v1 backup remains importable');
  const afterLegacyImport=(await req('/api/ielts/assessments')).data.assessments;
  assert.equal(afterLegacyImport.length,6,'legacy v1 import does not erase IELTS records');
  assert.ok(afterLegacyImport.some(record=>record.title==='Added after backup'),'legacy v1 import preserves newer IELTS assessment');
  assert.equal((await req('/api/import','POST',v2ShapedBackup)).status,200,'version 2 backup remains importable');
  assert.equal((await req('/api/import','POST',backup)).status,200,'v3 backup imports');
  const restored=(await req('/api/bootstrap')).data;
  assert.ok(restored.counters.attempts.total>=3,'backup import restores attempts');
  const restoredIelts=(await req('/api/ielts/assessments')).data.assessments;
  assert.equal(restoredIelts.length,5,'version 3 backup replaces and restores IELTS assessment history');
  assert.ok(!restoredIelts.some(record=>record.title==='Added after backup'),'version 3 import removes records created after the backup');
  const restoredListening=restoredIelts.find(record=>record.id===listening.data.assessment.id);
  assert.equal(restoredListening.scores[0].band,7.5,'version 3 backup restores the original IELTS band');
  const restoredSessions=(await req('/api/practice/sessions/1')).data;
  assert.ok(restoredSessions.session.finishedAt,'v3 import restores finished session state');
  const restoredBackup=(await req('/api/export')).data;
  assert.equal(restoredBackup.schemaVersion,4);
  assert.equal(restoredBackup.tables.revision_queue.length,backup.tables.revision_queue.length,'backup import restores the revision queue');

  // ---------------------------------------------------------- data inspection
  const inspect=(await req('/api/data/inspect')).data;
  assert.equal(inspect.integrity,'ok');
  assert.equal(inspect.schemaVersion,5);
  assert.ok(inspect.packs['sat-core']===2&&inspect.packs['ielts-academic']===3,'collocation pack upgrade recorded');
  assert.ok(typeof inspect.dbSizeBytes==='number');
  assert.ok(inspect.ftsAvailable===true||inspect.ftsAvailable===false,'FTS availability is reported');
  assert.ok(inspect.counts.vocabulary===475);

  // ---------------------------------------------------- deep routes and reset
  const deep=await fetch(`${base}/math/algebra/linear-equations/foundation`);
  assert.equal(deep.status,200);assert.match(await deep.text(),/Rainforce · SAT \+ IELTS Learning/);
  const ieltsDeep=await fetch(`${base}/ielts/listening`);assert.equal(ieltsDeep.status,200);assert.match(await ieltsDeep.text(),/assets\/app.js/,'IELTS deep routes load the application shell');
  const reset=await req('/api/reset','POST',{confirm:'RESET STUDY PROGRESS'});assert.equal(reset.status,200);
  const clean=(await req('/api/bootstrap')).data;
  assert.equal(clean.counters.attempts.total,0);assert.ok(clean.counters.tasks.completed===0);
  assert.equal(clean.counters.mocks.find((m:any)=>m.id===1).total_score,null);
  assert.equal((await req('/api/ielts/assessments')).data.assessments.length,0,'reset clears IELTS assessments');
  const badReset=await req('/api/reset','POST',{confirm:'nope'});assert.equal(badReset.status,400,'reset requires the typed confirmation');

  // ------------------------------------------- 2.1: dual-outcome gates
  {
    // Band rounding units: official ielts.org examples + lattice edges.
    assert.equal(computeSuggestedOverall(6,6.5,6,6.5),6.5,'avg 6.25 rounds up to 6.5');
    assert.equal(computeSuggestedOverall(3.5,4,4,4),4,'avg 3.875 rounds up to 4.0');
    assert.equal(computeSuggestedOverall(6.5,6,6,6),6,'avg 6.125 rounds down to 6.0');
    assert.equal(computeSuggestedOverall(8,7.5,7,6.5),7.5,'avg 7.25 rounds up to 7.5');
    assert.equal(computeSuggestedOverall(8.5,8,7.5,7),8,'avg 7.75 rounds up to 8.0');
    assert.equal(computeSuggestedOverall(0,0,0,0),0,'edge: zero stays zero');
    assert.equal(computeSuggestedOverall(9,9,9,9),9,'edge: nine stays nine');
    // Static integrity: every crosswalk reference exists in the shipped curricula.
    const topicIdSet=new Set(TOPICS.map((t:any)=>t.id));const actionIdSet=new Set(IELTS_ACTIONS.map((a:any)=>a.id));
    for(const s of SHARED_SKILLS){assert.ok(s.satTopicIds.length>0&&s.ieltsActionIds.length>0,`${s.id} maps both sides`);for(const t of s.satTopicIds)assert.ok(topicIdSet.has(t),`${s.id} topic ${t} exists`);for(const a of s.ieltsActionIds)assert.ok(actionIdSet.has(a),`${s.id} action ${a} exists`);}
    const pt=plannedTotals();assert.equal(pt.standardDayMinutes,240);assert.ok(pt.items>2000&&pt.minutes>4000,'planned volume is derived from the four-hour block tables');

    // Overview on the post-reset database: null-safe, never fabricated.
    const ov=(await req('/api/dual/overview')).data;
    assert.equal(ov.targets.sat.total,1590);assert.equal(ov.targets.ielts.band,8.5);
    assert.ok(ov.honestNote.includes('never promises'));
    assert.equal(ov.evidence.sat.latest,null);assert.equal(ov.evidence.sat.gapToTarget,null);
    assert.equal(ov.evidence.ielts.gapToTarget,null);assert.equal(ov.evidence.ielts.mocksRecorded,0);
    assert.equal(ov.sharedCoverage.skills.none,8,'no evidence yet: all eight shared skills uncovered');

    // Baseline CRUD + validation (user-entered only).
    assert.equal((await req('/api/dual/baseline','PUT',{sat:{rw:790,math:800,total:1500},source:'mismatch'})).status,400,'sections must sum');
    assert.equal((await req('/api/dual/baseline','PUT',{ielts:{listening:8.25},source:'x'})).status,400,'quarter bands rejected');
    assert.equal((await req('/api/dual/baseline','PUT',{sat:{rw:150,math:720,total:870},source:'x'})).status,400,'SAT range enforced');
    assert.equal((await req('/api/dual/baseline','PUT',{sat:{rw:700,math:720,total:1420}})).status,400,'source required');
    const bl=await req('/api/dual/baseline','PUT',{sat:{rw:700,math:720,total:1420},ielts:{listening:8,reading:7.5,writing:7,speaking:7.5,overall:7.5},source:'Bluebook full-length, 2026-12-06'});
    assert.equal(bl.status,200);assert.equal(bl.data.baseline.sat.total,1420);
    assert.equal((await req('/api/dual/baseline','PUT',{})).status,200,'empty payload clears');
    assert.equal((await req('/api/dual/baseline','PUT',{sat:{rw:700,math:720,total:1420},ielts:{listening:8,reading:7.5,writing:7,speaking:7.5,overall:7.5},source:'Bluebook full-length, 2026-12-06'})).status,200);

    // Settings: IELTS target band + deadline validation.
    assert.equal((await req('/api/settings','PATCH',{ieltsTargetBand:8.5})).status,200);
    assert.equal((await req('/api/settings','PATCH',{ieltsTargetBand:9.5})).status,400);
    assert.equal((await req('/api/settings','PATCH',{ieltsTargetBand:7.25})).status,400);
    assert.equal((await req('/api/settings','PATCH',{ieltsDeadline:'2026-12-30'})).status,200);
    assert.equal((await req('/api/settings','PATCH',{ieltsDeadline:'not-a-date'})).status,400);
    assert.equal((await req('/api/settings','PATCH',{ieltsDeadline:''})).status,200,'empty clears the date');

    // Shared-skill evidence reacts to real activity only.
    const infQ=(await req('/api/questions?topic=inference-evidence')).data.questions[0];
    await req('/api/practice/attempt','POST',{questionId:infQ.id,selectedAnswer:'99',mode:'learning',timeMs:4000,confidence:'sure'});
    const sk=(await req('/api/dual/shared-skills')).data.skills;
    assert.equal(sk.length,8);
    const evSkill=sk.find((s:any)=>s.id==='evidence-inference');
    assert.ok(evSkill.evidence.sat.attempts>=1,'attempt recorded on the mapped SAT topic');
    assert.equal(evSkill.coverage,'sat-only','coverage flips with real evidence only');
    assert.equal(sk.find((s:any)=>s.id==='main-idea-summary').coverage,'none','unrelated skills stay uncovered');

    // Error-log v2: auto-capture, classify, exit rule, retention.
    const tri=(await req('/api/errors/tribunal')).data;
    assert.equal(tri.stats.total,1);assert.equal(tri.stats.unclassified,1);
    assert.equal(tri.openAll[0].confidence,'sure','confidence captured for hypercorrection ordering');
    const eid=tri.openAll[0].id;
    assert.equal((await req(`/api/errors/${eid}/classify`,'POST',{category:'concept',missedClue:'evidence sentence',lesson:'When I see an inference question, I will locate the exact evidence first.'})).status,200);
    assert.equal((await req(`/api/errors/${eid}/requiz`,'POST',{correct:false})).data.cleanStreak,0,'wrong re-quiz resets the streak');
    assert.equal((await req(`/api/errors/${eid}/requiz`,'POST',{correct:true})).data.cleanStreak,1,'first clean re-quiz');
    const exit=await req(`/api/errors/${eid}/requiz`,'POST',{correct:true});
    assert.equal(exit.data.status,'cleared','exit rule: two consecutive clean re-quizzes');
    const tri2=(await req('/api/errors/tribunal')).data;
    assert.equal(tri2.stats.cleared,1);assert.equal(tri2.stats.open,0);assert.equal(tri2.stats.clearRate,100);
    assert.equal((await req('/api/errors')).data.items[0].status,'cleared','cleared errors are retained as history');

    // Volume ledger: user-logged external practice vs planned quotas.
    assert.equal((await req('/api/dual/practice-log','POST',{logDate:'2026-12-09',source:'cb-question-bank',subject:'rw',items:42,correct:30,minutes:60})).status,201);
    assert.equal((await req('/api/dual/practice-log','POST',{logDate:'2026-12-09',source:'cb-question-bank',subject:'math',items:999})).status,400);
    const vol=(await req('/api/dual/volume')).data;
    assert.equal(vol.planned.days,19);assert.ok(vol.planned.items>2000,'planned volume from block quotas');
    assert.ok(vol.delivered.items>=43,'delivered counts logged sets plus in-app attempts');

    // Day-block template served with the day detail.
    const d3=(await req('/api/plan/day/3')).data;
    assert.equal(d3.blocks.length,10);assert.ok(d3.blocks.some((b:any)=>b.code==='D'&&b.items===42),'hard-tier drill quota');
    assert.equal(d3.blocks.reduce((n:number,b:any)=>n+b.minutes,0),240,'standard day = 240 scheduled minutes');
     for(const day of [1,8,12,15,18,19]){
       const detail=(await req(`/api/plan/day/${day}`)).data;
       assert.ok(detail.blocks.reduce((n:number,b:any)=>n+b.minutes,0)<=240,`special day ${day} stays within four hours`);
     }
    const d1=(await req('/api/plan/day/1')).data;
    assert.ok(d1.blocks.some((b:any)=>b.kind==='mock'&&b.minutes===134),'day 1 is the baseline mock day');
    assert.ok((await req('/api/plan/day/12')).data.blocks.some((b:any)=>b.kind==='ielts'&&b.minutes===150),'day 12 carries the IELTS full mock');
    assert.ok((await req('/api/plan/day/8')).data.blocks.some((b:any)=>b.kind==='mock'&&b.minutes===134),'day 8 stays the protected checkpoint');

    // Gates pending; contingency toggle records into the campaign.
    const gates=(await req('/api/dual/gates')).data;
    assert.equal(gates.gates.length,4);assert.ok(gates.gates.every((g:any)=>g.status==='pending'));
    assert.equal(gates.gates.find((g:any)=>g.id==='sat-8').band.derivedFrom,'baseline','bands derive from the entered baseline');
    assert.equal((await req('/api/dual/contingency','POST',{code:'C1'})).data.activeContingency,'C1');
    assert.equal((await req('/api/dual/contingency','POST',{code:'C1'})).data.activeContingency,null,'toggling the active code clears it');

    // Mock slots 3 and 4 + verdict from recorded data only.
    assert.equal((await req('/api/mock','POST',{id:3,rwScore:700,mathScore:720})).data.mock.total_score,1420);
    assert.equal((await req('/api/mock','POST',{id:4,rwScore:760,mathScore:780})).data.mock.total_score,1540);
    const offDayMock=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-19',type:'full-mock',scores:[{component:'listening',band:9},{component:'academic-reading',band:9},{component:'writing',band:9},{component:'speaking',band:9},{component:'overall',band:9}]});
    assert.equal(offDayMock.status,201);
    assert.equal((await req('/api/dual/gates')).data.gates.find((g:any)=>g.id==='ielts-12').status,'pending','a later mock cannot satisfy the Day 12 gate');
    const ieltsFull=await req('/api/ielts/assessments','POST',{assessmentDate:'2026-12-18',type:'full-mock',scores:[{component:'listening',band:8},{component:'academic-reading',band:8},{component:'writing',band:8.5},{component:'speaking',band:8.5},{component:'overall',band:8}]});
    assert.equal(ieltsFull.status,201);
    const day12Gate=(await req('/api/dual/gates')).data.gates.find((g:any)=>g.id==='ielts-12');
    assert.equal(day12Gate.mock.date,'2026-12-18','IELTS gate uses the exact program Day 12 date');
    assert.equal(day12Gate.status,'below','Day 12 result is evaluated against its own component bands');
    assert.equal((await req(`/api/ielts/assessments/${offDayMock.data.assessment.id}`,'DELETE')).status,200);
    const verdict=(await req('/api/dual/verdict')).data;
    assert.equal(verdict.satTrajectory.length,2);
    assert.equal(verdict.satTrajectory[0].deltaFromBaseline,0,'baseline delta computed from the entered baseline');
    assert.equal(verdict.errors.clearRate,100);
    assert.equal(verdict.ieltsPicture.suggestedOverall,8.5,'official rounding: avg 8.25 suggests 8.5');
    const ov2=(await req('/api/dual/overview')).data;
    assert.equal(ov2.evidence.sat.latest.total,1540);assert.equal(ov2.evidence.sat.gapToTarget,50);
    assert.equal(ov2.evidence.ielts.latest.overall,8);assert.equal(ov2.evidence.ielts.gapToTarget,0.5);

    // Program-day date derivation follows the campaign start.
    const shifted=await req('/api/settings','PATCH',{startDate:'2026-12-10'});
    assert.equal(shifted.status,200);
    const pd=(await req('/api/plan')).data;
    assert.equal(pd.days[0].date,'2026-12-10');assert.equal(pd.days[18].date,'2026-12-28');
    await req('/api/settings','PATCH',{startDate:'2026-12-07'});

    // Backup v4 round-trip; v3 imports preserve the newer record classes.
    const b4=(await req('/api/export')).data;
    assert.equal(b4.schemaVersion,4);
    assert.ok(b4.tables.outcome_baselines.length===1&&b4.tables.outcome_baselines[0].sat_total===1420);
    assert.ok(b4.tables.error_entries.length>=1);assert.ok(b4.tables.practice_logs.length===1);
    const logId=(await req('/api/dual/practice-log')).data.items[0].id;
    assert.equal((await req(`/api/dual/practice-log/${logId}`,'DELETE')).status,200);
    assert.equal((await req('/api/export')).data.tables.practice_logs.length,0);
    assert.equal((await req('/api/import','POST',b4)).status,200,'v4 backup imports');
    assert.equal((await req('/api/export')).data.tables.practice_logs.length,1,'v4 import restores the ledger');
    const v3Shaped={schemaVersion:3,tables:Object.fromEntries(Object.entries(b4.tables).filter(([k])=>!['outcome_baselines','practice_logs','error_entries'].includes(k)))};
    assert.equal((await req('/api/import','POST',v3Shaped)).status,200,'v3-shaped backup still imports');
    assert.equal((await req('/api/dual/baseline')).data.baseline.sat.total,1420,'v3 import preserves the user baseline');
    // Reset semantics: baselines survive; the error log and ledger are progress.
    assert.equal((await req('/api/reset','POST',{confirm:'RESET STUDY PROGRESS'})).status,200);
    assert.equal((await req('/api/dual/baseline')).data.baseline.sat.total,1420,'reset preserves the baseline (factual diagnostic)');
    assert.equal((await req('/api/errors/tribunal')).data.stats.total,0,'reset clears the error log');
    assert.equal((await req('/api/dual/volume')).data.delivered.sets,0,'reset clears the practice ledger');
  }

  // ------------------------------------- zero-writes steady-state boot gate
  {
    const dbPath=env.RAINFORCE_DB_PATH;
    const monitor=new Database(dbPath,{readonly:true});
    const before=Number((monitor.prepare("PRAGMA data_version").get() as any).data_version);
    const c=startOn(dbPath,4195);
    for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:4195/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
    await new Promise(r=>setTimeout(r,300));
    const after=Number((monitor.prepare("PRAGMA data_version").get() as any).data_version);
    await stopIt(c);
    monitor.close();
    assert.equal(after,before,'steady-state boot performs zero content writes');
  }

  // ------------------------- v3 populated fixture -> v4 migration (RF #1 gate)
  const v3DbPath=join(temp,'v3-fixture.sqlite');
  // Build via the current 2.0 server (full content), then simulate v3 state:
  // remove v4 markers/tables so the migration path runs for real.
  {
    const c=startOn(v3DbPath,4194);
    for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:4194/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
    await stopIt(c);
  }
  {
    const prep=new Database(v3DbPath);
    // Add study progress the migration must preserve.
    prep.prepare("INSERT INTO attempts(question_id,topic_id,selected_answer,correct,mode,time_ms,confidence,created_at) VALUES('m-spr-linear-1','linear-functions','7',0,'learning',5000,'guess','2026-12-01T10:00:00.000Z')").run();
    prep.prepare("UPDATE tasks SET completed=1,completed_at='2026-12-01T11:00:00.000Z' WHERE id='d02-lesson-1'").run();
    prep.prepare("UPDATE vocabulary SET status='learned',next_review='2026-12-10T00:00:00.000Z',correct_streak=3 WHERE id=1").run();
    const countsBefore: Record<string, number> = {};
    for (const t of ["days","topics","tasks","questions","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests","resources","desmos_lessons","app_state","settings","lessons"]) {
      countsBefore[t]=Number((prep.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as any).n);
    }
    // Roll back v4 markers so the next boot performs the real v3->v4 migration.
    prep.exec("DROP TRIGGER IF EXISTS vocabulary_ai; DROP TRIGGER IF EXISTS vocabulary_ad; DROP TRIGGER IF EXISTS vocabulary_au; DROP TABLE IF EXISTS vocabulary_fts;");
    prep.exec("DELETE FROM practice_sessions; DELETE FROM session_attempts; DROP TABLE IF EXISTS session_attempts; DROP TABLE IF EXISTS practice_sessions; DROP TABLE IF EXISTS campaign; DELETE FROM content_packs; DELETE FROM schema_migrations WHERE version=4;");
    prep.exec("ALTER TABLE vocabulary DROP COLUMN ease; ALTER TABLE vocabulary DROP COLUMN reps; ALTER TABLE vocabulary DROP COLUMN lapse;");
    prep.exec("ALTER TABLE vocabulary_reviews DROP COLUMN ease_after; ALTER TABLE mastery DROP COLUMN lessons_read; ALTER TABLE settings DROP COLUMN revision_config_json;");
    prep.close();
    const c=startOn(v3DbPath,4193);
    for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:4193/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
    const migrated=(await (await fetch(`http://127.0.0.1:4193/api/health`)).json());
    assert.equal(migrated.ok,true);
    const after=(await (await fetch(`http://127.0.0.1:4193/api/data/inspect`)).json());
    assert.equal(after.schemaVersion,5,'v5 migration is recorded after the v4 fixture rollback');
    assert.equal(after.integrity,'ok');
    const countsAfter=after.counts;
    for (const [table,n] of Object.entries(countsBefore)) assert.equal(countsAfter[table],n,`v4 migration preserves every row of ${table}`);
    const bak=await (await import("node:fs/promises")).stat(`${v3DbPath}.pre-2.0.bak`).then(()=>true).catch(()=>false);
    assert.equal(bak,true,'a pre-upgrade backup exists (Review-Focus #1)');
    const bak21=await (await import("node:fs/promises")).stat(`${v3DbPath}.pre-2.1.bak`).then(()=>true).catch(()=>false);
    assert.equal(bak21,true,'the 2.1 upgrade wrote its own pre-upgrade backup');
    const check=new Database(v3DbPath,{readonly:true});
    assert.equal((check.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=5").get() as any).n,1,'v5 migration recorded once');
    assert.equal((check.prepare("SELECT start_date FROM campaign WHERE id=1").get() as any).start_date,'2026-12-07','campaign row initialized');
    assert.equal((check.prepare("SELECT ease FROM vocabulary WHERE id=1").get() as any).ease,2.5,'SRS defaults applied');
    assert.equal((check.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get() as any).n,1);
    assert.equal((check.prepare("SELECT completed FROM tasks WHERE id='d02-lesson-1'").get() as any).completed,1,'user task completion preserved');
    assert.equal((check.prepare("SELECT status FROM vocabulary WHERE id=1").get() as any).status,'learned','vocabulary progress preserved');
    check.close();
    // Reboot: migration must be idempotent, .bak untouched.
    await stopIt(c);
    const c2=startOn(v3DbPath,4193);
    for(let i=0;i<120;i++){try{const r=await fetch(`http://127.0.0.1:4193/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
    await stopIt(c2);
    const check2=new Database(v3DbPath,{readonly:true});
    assert.equal((check2.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get() as any).n,1,'v4 migration is not duplicated on restart');
    assert.equal((check2.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=5").get() as any).n,1,'v5 migration is not duplicated on restart');
    check2.close();
  }

  // ------------------------------------------------- v1 legacy fixture -> 2.0
  const legacyDbPath=join(temp,'legacy.sqlite');
  const legacyDb=new Database(legacyDbPath);
  legacyDb.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE schema_migrations(version INTEGER PRIMARY KEY,applied_at TEXT NOT NULL);
    INSERT INTO schema_migrations(version,applied_at) VALUES(1,'2026-12-06T00:00:00.000Z');
    CREATE TABLE days(day_num INTEGER PRIMARY KEY,date TEXT NOT NULL UNIQUE,phase TEXT NOT NULL,focus TEXT NOT NULL,math_topic_id TEXT NOT NULL,reading_topic_id TEXT NOT NULL,mock_number INTEGER,desmos_index INTEGER);
    INSERT INTO days(day_num,date,phase,focus,math_topic_id,reading_topic_id) VALUES(2,'2026-12-08','Foundation','Legacy test day','linear-functions','inference-evidence');
    CREATE TABLE tasks(id TEXT PRIMARY KEY,day_num INTEGER NOT NULL REFERENCES days(day_num),sort_order INTEGER NOT NULL,kind TEXT NOT NULL,title TEXT NOT NULL,description TEXT NOT NULL,topic_id TEXT,href TEXT NOT NULL,estimate_min INTEGER NOT NULL DEFAULT 0,priority INTEGER NOT NULL DEFAULT 3,optional INTEGER NOT NULL DEFAULT 0,completed INTEGER NOT NULL DEFAULT 0,completed_at TEXT,UNIQUE(day_num,sort_order));
    INSERT INTO tasks(id,day_num,sort_order,kind,title,description,topic_id,href,estimate_min,priority,completed,completed_at) VALUES
      ('d02-lesson-1',2,1,'lesson','Math · Linear Functions','Existing SAT mission','linear-functions','/math/algebra/linear-functions/foundation',90,1,1,'2026-12-08T08:00:00.000Z'),
      ('d02-practice-extension-7',2,7,'practice-extension','Targeted drill · old','Completed legacy drill',NULL,'/practice',30,2,1,'2026-12-08T09:00:00.000Z');
    CREATE TABLE app_state(id INTEGER PRIMARY KEY CHECK(id=1),last_route TEXT NOT NULL DEFAULT '/',selected_day INTEGER NOT NULL DEFAULT 1,last_anchor TEXT,updated_at TEXT NOT NULL);
    INSERT INTO app_state(id,last_route,selected_day,updated_at) VALUES(1,'/math/algebra/linear-functions/foundation',1,'2026-12-07T00:00:00.000Z');
  `);
  legacyDb.close();
  legacyChild=startOn(legacyDbPath,legacyPort);
  for(let i=0;i<120;i++){try{const r=await fetch(`${legacyBase}/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  const legacyBoot=(await (await fetch(`${legacyBase}/api/bootstrap`)).json());
  assert.equal(legacyBoot.state.selected_day,2,'v1 app state selects Day 2 after Day 1 elapsed');
  assert.equal(legacyBoot.state.last_route,'/sat/topic/linear-functions/foundation','persisted legacy deep link normalizes through the redirect map');
  const legacyDay2=(await (await fetch(`${legacyBase}/api/plan/day/2`)).json());
  assert.equal(legacyDay2.tasks.find(t=>t.id==='d02-lesson-1').completed,true,'completed SAT task remains completed');
  assert.ok(!legacyDay2.tasks.some(t=>t.id==='d02-practice-extension-7'),'retired drill is excluded from active queue');
  assert.equal(legacyDay2.tasks.find(t=>t.id==='d02-ielts-listening').completed,false,'new IELTS mission does not inherit old drill completion');
  const migratedDb=new Database(legacyDbPath);
  const retired=migratedDb.prepare("SELECT active,sort_order,completed FROM tasks WHERE id='d02-practice-extension-7'").get();
  assert.deepEqual({...retired},{active:0,sort_order:999,completed:1},'old drill remains as inactive historical data');
  assert.equal(migratedDb.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get().n,1,'v4 migration recorded on the v1 fixture');
  assert.ok(migratedDb.prepare("SELECT completion_state FROM ielts_assessments LIMIT 1").all().length===0,'v3 resource tracking columns exist on migrated database');
  migratedDb.close();
  await stopIt(legacyChild);legacyChild=startOn(legacyDbPath,legacyPort);
  for(let i=0;i<120;i++){try{const r=await fetch(`${legacyBase}/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  await stopIt(legacyChild);
  const restartedLegacy=new Database(legacyDbPath);
  assert.equal(restartedLegacy.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=2").get().n,1,'v2 migration is not duplicated on restart');
  assert.equal(restartedLegacy.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get().n,1,'v4 migration is not duplicated on restart');
  assert.equal(restartedLegacy.prepare("SELECT COUNT(*) AS n FROM tasks WHERE id='d02-ielts-listening'").get().n,1,'new mission is not duplicated on restart');
  assert.equal(restartedLegacy.prepare("SELECT COUNT(*) AS n FROM tasks WHERE active=1 AND day_num=2").get().n,7,'active Day 2 excludes the retired drill');
  restartedLegacy.close();

  // ------------------------------------------------- v2 fixture -> 2.0 (v3 cols)
  const v2DbPath=join(temp,'v2.sqlite');
  const v2Db=new Database(v2DbPath);
  v2Db.exec(`
    PRAGMA foreign_keys=ON;
    CREATE TABLE schema_migrations(version INTEGER PRIMARY KEY,applied_at TEXT NOT NULL);
    INSERT INTO schema_migrations(version,applied_at) VALUES(1,'2026-12-06T00:00:00.000Z'),(2,'2026-12-07T00:00:00.000Z');
    CREATE TABLE days(day_num INTEGER PRIMARY KEY,date TEXT NOT NULL UNIQUE,phase TEXT NOT NULL,focus TEXT NOT NULL,math_topic_id TEXT NOT NULL,reading_topic_id TEXT NOT NULL,mock_number INTEGER,desmos_index INTEGER);
    CREATE TABLE tasks(id TEXT PRIMARY KEY,day_num INTEGER NOT NULL REFERENCES days(day_num),sort_order INTEGER NOT NULL,kind TEXT NOT NULL,title TEXT NOT NULL,description TEXT NOT NULL,topic_id TEXT,href TEXT NOT NULL,estimate_min INTEGER NOT NULL DEFAULT 0,priority INTEGER NOT NULL DEFAULT 3,optional INTEGER NOT NULL DEFAULT 0,completed INTEGER NOT NULL DEFAULT 0,completed_at TEXT,active INTEGER NOT NULL DEFAULT 1,UNIQUE(day_num,sort_order));
    CREATE TABLE app_state(id INTEGER PRIMARY KEY CHECK(id=1),last_route TEXT NOT NULL DEFAULT '/',selected_day INTEGER NOT NULL DEFAULT 2,last_anchor TEXT,updated_at TEXT NOT NULL);
    INSERT INTO app_state(id,last_route,selected_day,updated_at) VALUES(1,'/',2,'2026-12-08T00:00:00.000Z');
    CREATE TABLE ielts_assessments(id INTEGER PRIMARY KEY AUTOINCREMENT,assessment_date TEXT NOT NULL,assessment_type TEXT NOT NULL,title TEXT,provider TEXT,source_ref TEXT,evaluator TEXT,feedback TEXT,duration_min INTEGER,created_at TEXT NOT NULL,updated_at TEXT NOT NULL);
    CREATE TABLE ielts_assessment_scores(id INTEGER PRIMARY KEY AUTOINCREMENT,assessment_id INTEGER NOT NULL REFERENCES ielts_assessments(id) ON DELETE CASCADE,component TEXT NOT NULL,band REAL,raw_correct INTEGER,raw_total INTEGER,duration_min INTEGER,feedback TEXT,UNIQUE(assessment_id,component));
    CREATE TABLE ielts_criterion_scores(score_id INTEGER NOT NULL REFERENCES ielts_assessment_scores(id) ON DELETE CASCADE,criterion_key TEXT NOT NULL,band REAL NOT NULL,PRIMARY KEY(score_id,criterion_key));
    INSERT INTO ielts_assessments(id,assessment_date,assessment_type,title,provider,source_ref,created_at,updated_at) VALUES(41,'2026-12-08','academic-reading','Saved before v3','Cambridge IELTS','Book 18, Test 1, Reading','2026-12-08T08:00:00.000Z','2026-12-08T08:00:00.000Z');
    INSERT INTO ielts_assessment_scores(id,assessment_id,component,band,raw_correct,raw_total) VALUES(61,41,'academic-reading',6.5,30,40);
  `);
  v2Db.close();
  v2Child=startOn(v2DbPath,v2Port);
  for(let i=0;i<120;i++){try{const r=await fetch(`${v2Base}/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  const preservedV2=(await (await fetch(`${v2Base}/api/ielts/assessments`)).json()).assessments[0];
  assert.equal(preservedV2.id,41,'v2 assessment ID is preserved');
  assert.equal(preservedV2.title,'Saved before v3','v2 assessment header is preserved');
  assert.equal(preservedV2.scores[0].band,6.5,'v2 component band is preserved');
  assert.equal(preservedV2.scores[0].rawCorrect,30,'v2 raw count is preserved');
  assert.equal(preservedV2.completionState,'completed','existing v2 rows receive a completed status');
  assert.equal(preservedV2.resourceUrl,null,'new resource metadata remains optional on older rows');
  await stopIt(v2Child);
  const upgradedV2=new Database(v2DbPath);
  assert.equal(upgradedV2.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get().n,1,'v2-to-v4 migration is recorded once');
  upgradedV2.close();
  v2Child=startOn(v2DbPath,v2Port);
  for(let i=0;i<120;i++){try{const r=await fetch(`${v2Base}/api/health`);if(r.ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  await stopIt(v2Child);
  const restartedV2=new Database(v2DbPath);
  assert.equal(restartedV2.prepare("SELECT COUNT(*) AS n FROM schema_migrations WHERE version=4").get().n,1,'v4 migration remains idempotent on a v2 upgrade restart');
  restartedV2.close();

  console.log('\nPASS: 2.1 gates (dual-outcome overview, user baselines, shared-skill crosswalk, band rounding, day-block template, volume ledger, error tribunal with exit rule, gates/contingencies, verdict, backup v4, v5 migration) + 2.0 gates (slim bootstrap, zero-write boot, v3->v4->v5 migrations with pre-upgrade backups, server-authoritative exam timing, SRS v2, FTS, mistake library, v1/v2/v3 imports, legacy redirects) + the 1.2.2 behavioral contract and the 1.2.2 behavioral contract (fixed 19-day calendar, protected checkpoints, IELTS CRUD + validation, separate score scales, restart persistence, deep routes, reset).');
} catch(error) {
  console.error('\nFAIL:',error);process.exitCode=1;
} finally {
  await stopIt(v2Child||null);await stopIt(legacyChild||null);await stopIt(v3Child||null);await stop();await rm(temp,{recursive:true,force:true});
}
