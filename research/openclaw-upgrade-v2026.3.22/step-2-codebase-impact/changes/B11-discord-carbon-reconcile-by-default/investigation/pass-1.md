# Investigation: B11 — Discord: switch native command deployment to Carbon reconcile

## Risk Rating: NONE

## Search Queries Run
- `discord.*command|carbon|reconcile` in kiloclaw/ (no results)
- `DISCORD_BOT_TOKEN` in kiloclaw/ (config-writer.ts, env.ts)
- `channels.discord` in controller/src/config-writer.ts (lines 251-267)

## Files Examined
- `controller/src/config-writer.ts` — Discord config: token, enabled, dm.policy, dm.allowFrom

## Findings
KiloClaw configures Discord when `DISCORD_BOT_TOKEN` is set. It sets basic channel config but does NOT configure slash command deployment behavior. The Carbon reconcile change affects how Discord bot commands are registered with Discord's API. This happens automatically within OpenClaw's Discord plugin and is transparent to KiloClaw.

## Required Actions
None.
