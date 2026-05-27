# Investigation: C70 — Remove legacy channel shim directories; point imports directly at extension-owned implementations

## Risk Rating: HIGH

## Search Queries Run
- `openclaw/extension|channel.*shim` in kiloclaw/ (no results in KiloClaw code)
- `@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (Dockerfile, config-writer.ts)
- `plugins.load.paths` in controller/src/config-writer.ts

## Files Examined
- `kiloclaw/Dockerfile` — streamchat plugin install
- `controller/src/config-writer.ts` — plugin configuration

## Findings

This change removes legacy channel shim directories and redirects imports to extension-owned implementations. Combined with B5 (plugin-sdk migration) and F193 (runtime barrel changes), this further increases the risk of import resolution failures for external plugins.

**Specifically for streamchat**: The streamchat plugin may import from paths that previously went through channel shim directories. If those shims are removed and the plugin hasn't updated its import paths, module resolution will fail.

This is the same class of risk as B5/B6/F193 — all related to the plugin SDK migration. The combined risk is that the streamchat plugin, being an external dependency on a specific GitHub branch, may not have been updated for all these import path changes.

## Impact
- Increased risk of streamchat plugin import failures (compounded with B5/F193)
- Same mitigation: verify streamchat plugin compatibility before upgrade

## Required Actions
- **Already tracked under B5/F193**: Verify streamchat plugin compatibility with new import paths
