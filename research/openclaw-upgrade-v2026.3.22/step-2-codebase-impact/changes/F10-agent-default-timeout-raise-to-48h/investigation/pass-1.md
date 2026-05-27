# Investigation: F10 — Agents/default timeout: raise from 600s to 48h for ACP and agent sessions

## Risk Rating: LOW

## Search Queries Run
- `timeout|600|48` in kiloclaw/controller/ (no agent timeout configuration)
- `agents.defaults` in controller/src/config-writer.ts (lines 185-197)
- `session.*timeout|run.*timeout` in kiloclaw/ (no results)

## Files Examined
- `controller/src/config-writer.ts` — agent defaults (model, tools only)
- `controller/src/bootstrap.ts` — no timeout configuration

## Findings

KiloClaw does NOT explicitly configure agent session timeouts. The `generateBaseConfig()` function sets `agents.defaults.model.primary` and removes `agents.defaults.models`, but does not set any timeout values.

The default timeout change from 600s to 48h is beneficial for KiloClaw instances that run long agent sessions (which is common for coding assistants). Previously, long-running agent sessions could timeout after 10 minutes. With the 48h default, sessions can run much longer without artificial interruption.

## Impact
- Beneficial change for KiloClaw's long-running coding sessions
- No config or code changes needed
- Users who relied on the 600s timeout as a safety measure will see longer sessions

## Required Actions
None. Beneficial change for KiloClaw's use case.
