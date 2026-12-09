// Backup engine: export format v4 (superset), import accepting v1/v2/v3/v4,
// reset gated exactly as in 1.2.2. Replace semantics are documented and the
// client shows a preview summary before confirming.
//
// v4 additions over v3: outcome_baselines (user-entered diagnostic record),
// practice_logs (external-practice volume ledger), error_entries (error-log
// v2), the 2.1 settings columns, and the vocabulary `kind` column. Older
// (v1/v2/v3) imports PRESERVE the newer record classes rather than erase
// them — the same data-safety precedent as v1 imports preserving IELTS
// records in 2.0.
import { now } from "../http/respond.ts";

const V4_TABLES = [
  "settings","app_state","tasks","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests",
  "ielts_assessments","ielts_assessment_scores","ielts_criterion_scores",
  // v3 additions (superset):
  "content_packs","campaign","practice_sessions","session_attempts",
  // v4 additions (2.1):
  "outcome_baselines","practice_logs","error_entries",
];

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (db:any, sql:string,...args:any[]) => db.prepare(sql).run(...args);

export const exportBackup = (db: any) => {
  const payload:any={schemaVersion:4,exportedAt:now(),application:"Rainforce SAT + IELTS Study System",tables:{}};
  for (const table of V4_TABLES) payload.tables[table]=all(db,`SELECT * FROM ${table}`);
  payload.schema={version:5};
  return new Response(JSON.stringify(payload,null,2),{headers:{"content-type":"application/json; charset=utf-8","content-disposition":"attachment; filename=rainforce-study-backup.json"}});
};

