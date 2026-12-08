# Previous-install service and database identifiers are retained only for upgrade compatibility.
#!/usr/bin/env bash
set -Eeuo pipefail

RELEASE_ASSETS="https://github.com/si-priam/reinforce/releases/latest/download"
APP_DIR="$HOME/.local/opt/rainforce"
SERVICE="rainforce.service"
LEGACY_SERVICE="sat-command-center.service"
APP_URL="http://127.0.0.1:4173"
DATA_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}"
DATA_DIR="$DATA_ROOT/rainforce"
DB_PATH="${RAINFORCE_DB_PATH:-$DATA_DIR/rainforce.sqlite}"
DB_DIR="$(dirname "$DB_PATH")"
LEGACY_DB_PATH="$DATA_ROOT/sat-command-center/sat.sqlite"

fail(){ printf '\nERROR: %s\n' "$*" >&2; exit 1; }
step(){ printf '\n==> %s\n' "$*"; }

[[ "$(uname -s)" == Linux ]] || fail "Rainforce supports Linux desktop systems such as Omarchy."
for cmd in curl tar xz sha256sum systemctl; do
  command -v "$cmd" >/dev/null 2>&1 || fail "Missing '$cmd'. Install it with your package manager and rerun."
done
systemctl --user show-environment >/dev/null 2>&1 || fail "No systemd user session. Run this from your logged-in desktop session."

if ! command -v bun >/dev/null 2>&1; then
  if [[ ! -x "$HOME/.bun/bin/bun" ]]; then
    step "Installing Bun in your user account. Rainforce will not uninstall or modify it later."
    curl -fsSL https://bun.sh/install | bash
    [[ -x "$HOME/.bun/bin/bun" ]] || fail "Bun installation did not complete."
  fi
  export PATH="$HOME/.bun/bin:$PATH"
fi
BUN_BIN="$(command -v bun || true)"
[[ -x "$BUN_BIN" ]] || fail "Bun is not available. Open a new terminal and rerun this installer."

mkdir -p "$APP_DIR" "$DB_DIR" "$HOME/.config/systemd/user"

TMP="$(mktemp -d "${TMPDIR:-/tmp}/rainforce.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
step "Downloading Rainforce."
curl -fL "$RELEASE_ASSETS/Rainforce.tar.xz" -o "$TMP/app.tar.xz"
curl -fL "$RELEASE_ASSETS/Rainforce.tar.xz.sha256" -o "$TMP/app.sha256"
EXPECTED="$(awk 'NR==1 {print $1}' "$TMP/app.sha256")"
[[ "$EXPECTED" =~ ^[a-fA-F0-9]{64}$ ]] || fail "The published checksum file is invalid."
ACTUAL="$(sha256sum "$TMP/app.tar.xz" | awk '{print $1}')"
[[ "$ACTUAL" == "$EXPECTED" ]] || fail "Checksum mismatch. The download may be incomplete or corrupted."

step "Stopping legacy service and migrating existing study data."
systemctl --user disable --now "$LEGACY_SERVICE" >/dev/null 2>&1 || true
systemctl --user stop "$SERVICE" >/dev/null 2>&1 || true

step "Installing application files. Your database is stored separately."
tar -xJf "$TMP/app.tar.xz" -C "$APP_DIR"
[[ -f "$APP_DIR/server/index.ts" ]] || fail "The Rainforce application source is missing from the archive."
bash "$APP_DIR/scripts/migrate-data.sh" || fail "The Rainforce database migration failed."

step "Building Rainforce."
cd "$APP_DIR"
"$BUN_BIN" run build

step "Installing and starting the Rainforce user service."
cat > "$HOME/.config/systemd/user/$SERVICE" <<UNIT
[Unit]
Description=Rainforce local SAT and IELTS learning system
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
Environment=XDG_DATA_HOME=$DATA_ROOT
Environment=RAINFORCE_DB_PATH=$DB_PATH
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=read-only
ReadWritePaths=$DB_DIR

[Install]
WantedBy=default.target
UNIT

systemctl --user daemon-reload
systemctl --user enable --now "$SERVICE"

for _ in $(seq 1 30); do
  if curl --silent --show-error --fail "$APP_URL/api/health" >/dev/null 2>&1; then
    rm -f -- "$HOME/.config/systemd/user/$LEGACY_SERVICE"
    systemctl --user daemon-reload >/dev/null 2>&1 || true
    step "Rainforce is installed and healthy."
    printf 'App:      %s\n' "$APP_URL"
    printf 'Files:    %s\n' "$APP_DIR"
    printf 'Database: %s\n' "$DB_PATH"
    printf 'Service:  systemctl --user status %s\n' "$SERVICE"
    printf 'Logs:     journalctl --user -u %s -n 100 --no-pager\n' "$SERVICE"
    if [[ -f "$LEGACY_DB_PATH" ]]; then
      printf 'Legacy data backup retained at: %s\n' "$LEGACY_DB_PATH"
    fi
    if command -v xdg-open >/dev/null 2>&1; then xdg-open "$APP_URL" >/dev/null 2>&1 & disown || true; fi
    exit 0
  fi
  sleep 1
done
systemctl --user status "$SERVICE" --no-pager || true
fail "Rainforce did not become healthy. Inspect logs with: journalctl --user -u $SERVICE -n 100 --no-pager"
