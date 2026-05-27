# Investigation: F94 — Gateway/plugins: pin runtime webhook routes to startup registry

## Risk Rating: LOW

## Search Queries Run
- `webhook` in kiloclaw/controller/ (no direct webhook route handling)
- `channels.telegram|channels.discord|channels.slack` in config-writer.ts
- `plugins.entries` in config-writer.ts

## Files Examined
- `controller/src/config-writer.ts` — configures Telegram, Discord, Slack, StreamChat channel plugins
- `controller/src/supervisor.ts` — supervises gateway process
- `controller/src/bootstrap.ts` — runs onboard/doctor

## Findings

KiloClaw configures Telegram, Discord, Slack, and StreamChat channel plugins, all of which use webhooks for inbound messages. This fix pins webhook routes to the startup registry so they remain stable across plugin lifecycle events (hot-reload, runtime churn).

This is a **reliability improvement** for KiloClaw. When plugins restart or update at runtime, webhook routes now stay stable. No KiloClaw code changes needed.

## Impact
- Beneficial fix: improves webhook route stability for all configured channels
- No config changes required

## Required Actions
None. Beneficial fix with no KiloClaw code impact.
