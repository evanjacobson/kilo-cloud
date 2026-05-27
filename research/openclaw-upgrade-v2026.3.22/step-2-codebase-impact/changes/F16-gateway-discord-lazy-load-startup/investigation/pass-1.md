# Investigation: F16 — Gateway/Discord startup: load only configured channel plugins; lazy-load Discord runtime

## Risk Rating: NONE

## Search Queries Run
- `discord.*lazy|lazy.*load` in kiloclaw/ (no results)
- `plugins.entries.discord` in controller/src/config-writer.ts (line 266)

## Findings
KiloClaw configures Discord via `plugins.entries.discord.enabled = true` when `DISCORD_BOT_TOKEN` is present. The lazy-loading optimization means Discord runtime is only loaded when the plugin is enabled. For instances without Discord configured, this reduces startup overhead. For instances with Discord, the runtime loads on-demand. No behavioral change.

## Required Actions
None. Performance optimization.
