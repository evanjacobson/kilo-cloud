# Investigation: F109 — Gateway/Telegram shutdown: abort stalled polling fetches on shutdown

## Risk Rating: LOW

## Search Queries Run
- `SIGTERM|shutdown` in controller/src/supervisor.ts (line 249: child.kill('SIGTERM'))
- `shutdown` in controller/src/index.ts (lines 236-251: onSignal handler)
- `telegram` in controller/src/config-writer.ts (lines 230-248)

## Files Examined
- `controller/src/supervisor.ts` — sends SIGTERM then escalates to SIGKILL after timeout
- `controller/src/index.ts` — shutdown handler sends SIGTERM to supervisor
- `controller/src/config-writer.ts` — Telegram config

## Findings

KiloClaw's supervisor sends SIGTERM to the gateway process on shutdown. If Telegram polling is stalled (long-polling `getUpdates` request hanging), the gateway could fail to exit cleanly within the shutdown timeout, requiring SIGKILL escalation.

This fix aborts stalled Telegram polling fetches when the gateway receives a shutdown signal, ensuring clean exit. This directly improves KiloClaw's shutdown reliability for Telegram-connected instances.

## Impact
- Beneficial fix: faster, cleaner shutdowns for Telegram-connected instances
- No config or code changes required

## Required Actions
None. Beneficial fix with no KiloClaw code impact.
