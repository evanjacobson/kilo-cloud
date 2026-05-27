# Investigation: F22 — Control UI/session routing: preserve external delivery routes

## Risk Rating: NONE

## Search Queries Run
- `delivery.*route|session.*routing|external.*delivery` in kiloclaw/ (no results)
- `streamchat|Control UI` in kiloclaw/controller/ (no routing code)

## Findings
KiloClaw uses StreamChat as the primary web channel and Control UI as the dashboard. This fix ensures that when viewing externally originated sessions (e.g., from StreamChat) in the Control UI, the delivery routes are preserved. This is an OpenClaw UI fix that benefits KiloClaw but requires no code changes.

## Required Actions
None. Beneficial fix.
