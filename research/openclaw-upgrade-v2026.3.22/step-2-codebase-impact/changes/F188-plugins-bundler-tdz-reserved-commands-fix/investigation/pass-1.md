# Investigation: F188 — Plugins/bundler TDZ: fix RESERVED_COMMANDS temporal dead zone preventing plugin registration

## Risk Rating: MEDIUM

## Search Queries Run
- `AUTO_APPROVE_DEVICES` in kiloclaw/ (env.ts:209, config-writer.test.ts)
- `device.*pair|devices.*approve` in controller/ (pairing-cache.ts: approveDevice)
- `RESERVED_COMMANDS` in kiloclaw/ (no results — this is internal to OpenClaw)

## Files Examined
- `src/gateway/env.ts` — sets `AUTO_APPROVE_DEVICES=true`
- `controller/src/pairing-cache.ts` — calls `openclaw devices approve`
- `controller/src/config-writer.ts` — sets `gateway.controlUi.allowInsecureAuth=true` when AUTO_APPROVE_DEVICES=true

## Findings

KiloClaw uses `AUTO_APPROVE_DEVICES=true` which enables auto-approval of device pairing requests. The TDZ (Temporal Dead Zone) bug in the plugin bundler prevents `RESERVED_COMMANDS` from being available when device-pair, phone-control, and talk-voice plugins try to register.

The device-pair plugin is directly used by KiloClaw's auto-approve flow. If it fails to register due to the TDZ bug, device pairing through the gateway would silently fail. The pairing-cache.ts calls `openclaw devices approve` via CLI, which may still work, but the gateway-side auto-approve path would be broken.

**Without this fix in v2026.3.22**, devices connecting to the gateway could fail to pair even with `AUTO_APPROVE_DEVICES=true`, because the device-pair plugin wouldn't register its commands.

## Impact
- Critical fix: prevents device pairing failures on KiloClaw
- No code changes required — fix is within OpenClaw

## Required Actions
- **VERIFY during testing**: Confirm device pairing works after upgrade (both auto-approve and manual approve flows)
