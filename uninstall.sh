# Previous-install paths and service identifiers are retained only for legacy cleanup.
#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="${RAINFORCE_APP_DIR:-$HOME/.local/opt/rainforce}"
DATA_ROOT="${XDG_DATA_HOME:-$HOME/.local/share}"
DATA_DIR="$DATA_ROOT/rainforce"
LEGACY_APP_DIR="$HOME/.local/opt/sat-max/sat-command-center"
LEGACY_DATA_DIR="$DATA_ROOT/sat-command-center"
SERVICES=("rainforce.service" "sat-command-center.service")
SERVICE_DIR="$HOME/.config/systemd/user"

fail(){ printf '\nERROR: %s\n' "$*" >&2; exit 1; }
ASSUME_YES=0
for arg in "$@"; do
  case "$arg" in
    --yes|-y) ASSUME_YES=1 ;;
    *) fail "Unknown option: $arg (supported: --yes)" ;;
  esac
done

[[ "$(uname -s)" == Linux ]] || fail "Rainforce uninstall supports Linux desktop systems."
if [[ "$ASSUME_YES" -ne 1 ]]; then
  [[ -r /dev/tty ]] || fail "No interactive terminal. Rerun with --yes to confirm full removal."
  printf '%s\n' "This removes Rainforce, its user services, and Rainforce study data."
  printf '%s\n' "It also removes the preserved database backup from the previous installation."
  printf '%s\n' "Bun and all other applications and development tools will be kept."
  read -r -p "Continue? [y/N] " answer </dev/tty
  [[ "$answer" =~ ^[Yy]([Ee][Ss])?$ ]] || { printf 'Cancelled. Nothing was removed.\n'; exit 0; }
fi

printf '\n==> Stopping and removing Rainforce services.\n'
if command -v systemctl >/dev/null 2>&1; then
  for service in "${SERVICES[@]}"; do
    systemctl --user disable --now "$service" >/dev/null 2>&1 || true
    systemctl --user reset-failed "$service" >/dev/null 2>&1 || true
  done
fi
for service in "${SERVICES[@]}"; do rm -f -- "$SERVICE_DIR/$service"; done
if command -v systemctl >/dev/null 2>&1; then systemctl --user daemon-reload >/dev/null 2>&1 || true; fi

printf '==> Removing Rainforce application files.\n'
case "$APP_DIR" in
  "$HOME"/.local/opt/rainforce|"$HOME"/.local/opt/rainforce/*) rm -rf -- "$APP_DIR" ;;
  *) fail "Refusing to remove unexpected Rainforce application path: $APP_DIR" ;;
esac
case "$LEGACY_APP_DIR" in
  "$HOME"/.local/opt/sat-max/sat-command-center) rm -rf -- "$LEGACY_APP_DIR" ;;
  *) fail "Refusing to remove unexpected legacy application path: $LEGACY_APP_DIR" ;;
esac

printf '==> Removing Rainforce study data and preserved legacy database.\n'
case "$DATA_DIR" in
  "$DATA_ROOT"/rainforce|"$DATA_ROOT"/rainforce/*) rm -rf -- "$DATA_DIR" ;;
  *) fail "Refusing to remove unexpected Rainforce data path: $DATA_DIR" ;;
esac
case "$LEGACY_DATA_DIR" in
  "$DATA_ROOT"/sat-command-center|"$DATA_ROOT"/sat-command-center/*) rm -rf -- "$LEGACY_DATA_DIR" ;;
  *) fail "Refusing to remove unexpected legacy data path: $LEGACY_DATA_DIR" ;;
esac

printf '\nRainforce has been uninstalled.\n'
printf 'Removed: Rainforce application, service units, current study database, and preserved legacy database.\n'
printf 'Kept: Bun and all other applications and development tools.\n'
