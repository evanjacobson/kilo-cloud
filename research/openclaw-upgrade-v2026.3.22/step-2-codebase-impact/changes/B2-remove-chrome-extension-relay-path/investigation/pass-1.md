# Investigation: B2 — Remove legacy Chrome extension relay path

## Risk Rating: NONE

## Search Queries Run
- `browser.relayBindHost|driver.*extension|chrome.*relay` in kiloclaw/ (no results)
- `browser` in controller/src/config-writer.ts (lines 222-227)
- `doctor --fix` in controller/src/bootstrap.ts (line 393)

## Files Examined
- `controller/src/config-writer.ts` — browser config: enabled=true, headless=true, noSandbox=true
- `controller/src/bootstrap.ts` — runs `openclaw doctor --fix` on subsequent boots

## Findings

KiloClaw configures browser as headless Chromium: `browser.enabled=true`, `browser.headless=true`, `browser.noSandbox=true`. It does NOT use the Chrome extension relay (`driver: "extension"`) or `browser.relayBindHost`.

The `doctor --fix` migration from `driver: "extension"` to `existing-session`/`user` only applies to configs that had the old driver setting. KiloClaw's config-writer sets browser config on every boot, overwriting any doctor-set values. Since KiloClaw never had `driver: "extension"`, the doctor migration is a no-op.

## Impact
No impact. KiloClaw uses headless Chromium, not the Chrome extension relay.

## Required Actions
None.
