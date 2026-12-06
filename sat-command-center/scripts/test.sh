#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
mkdir -p public/assets
cp src/client.ts public/assets/app.js
cp src/styles.css public/assets/styles.css
node --check public/assets/app.js
node --experimental-strip-types --no-warnings --input-type=module <<'NODE'
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const temp=await mkdtemp(join(tmpdir(),'satcc-test-'));
const port=4197;
const env={...process.env,HOME:temp,XDG_DATA_HOME:join(temp,'.local','share'),SAT_DB_PATH:join(temp,'sat.sqlite'),PORT:String(port)};
let child;
const base=`http://127.0.0.1:${port}`;
const start=()=>{
  child=spawn(process.execPath,['--experimental-strip-types','--no-warnings','server/index.ts'],{cwd:process.cwd(),env,stdio:['ignore','pipe','pipe']});
  child.stdout.on('data',d=>process.stdout.write(d));
  child.stderr.on('data',d=>process.stderr.write(d));
};
const stop=()=>new Promise(resolve=>{if(!child||child.exitCode!==null)return resolve();child.once('exit',resolve);child.kill('SIGTERM');});
const wait=async()=>{for(let i=0;i<40;i++){try{const r=await fetch(`${base}/api/health`);if(r.ok)return await r.json();}catch{}await new Promise(r=>setTimeout(r,250));}throw new Error('Server did not start.');};
const req=async(path,method='GET',body)=>{const r=await fetch(`${base}${path}`,{method,headers:{'content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});const data=(r.headers.get('content-type')||'').includes('json')?await r.json():await r.text();return {status:r.status,data};};
try {
  start();
  const health=await wait();
  assert.equal(health.ok,true);assert.equal(health.topicCount,26);assert.equal(health.vocabularyCount,380);
  const boot=(await req('/api/bootstrap')).data;
  assert.equal(boot.days.length,19);assert.equal(boot.topics.length,26);assert.ok(boot.days[0].tasks.some(t=>t.kind==='orientation'));
  const topicIds=new Set(boot.topics.map(t=>t.id));for(const t of boot.topics){assert.ok(t.content.foundation?.length&&t.content.advanced?.length,`${t.id} has both lesson levels`);assert.ok(t.prerequisites.every(id=>topicIds.has(id)),`${t.id} prerequisites are valid`);}
  for(const d of boot.days){assert.equal(d.tasks.some(t=>t.kind==='lesson'&&t.href.startsWith('/math/')),true);assert.equal(d.tasks.some(t=>t.kind==='lesson'&&t.href.startsWith('/reading/')),true);const v=(await req(`/api/vocabulary?day=${d.day_num}`)).data;assert.equal(v.words.length,20);assert.ok(v.words.every(w=>w.example&&w.example.length>35&&!w.example.startsWith('In this context')),'vocabulary has contextual example sentences');}
  assert.equal(boot.days[7].mock_number,1);assert.equal(boot.days[14].mock_number,2);
  for(const d of boot.days.slice(0,18)){assert.ok(d.tasks.reduce((n,t)=>n+t.estimate_min,0)>=450,`Day ${d.day_num} should target approximately 8 focused hours`);}
  assert.ok(boot.days[18].tasks.reduce((n,t)=>n+t.estimate_min,0)<300,'Day 19 should taper rather than cram');
  const day1Task=boot.days[0].tasks[0];
  assert.equal((await req(`/api/tasks/${day1Task.id}`,'POST',{completed:true})).status,200);
  const mathQ=(await req('/api/questions?subject=Math&limit=120')).data.questions;
  const rwQ=(await req('/api/questions?subject=Reading%20%26%20Writing&limit=120')).data.questions;
  assert.equal(mathQ.length,40);assert.equal(rwQ.length,27);
  assert.equal(mathQ.filter(q=>q.question_type==='mcq'&&q.choices.length===4&&q.answer_index>=0&&q.answer_index<4).length,34);
  assert.equal(mathQ.filter(q=>q.question_type==='spr').length,6);
  assert.equal(rwQ.filter(q=>q.question_type==='mcq'&&q.choices.length===4&&q.answer_index>=0&&q.answer_index<4).length,27);
  const q=mathQ.find(x=>x.question_type==='mcq');
  const attempt=await req('/api/practice/attempt','POST',{questionId:q.id,selectedAnswer:String(q.answer_index),mode:'learning',timeMs:12000});
  assert.equal(attempt.status,200);assert.equal(attempt.data.correct,true);
  const spr=mathQ.find(x=>x.id==='m-spr-linear-1');
  const sprAttempt=await req('/api/practice/attempt','POST',{questionId:spr.id,selectedAnswer:'14/2',mode:'learning',timeMs:8000});
  assert.equal(sprAttempt.status,200);assert.equal(sprAttempt.data.correct,true);assert.equal(sprAttempt.data.answerType,'spr');
  const wrongSpr=await req('/api/practice/attempt','POST',{questionId:spr.id,selectedAnswer:'6',mode:'learning',timeMs:8000});
  assert.equal(wrongSpr.status,200);assert.equal(wrongSpr.data.correct,false);
  const revision=await req(`/api/revision/${spr.topic_id}`,'POST',{rating:'known'});
  assert.equal(revision.status,200);assert.ok(revision.data.intervalDays>=2);
  const analytics=(await req('/api/bootstrap')).data.stats;assert.ok(analytics.attemptGroups.length>=1);
  const vocab=boot.vocabulary.words[0];
  assert.equal((await req('/api/vocabulary/review','POST',{id:vocab.id,rating:'known'})).status,200);
  const setting=await req('/api/settings','PATCH',{dailyTargetHours:7.5});
  assert.equal(setting.status,200);assert.equal(setting.data.settings.daily_target_hours,7.5);
  const mock=await req('/api/mock','POST',{id:1,rwScore:790,mathScore:800,notes:'Test fixture only'});
  assert.equal(mock.status,200);assert.equal(mock.data.mock.total_score,1590);
  const backup=(await req('/api/export')).data;
  assert.equal(backup.schemaVersion,1);assert.ok(backup.tables.attempts.length===3);assert.ok(backup.tables.revision_queue.length>=1);
  await stop();start();await wait();
  const afterRestart=(await req('/api/bootstrap')).data;
  assert.equal(afterRestart.days[0].tasks[0].completed,true,'task completion survives server restart');
  assert.equal(afterRestart.settings.daily_target_hours,7.5,'settings survive server restart');
  assert.equal(afterRestart.stats.attempts.total,3,'practice attempts survive server restart');
  assert.equal(afterRestart.stats.mocks[0].total_score,1590,'mock result survives server restart');
  await req(`/api/tasks/${day1Task.id}`,'POST',{completed:false});
  assert.equal((await req('/api/import','POST',backup)).status,200);
  const restored=(await req('/api/bootstrap')).data;
  assert.equal(restored.days[0].tasks[0].completed,true,'backup import restores task state');
  assert.equal(restored.stats.attempts.total,3,'backup import restores attempts');const restoredBackup=(await req('/api/export')).data;assert.equal(restoredBackup.tables.revision_queue.length,backup.tables.revision_queue.length,'backup import restores revision queue');
  const deep=await fetch(`${base}/math/algebra/linear-equations/foundation`);
  assert.equal(deep.status,200);assert.match(await deep.text(),/SAT Command Center/);
  const reset=await req('/api/reset','POST',{confirm:'RESET STUDY PROGRESS'});assert.equal(reset.status,200);
  const clean=(await req('/api/bootstrap')).data;
  assert.equal(clean.stats.attempts.total,0);assert.equal(clean.days[0].tasks[0].completed,false);assert.equal(clean.stats.mocks[0].total_score,null);
  console.log('\nPASS: build syntax, 19-day plan, orientation, 26 topics and prerequisites, 380 vocabulary items, all question types, numeric/fraction answers, revision scheduling, analytics aggregates, SQLite writes, restart persistence, backup restore, deep routes, and reset.');
} catch(error) {
  console.error('\nFAIL:',error);process.exitCode=1;
} finally {
  await stop();await rm(temp,{recursive:true,force:true});
}
NODE
