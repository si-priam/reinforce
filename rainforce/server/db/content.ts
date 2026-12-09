// Content-pack loader. The boot-time content gate: a pack's seeding statements
// run only when the version registered in content_packs differs from the pack
// version shipping in the code. Steady-state boots therefore perform zero
// content writes (the 5.2 s boot fix). Pack upgrades are single transactions,
// idempotent, and safe across crashes.
import { REGISTRY } from "../../content/packs.ts";
import { now, slug } from "./schema.ts";

export function loadContent(db: any): { seeded: string[] } {
  const seeded: string[] = [];
  // 2.1: seeded day dates derive from the campaign start (default
  // 2026-12-07), so a fresh install with a user-set start is consistent from
  // the first seed. The v5 migration re-derives dates for existing databases.
  const startRow = db.prepare("SELECT start_date FROM campaign WHERE id=1").get() as any;
  const startDate = String(startRow?.start_date || "2026-12-07");
  const dayDate = (day: number) => new Date(new Date(`${startDate}T00:00:00Z`).getTime() + (day - 1) * 86400000).toISOString().slice(0, 10);
  for (const pack of REGISTRY) {
    const row = db.prepare("SELECT version FROM content_packs WHERE pack_id=?").get(pack.id) as any;
    if (row && Number(row.version) === pack.version) continue; // steady state — skip
    db.transaction(() => {
      pack.seed({ db, now, dayDate, slug });
      db.prepare(`INSERT INTO content_packs(pack_id, version, kind, installed_at) VALUES(?,?,?,?)
        ON CONFLICT(pack_id) DO UPDATE SET version=excluded.version, kind=excluded.kind, installed_at=excluded.installed_at`)
        .run(pack.id, pack.version, pack.kind, now());
    })();
    seeded.push(pack.id);
  }
  return { seeded };
}
