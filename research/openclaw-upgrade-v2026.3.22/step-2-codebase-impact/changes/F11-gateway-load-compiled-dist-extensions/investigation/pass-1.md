# Investigation: F11 — Gateway/startup: load bundled channel plugins from compiled dist/extensions

## Risk Rating: LOW

## Search Queries Run
- `dist/extensions|compiled|bundled.*plugin` in kiloclaw/ (no results)
- `gateway` in controller/src/supervisor.ts (line 186: spawns `openclaw gateway`)
- `plugins.entries` in controller/src/config-writer.ts

## Files Examined
- `controller/src/supervisor.ts` — spawns gateway
- `controller/src/config-writer.ts` — plugin configuration

## Findings

This change makes the gateway load bundled channel plugins (Telegram, Discord, Slack) from compiled `dist/extensions` instead of recompiling TypeScript at startup. This is a startup performance improvement that benefits KiloClaw:

1. Faster cold starts — no TypeScript compilation on each boot
2. More reliable — avoids potential compilation failures
3. Consistent behavior — compiled output is deterministic

KiloClaw configures these bundled plugins via `plugins.entries.{telegram,discord,slack}.enabled = true`. The loading mechanism change is internal to OpenClaw and transparent to KiloClaw's config.

## Impact
- Beneficial: faster and more reliable gateway startup
- No config or code changes needed

## Required Actions
None. Beneficial performance improvement.
