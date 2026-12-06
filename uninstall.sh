#!/usr/bin/env bash
set -Eeuo pipefail

APP_HOME="${SAT_APP_HOME:-$HOME/.local/opt/sat-max}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/sat-command-center"
SERVICE="sat-command-center.service"
SERVICE_FILE="$HOME/.config/systemd/user/$SERVICE"

fail(){ printf '\nERROR: %s\n' "$*" >&2; exit 1; }

ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    --yes|-y) ASSUME_YES=1 ;;
    *) fail "Unknown option: $arg (supported: --yes)" ;;
  esac
done

[[ "$(uname -s)" == Linux ]] || fail "SAT Max uninstall supports Linux desktop systems."
if [[ "$ASSUME_YES" -ne 1 ]]; then
  [[ -r /dev/tty ]] || fail "No interactive terminal. Rerun with --yes to confirm full removal."
  printf '%s\n' "This removes SAT Max, its user service, and ALL local SAT Max study data."
  printf '%s\n' "Bun will NOT be changed or uninstalled."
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

printf '\nSAT Max has been uninstalled.\n'
printf 'Removed: SAT Max app, systemd user service, and local study database.\n'
printf 'Kept: Bun and all other applications and development tools.\n'
