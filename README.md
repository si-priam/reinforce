# SAT Max

SAT Max is a local-first unified SAT + IELTS Academic learning system for Linux desktops. The 1.1.0 release keeps both learning tracks in one local application and database.

## Install or update

Run this single command in a terminal on Omarchy or another Linux desktop with a logged-in systemd user session:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/sat-max/main/install.sh | bash
```

The installer:
- Uses your existing Bun installation when available, or installs Bun in your user account if it is missing.
- Downloads the latest versioned GitHub Release archive and verifies its SHA-256 checksum.
- Builds SAT Max and installs or updates its user-level systemd service.
- Starts the app, checks its health endpoint, and opens your browser.

Bun is a shared development runtime. SAT Max does not claim ownership of it and its uninstaller never removes or modifies Bun.

## Completely uninstall SAT Max

Run this command and confirm when prompted:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/sat-max/main/uninstall.sh | bash
```

This removes only the SAT Max application, its user-level systemd service, and its local SQLite study data. **Bun is always kept**, whether it was already installed or SAT Max installed it. Other applications and development tools are not touched.

**Warning:** Uninstalling deletes all locally stored SAT Max study progress and database contents. Back up the database first if you may want it later.

## Local paths

- **App:** http://127.0.0.1:4173
- **Application source:** ~/.local/opt/sat-max/sat-command-center
- **SQLite study data:** ~/.local/share/sat-command-center/sat.sqlite
- **Service:** sat-command-center.service

Study data is stored separately from application source and is preserved during updates. The server binds to loopback only. No cloud account, hosted database, analytics, or remote runtime is required.

See [the application README](sat-command-center/README.md) for the study plan, controls, backup and recovery, and known limitations.
