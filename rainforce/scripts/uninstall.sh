#!/usr/bin/env bash
set -Eeuo pipefail
for service in rainforce.service sat-command-center.service; do
  systemctl --user disable --now "$service" 2>/dev/null || true
  rm -f "$HOME/.config/systemd/user/$service"
done
systemctl --user daemon-reload
printf 'Rainforce service units removed. Study data is preserved at %s/rainforce/rainforce.sqlite\n' "${XDG_DATA_HOME:-$HOME/.local/share}"
printf 'The previous-install database backup, if present, remains at %s/sat-command-center/sat.sqlite\n' "${XDG_DATA_HOME:-$HOME/.local/share}"
