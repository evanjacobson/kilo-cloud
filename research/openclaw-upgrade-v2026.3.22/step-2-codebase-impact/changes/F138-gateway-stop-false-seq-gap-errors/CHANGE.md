# F138: Gateway/agent events: stop broadcasting false seq gap errors to clients

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/agent events: stop broadcasting false end-of-run `seq gap` errors to clients, and isolate node-driven ingress turns with per-turn run IDs so stale tail events cannot leak into later session runs.
