# F24: Telegram: hard-timeout stuck getUpdates requests for faster failover

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/polling: hard-timeout stuck `getUpdates` requests so wedged network paths fail over sooner instead of waiting for the polling stall watchdog.
