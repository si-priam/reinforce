# SAT Max

A public source repository for the local-first Digital SAT Command Center.

## Install on Omarchy Linux

After publication, install or update with:

```bash
curl -fsSL https://raw.githubusercontent.com/si-priam/sat-max/main/install.sh | bash
```

The installer installs Bun if necessary, downloads the versioned source archive, verifies its SHA-256 checksum, builds the app, installs a user-level systemd service, starts it, checks the local health endpoint, and opens `http://127.0.0.1:4173`.

- **Local app:** `http://127.0.0.1:4173`
- **Application source:** `~/.local/opt/sat-max/sat-command-center`
- **SQLite data:** `~/.local/share/sat-command-center/sat.sqlite`
- **Service:** `sat-command-center.service` (user-level systemd)

Study data is kept outside the source folder and is not deleted during updates. The server binds to loopback only. No cloud account, cloud database, analytics, or hosted runtime is required.

See `sat-command-center/README.md` for application details, study-plan structure, database backup/recovery, controls, and limitations.
