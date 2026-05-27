# Investigation: F84 — Gateway/auth: clear self-declared scopes for device-less trusted-proxy Control UI sessions

## Risk Rating: NONE

## Search Queries Run
- `REQUIRE_PROXY_TOKEN` in kiloclaw/ (env.ts:204, index.ts)
- `deviceless|trusted.*proxy` in kiloclaw/ (no results)

## Findings
KiloClaw uses `REQUIRE_PROXY_TOKEN` for Control UI sessions. This fix clears self-declared scopes for device-less proxy sessions, which is a security hardening. KiloClaw's proxy sessions authenticate via the gateway token, and scope clearing prevents privilege escalation. Beneficial security fix.

## Required Actions
None.
