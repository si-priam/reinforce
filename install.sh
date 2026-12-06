#!/usr/bin/env bash
set -Eeuo pipefail
RAW="https://raw.githubusercontent.com/si-priam/sat-max/main"
APP_HOME="${SAT_APP_HOME:-$HOME/.local/opt/sat-max}"
APP_DIR="$APP_HOME/sat-command-center"
SERVICE="sat-command-center.service"
APP_URL="http://127.0.0.1:4173"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/sat-command-center"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/sat-max"
BUN_MARKER="$STATE_DIR/bun-installed-by-sat-max"
fail(){ printf '\nERROR: %s\n' "$*" >&2; exit 1; }
step(){ printf '\n==> %s\n' "$*"; }
[[ "$(uname -s)" == Linux ]] || fail "SAT Max supports Linux desktop systems such as Omarchy."
for cmd in curl tar xz sha256sum systemctl; do command -v "$cmd" >/dev/null 2>&1 || fail "Missing '$cmd'. Install it with your package manager and rerun."; done
systemctl --user show-environment >/dev/null 2>&1 || fail "No systemd user session. Run this from your logged-in Omarchy desktop session."
if ! command -v bun >/dev/null 2>&1; then
  if [[ ! -x "$HOME/.bun/bin/bun" ]]; then
    step "Installing Bun in your user account."
    curl -fsSL https://bun.sh/install | bash
    [[ -x "$HOME/.bun/bin/bun" ]] || fail "Bun installation did not complete."
    mkdir -p "$STATE_DIR"
    touch "$BUN_MARKER"
  fi
  export PATH="$HOME/.bun/bin:$PATH"
fi
BUN_BIN="$(command -v bun || true)"
[[ -x "$BUN_BIN" ]] || fail "Bun is not available. Open a new terminal and rerun this installer."
mkdir -p "$APP_HOME" "$DATA_DIR"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/sat-max.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
step "Downloading the SAT Max application."
curl -fsSL "$RAW/SAT-Max-Command-Center.tar.xz" -o "$TMP/app.tar.xz"
curl -fsSL "$RAW/SAT-Max-Command-Center.tar.xz.sha256" -o "$TMP/app.sha256"
EXPECTED="$(awk 'NR==1 {print $1}' "$TMP/app.sha256")"
[[ "$EXPECTED" =~ ^[a-fA-F0-9]{64}$ ]] || fail "The published checksum file is invalid."
ACTUAL="$(sha256sum "$TMP/app.tar.xz" | awk '{print $1}')"
[[ "$ACTUAL" == "$EXPECTED" ]] || fail "Checksum mismatch. The download may be incomplete or corrupted."
step "Installing application source (study database is kept separately)."
systemctl --user stop "$SERVICE" >/dev/null 2>&1 || true
tar -xJf "$TMP/app.tar.xz" -C "$APP_HOME"
[[ -f "$APP_DIR/server/index.ts" ]] || fail "The application source is missing from the archive."
step "Building the application."
cd "$APP_DIR"
"$BUN_BIN" run build
step "Installing and starting the user service."
"$APP_DIR/scripts/install.sh"
for _ in $(seq 1 30); do
  if curl --silent --show-error --fail "$APP_URL/api/health" >/dev/null 2>&1; then
    step "SAT Max is installed and healthy."
    printf 'App:      %s\n' "$APP_URL"
    printf 'Database: %s/sat.sqlite\n' "$DATA_DIR"
    printf 'Service:  systemctl --user status %s\n' "$SERVICE"
    printf 'Logs:     journalctl --user -u %s -n 100 --no-pager\n' "$SERVICE"
    if command -v xdg-open >/dev/null 2>&1; then xdg-open "$APP_URL" >/dev/null 2>&1 & disown || true; fi
    exit 0
  fi
  sleep 1
done
systemctl --user status "$SERVICE" --no-pager || true
fail "Service did not become healthy. Inspect logs with: journalctl --user -u $SERVICE -n 100 --no-pager"
