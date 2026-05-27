# Investigation: C61 — Hooks: keep repo-local workspace/hooks disabled until explicitly enabled

## Risk Rating: NONE

## Search Queries Run
- `hooks` in controller/src/config-writer.ts (lines 309-321)
- `workspace.*hooks|hooks.*workspace` in kiloclaw/ (no results)
- `KILOCLAW_HOOKS_TOKEN` in kiloclaw/ (bootstrap.ts, config-writer.ts)

## Findings
KiloClaw configures hooks with the gmail preset via `hooks.enabled=true`, `hooks.token`, and `hooks.presets=['gmail']`. The change keeps repo-local `<workspace>/hooks` disabled until explicitly enabled. KiloClaw's workspace is `/root/clawd`. Since KiloClaw's hooks are configured via openclaw.json (not workspace-local hooks), this doesn't affect KiloClaw's gmail hook setup. Users cloning repos with hooks directories won't have them auto-activate.

## Required Actions
None.
