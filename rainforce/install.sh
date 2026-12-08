#!/usr/bin/env bash
set -Eeuo pipefail
# Compatibility entry point: the repository-level release installer is canonical.
curl -fsSL "https://raw.githubusercontent.com/si-priam/reinforce/main/install.sh" | bash
