# The previous release stored its database here; retain this path for one-time migration.
#!/usr/bin/env bash
set -Eeuo pipefail

DATA_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}"
LEGACY_DB_PATH="$DATA_ROOT/sat-command-center/sat.sqlite"
NEW_DB_PATH="${RAINFORCE_DB_PATH:-$DATA_ROOT/rainforce/rainforce.sqlite}"
BUN_BIN="$(command -v bun || true)"

[[ -n "$BUN_BIN" ]] || { echo "Bun is required to migrate the Rainforce database." >&2; exit 1; }
[[ "$NEW_DB_PATH" != "$LEGACY_DB_PATH" ]] || { echo "Rainforce and legacy database paths resolve to the same file; refusing to copy." >&2; exit 1; }
mkdir -p "$(dirname "$NEW_DB_PATH")"

if [[ -e "$NEW_DB_PATH" ]]; then
  echo "Rainforce database already exists. Existing and legacy databases will not be overwritten."
  exit 0
fi
if [[ ! -f "$LEGACY_DB_PATH" ]]; then
  echo "No previous-installation database found. Rainforce will create a new database."
  exit 0
fi

if command -v systemctl >/dev/null 2>&1; then
  systemctl --user stop sat-command-center.service >/dev/null 2>&1 || true
fi

echo "Checkpointing the old SQLite database..."
LEGACY_DB_PATH="$LEGACY_DB_PATH" "$BUN_BIN" -e '
  import { Database } from "bun:sqlite";
  const db = new Database(process.env.LEGACY_DB_PATH);
  const checkpoint = db.prepare("PRAGMA wal_checkpoint(TRUNCATE)").get();
  db.close();
  if (Number(checkpoint?.busy ?? 0) !== 0) throw new Error("SQLite WAL checkpoint is busy");
'
echo "Copying study data to the Rainforce database path..."
cp -p -- "$LEGACY_DB_PATH" "$NEW_DB_PATH"
if ! RAINFORCE_DB_PATH="$NEW_DB_PATH" "$BUN_BIN" -e '
  import { Database } from "bun:sqlite";
  const db = new Database(process.env.RAINFORCE_DB_PATH, { readonly: true });
  const result = db.query("PRAGMA integrity_check").get();
  db.close();
  if (Object.values(result ?? {})[0] !== "ok") throw new Error("SQLite integrity_check failed");
'; then
  rm -f -- "$NEW_DB_PATH"
  echo "Database verification failed. The original database remains untouched at $LEGACY_DB_PATH." >&2
  exit 1
fi
echo "Database migration verified. Original retained at: $LEGACY_DB_PATH"
