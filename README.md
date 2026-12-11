# Rainforce

Rainforce is a local-first SAT + IELTS Academic learning system for Linux desktops. Both learning tracks run in one application and one local database. The current package version is 2.1.1.

## What is new in 2.0

- A multi-page, multi-workspace interface: dedicated SAT and IELTS workspaces, shared Practice/Revision/Analytics services, and a 22-route information architecture with deep links. Bookmarks from 1.2.x keep working (legacy routes redirect automatically).
- A calm, token-driven visual identity with light and dark themes, a command palette (Ctrl+K), dialogs, drawers, toasts, and skeletons, built on Preact + htm + signals (bundled at build time; no new runtime dependencies).
- Server-side practice and exam sessions: reloads resume, and examination timing is server-authoritative (27 R&W questions / 32 minutes, 22 Math / 35 minutes).
- Schema v4 (additive, with a pre-upgrade `.pre-2.0.bak` safety copy) and backup format v3; versioned content packs make steady-state boots write-free and cut cold start from ~5.7 s to well under a second; the application bootstrap payload shrank from 211 KB to under 5 KB.
- Vocabulary spaced repetition (SM-2-lite) with FTS search, a mistake library with re-quiz, decomposed analytics endpoints, and a data inspector with integrity checks.

## Install or update

Run this single command in a terminal on Omarchy or another Linux desktop with a logged-in systemd user session:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/reinforce/main/scripts/install.sh | bash
```

The installer:
- Uses your existing Bun installation when available, or installs Bun in your user account if it is missing.
- Downloads the latest versioned GitHub Release archive and verifies its SHA-256 checksum.
- Builds Rainforce and installs or updates its user-level systemd service.
- Starts the app, checks its health endpoint, and opens your browser.

Bun is a shared development runtime. Rainforce does not claim ownership of it and its uninstaller never removes or modifies Bun.

## Completely uninstall Rainforce

Run this command and confirm when prompted:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/reinforce/main/scripts/uninstall.sh | bash
```

This removes the Rainforce application and its service, plus both the current study database and the preserved legacy database backup. **Bun is always kept**, whether it was already installed or Rainforce installed it. Other applications and development tools are not touched.

**Warning:** Uninstalling deletes all locally stored Rainforce study progress and database contents. Back up the database first if you may want it later.

## Local paths

- **App:** http://127.0.0.1:4173
- **Application source:** ~/.local/opt/rainforce
- **SQLite study data:** ~/.local/share/rainforce/rainforce.sqlite
- **Service:** rainforce.service

On the first update from an earlier installation, the installer checkpoints and copies the old SQLite database into Rainforce, verifies the copy, and retains the original database as a backup. Study data is stored separately from application source and is preserved during updates. The server binds to loopback only. No cloud account, hosted database, analytics, or remote runtime is required.

See [the application README](rainforce/README.md) for the study plan, controls, backup and recovery, and known limitations, and [docs/redesign/RELEASE-2.0.0.md](docs/redesign/RELEASE-2.0.0.md) for the full 2.0 release notes.
