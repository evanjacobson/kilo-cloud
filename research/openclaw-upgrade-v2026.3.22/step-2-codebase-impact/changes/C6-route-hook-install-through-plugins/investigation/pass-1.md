# Investigation: C6 — Route hook-pack install/update through openclaw plugins

## Risk Rating: NONE

## Search Queries Run
- `hooks` in controller/src/config-writer.ts (lines 309-321)
- `hook.*install|hook.*pack` in kiloclaw/ (no results)
- `KILOCLAW_HOOKS_TOKEN` in controller/src/bootstrap.ts (line 259)

## Files Examined
- `controller/src/config-writer.ts` — hooks config: enabled=true, token, presets=[gmail]
- `controller/src/bootstrap.ts` — generates hooks token

## Findings
KiloClaw configures hooks with the gmail preset and a dedicated token. The hook-pack install/update routing change is about CLI management of hook packages — KiloClaw pre-configures hooks via config-writer, not through the CLI install path. The gmail preset is a built-in preset, not a hook-pack.

## Required Actions
None. CLI management change, doesn't affect config-based hook setup.
