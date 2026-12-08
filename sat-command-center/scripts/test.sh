#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

command -v bun >/dev/null 2>&1 || { echo "Bun is required to build and test SAT Max." >&2; exit 1; }
bun run build
CHECK_DIR="$(mktemp -d)"
trap 'rm -rf "$CHECK_DIR"' EXIT
bun build public/assets/app.js --target browser --outdir "$CHECK_DIR" >/dev/null
bun run scripts/test.ts
