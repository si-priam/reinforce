#!/usr/bin/env bash
set -Eeuo pipefail

APP_HOME="${SAT_APP_HOME:-$HOME/.local/opt/sat-max}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/sat-command-center"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/sat-max"
BUN_MARKER="$STATE_DIR/bun-installed-by-sat-max"
SERVICE="sat-command-center.service"
SERVICE_FILE="$HOME/.config/systemd/user/$SERVICE"

fail(){ printf '\nERROR: %s\n' "$*" >&2; exit 1; }

REMOVE_BUN=0
ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    --yes|-y) ASSUME_YES=1 ;;
    --remove-bun) REMOVE_BUN=1 ;;
    *) fail "Unknown option: $arg (supported: --yes, --remove-bun)" ;;
  esac
done

[[ "$(uname -s)" == Linux ]] || fail "SAT Max uninstall supports Linux desktop systems."
if [[ "$ASSUME_YES" -ne 1 ]]; then
  [[ -r /dev/tty ]] || fail "No interactive terminal. Rerun with --yes to confirm full removal."
  printf '%s\n' "This removes SAT Max, its user service, and ALL local SAT Max study data."
  if [[ -f "$BUN_MARKER" ]]; then
    printf '%s\n' "It will also remove Bun because SAT Max installed it."
  elif [[ -x "$HOME/.bun/bin/bun" ]]; then
    printf '%s\n' "Your Bun installation is not marked as SAT Max-managed and will be kept."
    printf '%s\n' "Use --remove-bun only if you also want to delete ~/.bun."
  fi
  read -r -p "Continue? [y/N] " answer </dev/tty
  [[ "$answer" =~ ^[Yy]([Ee][Ss])?$ ]] || { printf 'Cancelled. Nothing was removed.\n'; exit 0; }
fi

printf '\n==> Stopping and removing SAT Max service.\n'
if command -v systemctl >/dev/null 2>&1; then
  systemctl --user disable --now "$SERVICE" >/dev/null 2>&1 || true
fi
rm -f -- "$SERVICE_FILE"
if command -v systemctl >/dev/null 2>&1; then
  systemctl --user daemon-reload >/dev/null 2>&1 || true
  systemctl --user reset-failed "$SERVICE" >/dev/null 2>&1 || true
fi

printf '==> Removing SAT Max application files.\n'
case "$APP_HOME" in
  "$HOME"/.local/opt/sat-max|"$HOME"/.local/opt/sat-max/*) rm -rf -- "$APP_HOME" ;;
  *) fail "Refusing to remove unexpected application path: $APP_HOME" ;;
esac

printf '==> Removing SAT Max study data and local database.\n'
case "$DATA_DIR" in
  "$HOME"/.local/share/sat-command-center|"$HOME"/.local/share/sat-command-center/*) rm -rf -- "$DATA_DIR" ;;
  *) fail "Refusing to remove unexpected data path: $DATA_DIR" ;;
esac

if [[ -f "$BUN_MARKER" || "$REMOVE_BUN" -eq 1 ]]; then
  printf '==> Removing the user Bun installation at ~/.bun.\n'
  rm -rf -- "$HOME/.bun"
fi
rm -f -- "$BUN_MARKER"
rmdir "$STATE_DIR" 2>/dev/null || true

printf '\nSAT Max has been uninstalled.\n'
printf 'Removed: app, systemd user service, and local study database.\n'
if [[ -d "$HOME/.bun" ]]; then
  printf 'Kept: ~/.bun (shared or pre-existing Bun installation).\n'
else
  printf 'Removed: ~/.bun.\n'
fi
