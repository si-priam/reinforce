#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

command -v bun >/dev/null 2>&1 || { echo "Bun is required to build and test Rainforce." >&2; exit 1; }
bun run build
CHECK_DIR="$(mktemp -d)"
trap 'rm -rf "$CHECK_DIR"' EXIT
bun build public/assets/app.js --target browser --outdir "$CHECK_DIR" >/dev/null

# Exercise the previous-installation -> Rainforce database migration using an isolated WAL database.
MIGRATION_HOME="$CHECK_DIR/migration-home"
MIGRATION_DATA="$MIGRATION_HOME/data"
LEGACY_DB="$MIGRATION_DATA/sat-command-center/sat.sqlite"
NEW_DB="$MIGRATION_DATA/rainforce/rainforce.sqlite"
mkdir -p "$(dirname "$LEGACY_DB")"
LEGACY_DB="$LEGACY_DB" bun -e '
  import { Database } from "bun:sqlite";
  const db = new Database(process.env.LEGACY_DB);
  db.exec("PRAGMA journal_mode=WAL; CREATE TABLE migration_fixture(id INTEGER PRIMARY KEY, value TEXT NOT NULL);");
  db.prepare("INSERT INTO migration_fixture(value) VALUES(?)").run("preserved");
  db.close();
'
HOME="$MIGRATION_HOME" XDG_DATA_HOME="$MIGRATION_DATA" RAINFORCE_DB_PATH="$NEW_DB" bash scripts/migrate-data.sh
LEGACY_DB="$LEGACY_DB" NEW_DB="$NEW_DB" bun -e '
  import { Database } from "bun:sqlite";
  const db = new Database(process.env.NEW_DB, { readonly: true });
  const row = db.prepare("SELECT value FROM migration_fixture WHERE id=1").get();
  const integrity = db.prepare("PRAGMA integrity_check").get();
  db.close();
  if (row?.value !== "preserved") throw new Error("Legacy data was not preserved");
  if (Object.values(integrity ?? {})[0] !== "ok") throw new Error("Migrated database failed integrity_check");
  if (!await Bun.file(process.env.LEGACY_DB).exists()) throw new Error("Original legacy database was not retained");
'
bun run scripts/test.ts
