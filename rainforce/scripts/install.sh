#!/usr/bin/env bash
set -Eeuo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}"
DATA_DIR="$DATA_ROOT/rainforce"
DB_PATH="${RAINFORCE_DB_PATH:-$DATA_DIR/rainforce.sqlite}"
SERVICE="rainforce.service"

if ! command -v bun >/dev/null 2>&1; then
  printf "Bun is required. Install it with:\n  curl -fsSL https://bun.sh/install | bash\n" >&2
  exit 1
fi
command -v systemctl >/dev/null 2>&1 || { echo "systemctl is required for the user service." >&2; exit 1; }
systemctl --user show-environment >/dev/null 2>&1 || { echo "Run this from a logged-in systemd user session." >&2; exit 1; }

mkdir -p "$DATA_DIR" "$HOME/.config/systemd/user"
# Stop the service name used by the previous application installation.
systemctl --user disable --now sat-command-center.service >/dev/null 2>&1 || true
export RAINFORCE_DB_PATH="$DB_PATH"
"$ROOT/scripts/migrate-data.sh"
cd "$ROOT"
bun run build

cat > "$HOME/.config/systemd/user/$SERVICE" <<UNIT
[Unit]
Description=Rainforce local SAT and IELTS learning system
After=default.target

[Service]
Type=simple
WorkingDirectory=$ROOT
ExecStart=$(command -v bun) run server/index.ts
Restart=on-failure
RestartSec=3
UMask=0077
Environment=HOST=127.0.0.1
Environment=PORT=4173
Environment=NODE_ENV=production
Environment=XDG_DATA_HOME=$DATA_ROOT
Environment=RAINFORCE_DB_PATH=$DB_PATH
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=default.target
UNIT

systemctl --user daemon-reload
systemctl --user enable --now "$SERVICE"
sleep 1
if systemctl --user is-active --quiet "$SERVICE"; then
  printf '\nRainforce is running.\n'
  printf 'Open: %s\n' "http://127.0.0.1:4173"
  printf 'Database: %s\n' "$DB_PATH"
  printf 'Service: systemctl --user status %s\n' "$SERVICE"
else
  systemctl --user status "$SERVICE" --no-pager || true
  exit 1
fi
