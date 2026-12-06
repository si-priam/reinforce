#!/usr/bin/env bash
set -Eeuo pipefail

# One-command installer for Omarchy / Arch Linux user sessions.
# This script can be run directly from GitHub with: curl ... | bash
REPO_URL="https://github.com/si-priam/SI-Priam.git"
REPO_DIR="${SAT_REPO_DIR:-$HOME/.local/opt/sat-command-center}"
APP_DIR="$REPO_DIR/sat-command-center"
SERVICE_NAME="sat-command-center.service"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/sat-command-center"
APP_URL="http://127.0.0.1:4173"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
info() { printf '\n==> %s\n' "$*"; }

[[ "$(uname -s)" == Linux ]] || fail "This installer targets Linux desktop systems (Omarchy/Arch)."
for cmd in curl git systemctl; do
  command -v "$cmd" >/dev/null 2>&1 || fail "Required command '$cmd' is missing. Install it with your distribution package manager and rerun this command."
done
systemctl --user show-environment >/dev/null 2>&1 || fail "A systemd user session is unavailable. Run this from your logged-in Omarchy desktop session."

if ! command -v bun >/dev/null 2>&1; then
  info "Bun is missing. Installing Bun into your user account."
  curl -fsSL https://bun.sh/install | bash
  export PATH="$HOME/.bun/bin:$PATH"
fi
BUN_BIN="$(command -v bun || true)"
[[ -x "$BUN_BIN" ]] || fail "Bun installation did not produce an executable. Open a new terminal and rerun the installer."

mkdir -p "$(dirname "$REPO_DIR")" "$DATA_DIR" "$HOME/.config/systemd/user"
if [[ -d "$REPO_DIR/.git" ]]; then
  info "Updating the existing SAT Command Center checkout."
  git -C "$REPO_DIR" pull --ff-only
elif [[ -e "$REPO_DIR" ]]; then
  fail "$REPO_DIR already exists but is not a Git checkout. Move it aside or set SAT_REPO_DIR to another path. Nothing was overwritten."
else
  info "Downloading SAT Command Center from GitHub."
  git clone --depth 1 "$REPO_URL" "$REPO_DIR"
fi
[[ -f "$APP_DIR/server/index.ts" ]] || fail "The repository download completed, but the application folder is missing: $APP_DIR"

info "Building the application."
cd "$APP_DIR"
"$BUN_BIN" run build

info "Installing and starting the user service."
cat > "$HOME/.config/systemd/user/$SERVICE_NAME" <<UNIT
[Unit]
Description=Private local Digital SAT Command Center
After=default.target

[Service]
Type=simple
WorkingDirectory=$APP_DIR
ExecStart=$BUN_BIN run server/index.ts
Restart=on-failure
RestartSec=3
UMask=0077
Environment=HOST=127.0.0.1
Environment=PORT=4173
Environment=NODE_ENV=production
Environment=XDG_DATA_HOME=${XDG_DATA_HOME:-$HOME/.local/share}
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=$DATA_DIR

[Install]
WantedBy=default.target
UNIT

systemctl --user daemon-reload
systemctl --user enable --now "$SERVICE_NAME"

for _ in $(seq 1 30); do
  if curl --silent --show-error --fail "$APP_URL/api/health" >/dev/null 2>&1; then
    info "Installation complete."
    printf 'App:      %s\n' "$APP_URL"
    printf 'Database: %s/sat.sqlite\n' "$DATA_DIR"
    printf 'Service:  systemctl --user status %s\n' "$SERVICE_NAME"
    printf 'Update:   %s/scripts/satctl update\n' "$APP_DIR"
    if command -v xdg-open >/dev/null 2>&1; then
      xdg-open "$APP_URL" >/dev/null 2>&1 & disown || true
    fi
    exit 0
  fi
  sleep 1
done

systemctl --user status "$SERVICE_NAME" --no-pager || true
fail "The service did not become healthy. Check logs with: journalctl --user -u $SERVICE_NAME -n 100 --no-pager"
