// SAT mock records + curated resources.
import { now } from "../http/respond.ts";

export const recordMock = (db: any, body: any) => {
  const id = Number(body.id); if (![1,2,3,4].includes(id)) return { error: "Mock slot must be 1 (Day 8), 2 (Day 15), 3 (Day 1 baseline), or 4 (Day 18 dress).", status: 400 as const } as const;
  const rw=Number(body.rwScore), math=Number(body.mathScore);
  if (!Number.isInteger(rw)||!Number.isInteger(math)||rw<200||rw>800||math<200||math>800) return { error: "Enter official section scores from 200 to 800.", status: 400 as const } as const;
  const domains=body.domainResults&&typeof body.domainResults==="object"?JSON.stringify(body.domainResults):"{}";
  const notes=String(body.notes||"").slice(0,2000);
  db.prepare("UPDATE mock_tests SET rw_score=?,math_score=?,total_score=?,domain_results_json=?,notes=?,submitted_at=? WHERE id=?").run(rw,math,rw+math,domains,notes,now(),id);
  return { ok: true, mock: db.prepare("SELECT * FROM mock_tests WHERE id=?").get(id) } as const;
};

export const listResources = (db: any) => db.prepare("SELECT * FROM resources ORDER BY kind,name").all();
export const desmosLessons = (db: any) => db.prepare("SELECT * FROM desmos_lessons ORDER BY sort_order").all();
export const desmosLesson = (db: any, id: string) => db.prepare("SELECT * FROM desmos_lessons WHERE id=?").get(id) as any;
