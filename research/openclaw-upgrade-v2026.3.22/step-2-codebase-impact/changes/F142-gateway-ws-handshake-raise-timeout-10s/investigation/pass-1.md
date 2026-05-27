# Investigation: F142 — Gateway/WS handshake: raise default pre-auth timeout to 10s
## Risk Rating: NONE

## Search Queries Run
- `WS_HANDSHAKE_TIMEOUT|handshake.*timeout` in kiloclaw/ (controller/src/index.ts, proxy.ts)
- `DEFAULT_WS_HANDSHAKE_TIMEOUT_MS` in controller/src/proxy.ts

## Findings
KiloClaw has its own WebSocket handshake timeout (`WS_HANDSHAKE_TIMEOUT_MS` env var, controller's proxy layer). The gateway's internal pre-auth timeout being raised to 10s affects the gateway's own WebSocket handling, not the controller's proxy layer. These are separate timeout mechanisms. No conflict.

## Required Actions
None.
