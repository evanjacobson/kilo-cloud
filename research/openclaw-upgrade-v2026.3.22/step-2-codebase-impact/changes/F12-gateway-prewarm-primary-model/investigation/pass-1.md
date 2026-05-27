# Investigation: F12 — Gateway/startup: prewarm configured primary model

## Risk Rating: LOW

## Search Queries Run
- `agents.defaults.model.primary` in kiloclaw/ (config-writer.ts:188)
- `KILOCODE_DEFAULT_MODEL` in kiloclaw/ (config-writer.ts:184, env.ts:165)
- `prewarm` in kiloclaw/ (no results)

## Files Examined
- `controller/src/config-writer.ts` — sets `agents.defaults.model.primary` from `KILOCODE_DEFAULT_MODEL`
- `controller/src/bootstrap.ts` — calls generateBaseConfig
- `src/gateway/env.ts` — passes `KILOCODE_DEFAULT_MODEL` to container

## Findings

KiloClaw configures `agents.defaults.model.primary` via the `KILOCODE_DEFAULT_MODEL` env var in config-writer.ts line 188. This is the exact config path that OpenClaw's prewarm logic will read during gateway startup.

This change is a **fix that benefits KiloClaw** — it prewarms the model so the first Telegram/Discord message after boot doesn't fail. No KiloClaw code changes needed.

## Impact
- Beneficial fix: reduces first-message failures after boot
- No config changes required — KiloClaw already sets the primary model correctly

## Required Actions
None. This is a beneficial behavioral change with no code impact.
