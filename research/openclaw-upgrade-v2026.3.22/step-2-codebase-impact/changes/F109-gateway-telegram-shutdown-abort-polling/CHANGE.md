# F109: Gateway/Telegram shutdown: abort stalled polling on SIGTERM; keep watchdog timing

**Area**: Gateway
**Impact**: CERTAIN

## Verbatim Release Note

Gateway/Telegram shutdown: abort stalled Telegram polling fetches on shutdown, clean up per-cycle abort listeners, and keep the in-process watchdog ahead of supervisor stop timeouts so SIGTERM no longer leaves zombie gateways behind.
