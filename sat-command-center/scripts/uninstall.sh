#!/usr/bin/env bash
set -euo pipefail
systemctl --user disable --now sat-command-center.service 2>/dev/null || true
rm -f "$HOME/.config/systemd/user/sat-command-center.service"
systemctl --user daemon-reload
printf 'Service removed. Study database remains at %s\n' "$HOME/.local/share/sat-command-center/sat.sqlite"
printf 'Delete that database manually only if you intentionally want to erase progress.\n'