// Import accepts v1 (legacy SAT), v2 (SAT+IELTS), v3 (superset), v4 (2.1).
// v1/v2/v3 leave the new columns/tables at current values (baseline, ledger,
// error log preserved); v4 restores them wholesale.
export const importBackup = (db: any, body: any) => {
  const version=Number(body.schemaVersion);
  if(![1,2,3,4].includes(version)||!body.tables||typeof body.tables!=="object"||Array.isArray(body.tables)) return { error: "This is not a supported Rainforce backup.", status: 400 as const } as const;
  const isV2=version===2;
  const isV3=version===3;
  const isV4=version===4;
  const allowed:any={
    settings:["id","deadline","daily_target_hours","target_total","target_rw","target_math","acceptable_total","stretch_total","theme","text_size","density","updated_at","revision_config_json","ielts_target_band","ielts_deadline"],
    app_state:["id","last_route","selected_day","last_anchor","updated_at"],
    tasks:["id","completed","completed_at"],
    attempts:["question_id","topic_id","selected_answer","correct","mode","time_ms","confidence","created_at"],
    mastery:["topic_id","status","lesson_completed_at","attempt_count","correct_count","hard_attempts","last_practice_at","mastered_at","evidence_json","lessons_read"],
    vocabulary:["id","status","next_review","last_review","correct_streak","ease","reps","lapse","kind"],
    vocabulary_reviews:["vocabulary_id","rating","reviewed_at","due_at","ease_after"],
    revision_queue:["topic_id","next_due","interval_days","last_review","difficulty"],
    mock_tests:["id","rw_score","math_score","total_score","domain_results_json","notes","submitted_at"],
    ielts_assessments:["id","assessment_date","assessment_type","title","provider","source_ref","evaluator","feedback","duration_min","created_at","updated_at","resource_url","book_edition","test_number","section_part","completion_state"],
    ielts_assessment_scores:["id","assessment_id","component","band","raw_correct","raw_total","duration_min","feedback"],
    ielts_criterion_scores:["score_id","criterion_key","band"],
    // v3 superset:
    content_packs:["pack_id","version","kind","installed_at"],
    campaign:["id","start_date","created_at","updated_at"],
    practice_sessions:["id","mode","filters_json","question_ids_json","current_index","exam_state_json","started_at","finished_at","updated_at"],
    session_attempts:["session_id","attempt_id","question_id","answered_at"],
    // v4 (2.1):
    outcome_baselines:["id","sat_rw","sat_math","sat_total","ielts_listening","ielts_reading","ielts_writing","ielts_speaking","ielts_overall","source","recorded_at","updated_at"],
    practice_logs:["id","log_date","source","subject","topic_id","difficulty_mix","items","correct","minutes","notes","created_at"],
    error_entries:["id","kind","attempt_id","vocabulary_id","mock_id","question_id","topic_id","category","missed_clue","correct_reasoning","lesson","confidence","status","clean_streak","ladder_step","next_due","cleared_at","created_at","updated_at"],
  };
  for(const [table] of Object.entries(allowed)) {
    const rows=body.tables[table];
    if(rows!==undefined&&(!Array.isArray(rows)||rows.some((row:any)=>!row||typeof row!=="object"||Array.isArray(row)))) return { error: `Backup table ${table} is invalid.`, status: 400 as const } as const;
  }
  const ieltsTables=["ielts_assessments","ielts_assessment_scores","ielts_criterion_scores"];
  if((isV2||isV3||isV4)&&ieltsTables.some(table=>!Array.isArray(body.tables[table]))) return { error: "Version 2 backups must include all IELTS assessment tables.", status: 400 as const } as const;
  const required:any={
    ielts_assessments:["id","assessment_date","assessment_type","created_at","updated_at"],
    ielts_assessment_scores:["id","assessment_id","component"],
    ielts_criterion_scores:["score_id","criterion_key","band"]
  };
  if(isV2||isV3||isV4) for(const table of ieltsTables) for(const row of body.tables[table]) {
    if(required[table].some((key:string)=>row[key]===undefined||row[key]===undefined)) return { error: `Backup table ${table} contains an incomplete row.`, status: 400 as const } as const;
  }
  const transaction=()=>{
    for(const table of ["attempts","vocabulary_reviews","revision_queue","session_attempts"]) run(db,`DELETE FROM ${table}`);
    if(isV2||isV3||isV4) {
      run(db,"DELETE FROM ielts_criterion_scores");
      run(db,"DELETE FROM ielts_assessment_scores");
      run(db,"DELETE FROM ielts_assessments");
    }
    if(isV3||isV4) run(db,"DELETE FROM practice_sessions");
    if(isV4) {
      run(db,"DELETE FROM practice_logs");
      run(db,"DELETE FROM error_entries");
      run(db,"DELETE FROM outcome_baselines");
    }
    run(db,"UPDATE tasks SET completed=0,completed_at=NULL");
    for(const table of ["attempts","vocabulary_reviews"]) {
      for(const row of body.tables[table]||[]) {
        const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
        if(!cols.length) continue;
        run(db,`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
      }
    }
    for(const row of body.tables.tasks||[]) if(typeof row.id==="string") run(db,"UPDATE tasks SET completed=?,completed_at=? WHERE id=?",row.completed?1:0,row.completed_at||null,row.id);
    for(const table of ["mastery","vocabulary","revision_queue","mock_tests"]) {
      for(const row of body.tables[table]||[]) {
        const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
        if(!cols.length) continue;
        if(table==="revision_queue") {
          run(db,"INSERT INTO revision_queue(topic_id,next_due,interval_days,last_review,difficulty) VALUES(?,?,?,?,?) ON CONFLICT(topic_id) DO UPDATE SET next_due=excluded.next_due,interval_days=excluded.interval_days,last_review=excluded.last_review,difficulty=excluded.difficulty",
            row.topic_id,row.next_due,row.interval_days??2,row.last_review??null,row.difficulty??"normal");
          continue;
        }
        const updates=cols.filter((c:string)=>c!=="id"&&c!=="topic_id"&&c!=="vocabulary_id");
        const key=cols.includes("topic_id")?"topic_id":cols.includes("id")?"id":"vocabulary_id";
        if(updates.length) run(db,`UPDATE ${table} SET ${updates.map((c:string)=>`${c}=?`).join(",")} WHERE ${key}=?`,...updates.map((c:string)=>row[c]),row[key]);
      }
    }
    if(isV2||isV3||isV4) for(const table of ieltsTables) {
      for(const row of body.tables[table]) {
        const cols=allowed[table].filter((c:string)=>row[c]!==undefined);
        run(db,`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
      }
    }
    if(isV3||isV4) {
      for(const row of body.tables.practice_sessions||[]) {
        run(db,"INSERT INTO practice_sessions(id,mode,filters_json,question_ids_json,current_index,exam_state_json,started_at,finished_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)",
          row.id,row.mode,row.filters_json||"{}",row.question_ids_json,row.current_index||0,row.exam_state_json||null,row.started_at,row.finished_at||null,row.updated_at||now());
      }
      for(const row of body.tables.session_attempts||[]) {
        run(db,"INSERT INTO session_attempts(session_id,attempt_id,question_id,answered_at) VALUES(?,?,?,?)",row.session_id,row.attempt_id,row.question_id,row.answered_at||now());
      }
      if(body.tables.campaign?.[0]?.start_date) run(db,"UPDATE campaign SET start_date=?,updated_at=? WHERE id=1",body.tables.campaign[0].start_date,now());
    }
    if(isV4) {
      for(const row of body.tables.outcome_baselines||[]) if(row.id===1) {
        run(db,"INSERT INTO outcome_baselines(id,sat_rw,sat_math,sat_total,ielts_listening,ielts_reading,ielts_writing,ielts_speaking,ielts_overall,source,recorded_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET sat_rw=excluded.sat_rw,sat_math=excluded.sat_math,sat_total=excluded.sat_total,ielts_listening=excluded.ielts_listening,ielts_reading=excluded.ielts_reading,ielts_writing=excluded.ielts_writing,ielts_speaking=excluded.ielts_speaking,ielts_overall=excluded.ielts_overall,source=excluded.source,recorded_at=excluded.recorded_at,updated_at=excluded.updated_at",
          1,row.sat_rw??null,row.sat_math??null,row.sat_total??null,row.ielts_listening??null,row.ielts_reading??null,row.ielts_writing??null,row.ielts_speaking??null,row.ielts_overall??null,row.source??null,row.recorded_at??null,row.updated_at||now());
      }
      for(const row of body.tables.practice_logs||[]) {
        run(db,"INSERT INTO practice_logs(id,log_date,source,subject,topic_id,difficulty_mix,items,correct,minutes,notes,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
          row.id,row.log_date,row.source,row.subject,row.topic_id??null,row.difficulty_mix??null,row.items,row.correct??null,row.minutes??null,row.notes??null,row.created_at||now());
      }
      for(const row of body.tables.error_entries||[]) {
        const cols=allowed.error_entries.filter((c:string)=>row[c]!==undefined&&c!=="id");
        run(db,`INSERT INTO error_entries (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
      }
    }
    for(const row of body.tables.settings||[]) if(row.id===1) {
      if (isV4) {
        const current=get(db,"SELECT ielts_target_band, ielts_deadline FROM settings WHERE id=1") as any;
        run(db,"UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,acceptable_total=?,stretch_total=?,theme=?,text_size=?,density=?,ielts_target_band=?,ielts_deadline=?,updated_at=? WHERE id=1",
          row.deadline,row.daily_target_hours,row.target_total,row.target_rw,row.target_math,row.acceptable_total,row.stretch_total,row.theme,row.text_size,row.density,
          row.ielts_target_band!==undefined?row.ielts_target_band:current.ielts_target_band,
          row.ielts_deadline!==undefined?row.ielts_deadline:current.ielts_deadline,
          now());
      } else {
        run(db,"UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,acceptable_total=?,stretch_total=?,theme=?,text_size=?,density=?,updated_at=? WHERE id=1",row.deadline,row.daily_target_hours,row.target_total,row.target_rw,row.target_math,row.acceptable_total,row.stretch_total,row.theme,row.text_size,row.density,now());
      }
    }
    for(const row of body.tables.app_state||[]) if(row.id===1) run(db,"UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",row.last_route,row.selected_day,row.last_anchor,now());
  };
  db.transaction(transaction)();
  const message=isV4?"Rainforce 2.1 backup restored.":isV3?"Rainforce 2.0 backup restored.":isV2?"SAT and IELTS backup restored.":"Legacy SAT backup restored; existing IELTS assessment records were left untouched.";
  return { ok: true, message, ieltsRestored: Boolean(isV2||isV3||isV4) } as const;
};

export const resetProgress = (db: any) => {
  // Error-log v2 and the practice ledger are progress: cleared with the
  // typed reset. outcome_baselines is a factual diagnostic record the
  // learner typed in — it survives the reset (documented in ACCEPTANCE.md).
  db.exec(`DELETE FROM attempts; DELETE FROM session_attempts; DELETE FROM practice_sessions; DELETE FROM vocabulary_reviews; DELETE FROM revision_queue; DELETE FROM ielts_assessments; DELETE FROM practice_logs; DELETE FROM error_entries; UPDATE tasks SET completed=0,completed_at=NULL; UPDATE mastery SET status='not-started',lesson_completed_at=NULL,attempt_count=0,correct_count=0,hard_attempts=0,last_practice_at=NULL,mastered_at=NULL,evidence_json='{}',lessons_read=NULL; UPDATE vocabulary SET status='new',next_review=NULL,last_review=NULL,correct_streak=0; UPDATE mock_tests SET rw_score=NULL,math_score=NULL,total_score=NULL,domain_results_json='{}',notes=NULL,submitted_at=NULL; UPDATE campaign SET active_contingency=NULL,updated_at='${now()}';`);
};

// Data inspection: counts, integrity, schema version, pack versions, DB size.
export const inspect = async (db: any, dbPath: string, fts: boolean) => {
  const tables = ["days","topics","tasks","lessons","questions","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests","resources","desmos_lessons","app_state","settings","ielts_assessments","ielts_assessment_scores","ielts_criterion_scores","content_packs","campaign","practice_sessions","session_attempts","outcome_baselines","practice_logs","error_entries"];
  const counts: Record<string, number> = {};
  for (const t of tables) counts[t] = Number((get(db,`SELECT COUNT(*) AS n FROM ${t}`) as any).n || 0);
  const integrity = get(db,"PRAGMA integrity_check") as any;
  const schemaVersion = Number((get(db,"SELECT MAX(version) AS v FROM schema_migrations") as any).v || 1);
  const packs = Object.fromEntries((all(db,"SELECT pack_id, version FROM content_packs") as any[]).map((p) => [p.pack_id, p.version]));
  const { stat } = await import("node:fs/promises");
  const size = await stat(dbPath).then((s) => s.size).catch(() => null);
  return { counts, integrity: Object.values(integrity ?? {})[0], schemaVersion, packs, dbSizeBytes: size, ftsAvailable: fts, ftsMode: fts ? "fts5" : "like-fallback" };
};
