// Database connection: path resolution and PRAGMAs. Behavior identical to
// the 1.2.2 boot block (RAINFORCE_DB_PATH -> SAT_DB_PATH -> XDG default),
// WAL journal, foreign keys enforced.
import { join } from "node:path";

const home = () => process.env.HOME || process.cwd();
const dataRoot = () => process.env.XDG_DATA_HOME || join(home(), ".local", "share");

export function resolveDbPath(): { dbPath: string; dataDir: string } {
  const dataDir = join(dataRoot(), "rainforce");
  const dbPath = process.env.RAINFORCE_DB_PATH || process.env.SAT_DB_PATH || join(dataDir, "rainforce.sqlite");
  return { dbPath, dataDir };
}

export async function openDatabase(): Promise<{ db: any; dbPath: string; dataDir: string }> {
  const { mkdir } = await import("node:fs/promises");
  const { dbPath, dataDir } = resolveDbPath();
  await mkdir(dataDir, { recursive: true });
  const { Database } = await import("bun:sqlite");
  const db = new Database(dbPath, { create: true });
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  return { db, dbPath, dataDir };
}
