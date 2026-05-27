# Investigation: F95 — Gateway/restart: defer externally signaled restarts through idle drain

## Risk Rating: LOW

## Search Queries Run
- `SIGUSR1` in kiloclaw/controller/ (routes/config.ts:107 — sends SIGUSR1 for restart)
- `restart|drain` in controller/src/supervisor.ts

## Findings
KiloClaw's controller sends SIGUSR1 to the gateway for config restarts (in `/_kilo/config/restore`). The new idle-drain behavior means the gateway finishes active work before restarting. This improves restart reliability by not interrupting in-progress agent sessions. The supervisor handles clean exits (code 0) by respawning immediately.

## Required Actions
None. Beneficial restart behavior improvement.
