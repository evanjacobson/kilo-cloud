# Investigation: F138 — Gateway/agent events: stop broadcasting false end-of-run seq gap errors
## Risk Rating: NONE
## Findings
KiloClaw proxies gateway WebSocket events. This fix stops false "seq gap" error events from being broadcast to clients. Reduces noise in the dashboard/client. Beneficial fix.
## Required Actions
None.
