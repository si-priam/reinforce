// Backup engine: export format v3 (superset), import accepting v1/v2/v3,
// reset gated exactly as in 1.2.2. Replace semantics are documented and the
// client shows a preview summary before confirming.
import { now } from "../http/respond.ts";

const V3_TABLES = [
  "settings","app_state","tasks","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests",
  "ielts_assessments","ielts_assessment_scores","ielts_criterion_scores",
  // v3 additions (superset):
  "content_packs","campaign","practice_sessions","session_attempts",
  // v4/v5 additive superset:
  "skill_state","error_events","tribunal_items","gate_runs","block_runs","daily_logs","external_practice_logs",
];

const all = (db:any, sql:string,...args:any[]) => db.prepare(sql).all(...args);
const get = (db:any, sql:string,...args:any[]) => db.prepare(sql).get(...args);
const run = (db:any, sql:string,...args:any[]) => db.prepare(sql).run(...args);

export const exportBackup = (db: any) => {
  const payload:any={schemaVersion:4,exportedAt:now(),application:"Rainforce SAT + IELTS Study System",tables:{}};
  for (const table of V3_TABLES) payload.tables[table]=all(db,`SELECT * FROM ${table}`);
  payload.schema={version:5};
  return new Response(JSON.stringify(payload,null,2),{headers:{"content-type":"application/json; charset=utf-8","content-disposition":"attachment; filename=rainforce-study-backup.json"}});
};

// Import accepts v1 (legacy SAT), v2 (SAT+IELTS), v3/v4 (superset). v1/v2 leave
// newer columns/tables at defaults; v3/v4 restore sessions + SRS/additive v5 state.
export const importBackup = (db: any, body: any) => {
  const version=Number(body.schemaVersion);
  if(![1,2,3,4].includes(version)||!body.tables||typeof body.tables!=="object"||Array.isArray(body.tables)) return { error: "This is not a supported Rainforce backup.", status: 400 as const } as const;
  const isV2=version===2;
  const isV3=version===3;
  const allowed:any={
    settings:["id","deadline","daily_target_hours","target_total","target_rw","target_math","acceptable_total","stretch_total","theme","text_size","density","updated_at","revision_config_json"],
    app_state:["id","last_route","selected_day","last_anchor","updated_at"],
    tasks:["id","completed","completed_at"],
    attempts:["question_id","topic_id","selected_answer","correct","mode","time_ms","confidence","created_at"],
    mastery:["topic_id","status","lesson_completed_at","attempt_count","correct_count","hard_attempts","last_practice_at","mastered_at","evidence_json","lessons_read"],
    vocabulary:["id","status","next_review","last_review","correct_streak","ease","reps","lapse"],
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
  };
  for(const [table] of Object.entries(allowed)) {
    const rows=body.tables[table];
    if(rows!==undefined&&(!Array.isArray(rows)||rows.some((row:any)=>!row||typeof row!=="object"||Array.isArray(row)))) return { error: `Backup table ${table} is invalid.`, status: 400 as const } as const;
  }
  const isV4=version===4;
  const ieltsTables=["ielts_assessments","ielts_assessment_scores","ielts_criterion_scores"];
  if((isV2||isV3||isV4)&&ieltsTables.some(table=>!Array.isArray(body.tables[table]))) return { error: "Version 2+ backups must include all IELTS assessment tables.", status: 400 as const } as const;
  const required:any={
    ielts_assessments:["id","assessment_date","assessment_type","created_at","updated_at"],
    ielts_assessment_scores:["id","assessment_id","component"],
    ielts_criterion_scores:["score_id","criterion_key","band"]
  };
  if(isV2||isV3||isV4) for(const table of ieltsTables) for(const row of body.tables[table]) {
    if(required[table].some((key:string)=>row[key]===undefined||row[key]===undefined)) return { error: `Backup table ${table} contains an incomplete row.`, status: 400 as const } as const;
  }
  const transaction=()=>{
    for(const table of ["attempts","vocabulary_reviews","revision_queue","session_attempts","error_events","tribunal_items","gate_runs","block_runs","daily_logs","external_practice_logs","skill_state"]) run(db,`DELETE FROM ${table}`);
    if(isV2||isV3||isV4) {
      run(db,"DELETE FROM ielts_criterion_scores");
      run(db,"DELETE FROM ielts_assessment_scores");
      run(db,"DELETE FROM ielts_assessments");
    }
    if(isV3||isV4) run(db,"DELETE FROM practice_sessions");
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
      for(const table of ["skill_state","error_events","tribunal_items","gate_runs","block_runs","daily_logs","external_practice_logs"]) {
        for(const row of body.tables[table]||[]) {
          const cols=Object.keys(row||{}).filter((c)=>typeof c==="string");
          if(!cols.length) continue;
          run(db,`INSERT OR REPLACE INTO ${table} (${cols.join(",")}) VALUES (${cols.map(()=>"?").join(",")})`,...cols.map((c:string)=>row[c]));
        }
      }
    }
    for(const row of body.tables.settings||[]) if(row.id===1) run(db,"UPDATE settings SET deadline=?,daily_target_hours=?,target_total=?,target_rw=?,target_math=?,acceptable_total=?,stretch_total=?,theme=?,text_size=?,density=?,updated_at=? WHERE id=1",row.deadline,row.daily_target_hours,row.target_total,row.target_rw,row.target_math,row.acceptable_total,row.stretch_total,row.theme,row.text_size,row.density,now());
    for(const row of body.tables.app_state||[]) if(row.id===1) run(db,"UPDATE app_state SET last_route=?,selected_day=?,last_anchor=?,updated_at=? WHERE id=1",row.last_route,row.selected_day,row.last_anchor,now());
  };
  db.transaction(transaction)();
  return { ok: true, message: (isV3||isV4)?"Rainforce backup restored.":isV2?"SAT and IELTS backup restored.":"Legacy SAT backup restored; existing IELTS assessment records were left untouched.", ieltsRestored: Boolean(isV2||isV3||isV4) } as const;
};

