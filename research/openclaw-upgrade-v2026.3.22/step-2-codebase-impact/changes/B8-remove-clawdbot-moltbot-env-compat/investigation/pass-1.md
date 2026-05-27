# Investigation: B8 — Remove legacy CLAWDBOT_*/MOLTBOT_* env name compatibility

## Risk Rating: LOW

## Search Queries Run
- `CLAWDBOT|MOLTBOT` in kiloclaw/ (pairing-cache.ts:96,98,103; logging.test.ts:65,70)
- `CLAWDBOT_STATE_DIR` in kiloclaw/ (pairing-cache.ts:103)
- `resolveOpenClawStateDir` in kiloclaw/ (pairing-cache.ts:100-106)

## Files Examined
- `controller/src/pairing-cache.ts` — `resolveOpenClawStateDir()` lines 100-106
- `controller/src/pairing-cache.test.ts` (not read but referenced)
- `src/logging.test.ts` — test URLs using "moltbot" domain (cosmetic, in test data only)

## Findings

KiloClaw's `pairing-cache.ts` has a `resolveOpenClawStateDir()` function that includes a legacy `CLAWDBOT_STATE_DIR` fallback:

```typescript
export function resolveOpenClawStateDir(): string {
  return (
    process.env.OPENCLAW_STATE_DIR?.trim() ||
    process.env.CLAWDBOT_STATE_DIR?.trim() ||
    '/root/.openclaw'
  );
}
```

This fallback is a dead code path because:
1. The Dockerfile always creates `/root/.openclaw` (line 110)
2. `CLAWDBOT_STATE_DIR` is never set in any KiloClaw env config
3. The container always falls through to `/root/.openclaw`

The `CLAWDBOT_STATE_DIR` env var was a compatibility shim in OpenClaw that mapped the old name to the new. With it removed from OpenClaw, the env var would never resolve to anything anyway. KiloClaw's reference to it is just dead code.

The test file `logging.test.ts` uses "moltbot.workers.dev" as test URL data — purely cosmetic, not functional.

## Impact
- Dead code path in `pairing-cache.ts` — functionally no impact
- Should be cleaned up but not blocking

## Required Actions
- **CLEANUP (non-blocking)**: Remove `CLAWDBOT_STATE_DIR` fallback from `resolveOpenClawStateDir()` in `pairing-cache.ts` and associated comment
