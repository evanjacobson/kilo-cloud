# F153: Gateway: serialize per-account channel startup to prevent EADDRINUSE crash

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/channels: serialize per-account channel startup so overlapping starts do not boot the same provider twice, preventing MS Teams `EADDRINUSE` crash loops during startup and restart.
