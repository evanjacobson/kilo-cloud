# Investigation: F96 — Telegram/setup: seed fresh setups with requireMention=true for groups

## Risk Rating: MEDIUM

## Search Queries Run
- `requireMention` in kiloclaw/ (no results)
- `telegram` in controller/src/config-writer.ts (lines 230-248)
- `onboard` in controller/src/bootstrap.ts (line 379-384)
- `openclaw onboard` in controller/src/config-writer.ts (ONBOARD_FLAGS, line 43-56)

## Files Examined
- `controller/src/config-writer.ts` — Telegram channel config (lines 230-248)
- `controller/src/bootstrap.ts` — runs `openclaw onboard` on first boot
- `src/gateway/env.ts` — passes Telegram tokens to container

## Findings

KiloClaw runs `openclaw onboard` on first boot (when no config exists). This new behavior in v2026.3.22 seeds `requireMention=true` for Telegram groups during onboard. This means new KiloClaw instances with Telegram configured will require the bot to be @mentioned in groups before it responds.

**For existing instances**: No impact — `openclaw doctor --fix` runs on subsequent boots, but this seed only applies to fresh onboard.

**For new instances**: Bot behavior in Telegram groups changes — the bot will only respond when @mentioned, not to every message. This is generally the desired behavior but represents a visible change for new Telegram-connected instances.

KiloClaw's config-writer does NOT override `requireMention` — it only sets `botToken`, `enabled`, `dmPolicy`, and `allowFrom` for Telegram. So the onboard-seeded value will persist.

## Impact
- New Telegram-connected instances: bot requires @mention in groups (behavioral change)
- Existing instances: no impact
- This is generally desirable (prevents bot spam in groups) but should be documented

## Required Actions
- **OPTIONAL**: Document the new default behavior for Telegram groups in release notes
- No code changes required — the default is sensible
