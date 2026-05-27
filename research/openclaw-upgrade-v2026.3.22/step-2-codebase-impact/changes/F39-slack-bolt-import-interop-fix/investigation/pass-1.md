# Investigation: F39 — Slack/startup: harden @slack/bolt import interop

## Risk Rating: LOW

## Search Queries Run
- `slack` in kiloclaw/controller/src/config-writer.ts (lines 270-280)
- `plugins.entries.slack` in kiloclaw/ (config-writer.ts:279)
- `SLACK_BOT_TOKEN|SLACK_APP_TOKEN` in kiloclaw/ (config-writer.ts, env.ts, types.ts)

## Files Examined
- `controller/src/config-writer.ts` — enables Slack plugin when tokens present
- `src/gateway/env.ts` — passes Slack tokens to container
- `src/types.ts` — declares SLACK_BOT_TOKEN, SLACK_APP_TOKEN env bindings

## Findings

KiloClaw enables Slack via `plugins.entries.slack.enabled = true` when `SLACK_BOT_TOKEN` and `SLACK_APP_TOKEN` are both set. This is a fix for an import interop issue where `@slack/bolt`'s `App` constructor could fail with "App is not a constructor" after the plugin-sdk bundling changes in B5.

This is a **critical fix** that prevents Slack monitor crashes on KiloClaw instances with Slack configured. The fix is entirely within OpenClaw — no KiloClaw code changes needed.

## Impact
- Beneficial fix: prevents Slack crashes after plugin-sdk migration
- No config changes required

## Required Actions
None. Beneficial fix, no KiloClaw code changes needed.
