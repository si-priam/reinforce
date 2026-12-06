# SAT Max

SAT Max is a local-first Digital SAT learning command center for Linux desktops.

## Install or update

Run this single command in a terminal on Omarchy or another Linux desktop with a logged-in systemd user session:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/sat-max/main/install.sh | bash
```

The installer:
- Installs Bun in your user account if it is missing.
- Downloads the application archive and verifies its SHA-256 checksum.
- Builds SAT Max and installs or updates its user-level systemd service.
- Starts the app, checks its health endpoint, and opens your browser.

## Local paths

- **App:** http://127.0.0.1:4173
- **Application source:** ~/.local/opt/sat-max/sat-command-center
- **SQLite study data:** ~/.local/share/sat-command-center/sat.sqlite
- **Service:** sat-command-center.service

Study data is stored separately from application source and is preserved during updates. The server binds to loopback only. No cloud account, hosted database, analytics, or remote runtime is required.

See [the application README](sat-command-center/README.md) for the study plan, controls, backup and recovery, and known limitations.
