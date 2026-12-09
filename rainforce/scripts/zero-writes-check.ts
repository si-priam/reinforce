// Zero-content-writes gate: a monitor connection stays open while the server
// boots; PRAGMA data_version increments whenever another connection commits
// changes. A steady-state boot must leave it unchanged.
import { spawn } from "node:child_process";

const db = process.env.DB_PATH || "/tmp/rf-zerowrites.sqlite";
const { Database } = await import("bun:sqlite");
const monitor = new Database(db, { create: true, readonly: false });
monitor.exec("PRAGMA journal_mode=WAL;");
const before = Number((monitor.prepare("PRAGMA data_version").get() as any).data_version);

// Boot the server as a separate process.
const child = spawn(process.execPath, ["run", "server/index.ts"], {
  cwd: process.cwd(),
  env: { ...process.env, RAINFORCE_DB_PATH: db, PORT: "4196" },
  stdio: ["ignore", "ignore", "pipe"],
});
let ok = false;
for (let i = 0; i < 300; i++) {
  try { const r = await fetch("http://127.0.0.1:4196/api/health"); if (r.ok) { ok = true; break; } } catch {}
  await new Promise((r) => setTimeout(r, 50));
}
await new Promise((r) => setTimeout(r, 300));
const after = Number((monitor.prepare("PRAGMA data_version").get() as any).data_version);
child.kill("SIGTERM");
await new Promise((r) => setTimeout(r, 200));
monitor.close();
console.log(JSON.stringify({ booted: ok, dataVersionBefore: before, dataVersionAfter: after, contentWrites: after - before }));
if (!ok) { console.error("server did not boot"); process.exit(1); }
if (after > before) { console.error("FAIL: steady-state boot performed content writes"); process.exit(1); }
console.log("PASS: second boot performs zero content writes");
process.exit(0);
