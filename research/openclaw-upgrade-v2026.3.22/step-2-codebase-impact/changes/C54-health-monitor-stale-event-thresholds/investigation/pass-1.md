# Investigation: C54 — Health monitor: add configurable stale-event thresholds/restart limits and per-channel overrides

## Risk Rating: LOW

## Search Queries Run
- `health.*monitor|stale.*event|restart.*limit` in kiloclaw/ (no results)
- `healthyThresholdMs|HEALTHY_THRESHOLD_MS` in controller/src/supervisor.ts (line 5: 30_000)
- `getState|getStats` in controller/src/supervisor.ts (lines 331-338)
- `/_kilo/health` in controller/src/routes/health.ts

## Files Examined
- `controller/src/supervisor.ts` — gateway process supervision
- `controller/src/index.ts` — health route, controller state
- `controller/src/routes/health.ts` (referenced)

## Findings

KiloClaw's supervisor monitors gateway health via process exit codes and uptimes. The controller exposes `/_kilo/health` which reports controller state, not OpenClaw's internal health monitor state.

OpenClaw's internal health monitor is separate from KiloClaw's supervision. The new configurable stale-event thresholds and restart limits are within OpenClaw's gateway process. KiloClaw's supervisor doesn't interact with these thresholds — it only watches for process crashes and clean exits.

**Interaction risk**: If OpenClaw's health monitor triggers an internal restart (the gateway exits cleanly with code 0), KiloClaw's supervisor will respawn it immediately (per the `code === 0` path in supervisor.ts line 168-170). This is the desired behavior — the supervisor cooperates with intentional restarts.

The new configurable thresholds default to sensible values. KiloClaw doesn't set any health monitor config, so defaults apply.

## Impact
- OpenClaw's internal health monitor becomes more configurable
- KiloClaw's supervisor correctly handles intentional gateway restarts
- No config or code changes needed

## Required Actions
None.
