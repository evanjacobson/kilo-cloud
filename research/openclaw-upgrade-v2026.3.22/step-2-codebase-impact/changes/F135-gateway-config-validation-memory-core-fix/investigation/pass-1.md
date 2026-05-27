# Investigation: F135 — Gateway/config validation: stop treating implicit memory slot as required explicit plugin config

## Risk Rating: MEDIUM

## Search Queries Run
- `memory` in controller/src/config-writer.ts (no memory plugin config)
- `plugins.slots` in kiloclaw/ (no results)
- `plugins.entries` in controller/src/config-writer.ts (telegram, discord, slack, streamchat)
- `memory-core|memory_search` in kiloclaw/ (no results)

## Files Examined
- `controller/src/config-writer.ts` — plugin configuration
- `controller/src/bootstrap.ts` — onboard/doctor flow

## Findings

KiloClaw does NOT explicitly configure any memory plugin slots in openclaw.json. The `generateBaseConfig()` function only sets `plugins.entries` for telegram, discord, slack, and streamchat (when their tokens are present). It does NOT set `plugins.slots.memory`.

The bug being fixed: OpenClaw v2026.3.22's config validation incorrectly treated the implicit (auto-detected) memory plugin slot as requiring explicit plugin config, causing `plugins.slots.memory: plugin not found: memory-core` errors on startup.

**Without this fix**, KiloClaw instances could fail to start the gateway if the config validation triggers on the missing explicit memory plugin entry. **With this fix**, the implicit memory slot is properly auto-resolved.

This is a fix for a potential gateway startup failure. KiloClaw instances that don't explicitly configure memory plugins (which is all of them) would be at risk without this fix.

## Impact
- Prevents gateway startup failures on KiloClaw instances
- No code changes required — the fix is entirely within OpenClaw

## Required Actions
- **VERIFY during testing**: Confirm gateway starts cleanly without `memory-core` errors after upgrade