export const resetProgress = (db: any) => {
  db.exec("DELETE FROM attempts; DELETE FROM session_attempts; DELETE FROM practice_sessions; DELETE FROM vocabulary_reviews; DELETE FROM revision_queue; DELETE FROM ielts_assessments; DELETE FROM error_events; DELETE FROM tribunal_items; DELETE FROM gate_runs; DELETE FROM block_runs; DELETE FROM daily_logs; DELETE FROM external_practice_logs; DELETE FROM skill_state; UPDATE tasks SET completed=0,completed_at=NULL; UPDATE mastery SET status='not-started',lesson_completed_at=NULL,attempt_count=0,correct_count=0,hard_attempts=0,last_practice_at=NULL,mastered_at=NULL,evidence_json='{}',lessons_read=NULL; UPDATE vocabulary SET status='new',next_review=NULL,last_review=NULL,correct_streak=0; UPDATE mock_tests SET rw_score=NULL,math_score=NULL,total_score=NULL,domain_results_json='{}',notes=NULL,submitted_at=NULL;");
};

// Data inspection: counts, integrity, schema version, pack versions, DB size.
export const inspect = async (db: any, dbPath: string, fts: boolean) => {
  const tables = ["days","topics","tasks","lessons","questions","attempts","mastery","vocabulary","vocabulary_reviews","revision_queue","mock_tests","resources","desmos_lessons","app_state","settings","ielts_assessments","ielts_assessment_scores","ielts_criterion_scores","content_packs","campaign","practice_sessions","session_attempts","skill_state","error_events","tribunal_items","gate_runs","block_runs","daily_logs","external_practice_logs"];
  const counts: Record<string, number> = {};
  for (const t of tables) counts[t] = Number((get(db,`SELECT COUNT(*) AS n FROM ${t}`) as any).n || 0);
  const integrity = get(db,"PRAGMA integrity_check") as any;
  const schemaVersion = Number((get(db,"SELECT MAX(version) AS v FROM schema_migrations") as any).v || 1);
  const packs = Object.fromEntries((all(db,"SELECT pack_id, version FROM content_packs") as any[]).map((p) => [p.pack_id, p.version]));
  const { stat } = await import("node:fs/promises");
  const size = await stat(dbPath).then((s) => s.size).catch(() => null);
  return { counts, integrity: Object.values(integrity ?? {})[0], schemaVersion, packs, dbSizeBytes: size, ftsAvailable: fts, ftsMode: fts ? "fts5" : "like-fallback" };
};
