#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! command -v bun >/dev/null 2>&1; then
  echo "Bun is required for the Omarchy systemd install."
  echo "Install Bun from its official installer, then rerun this script:"
  echo "  curl -fsSL https://bun.sh/install | bash"
  echo "Open a new terminal or source ~/.bashrc (or ~/.zshrc) before continuing."
  exit 1
fi

BUN_BIN="$(command -v bun)"
mkdir -p "$HOME/.config/systemd/user"
mkdir -p "$HOME/.local/share/sat-command-center"
cd "$ROOT"
bun run build

cat > "$HOME/.config/systemd/user/sat-command-center.service" <<UNIT
[Unit]
Description=Private local Digital SAT Command Center
After=default.target

[Service]
Type=simple
WorkingDirectory=$ROOT
ExecStart=$BUN_BIN run server/index.ts
Restart=on-failure
RestartSec=3
Environment=HOST=127.0.0.1
Environment=PORT=4173
Environment=NODE_ENV=production
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=%h/.local/share/sat-command-center

[Install]
WantedBy=default.target
UNIT

systemctl --user daemon-reload
systemctl --user enable --now sat-command-center.service
sleep 1
if systemctl --user is-active --quiet sat-command-center.service; then
  echo
  echo "SAT Command Center is running."
  echo "Open: http://127.0.0.1:4173"
  echo "Database: $HOME/.local/share/sat-command-center/sat.sqlite"
  echo "Service: systemctl --user status sat-command-center"
else
  systemctl --user status sat-command-center.service --no-pager || true
  exit 1
fi
