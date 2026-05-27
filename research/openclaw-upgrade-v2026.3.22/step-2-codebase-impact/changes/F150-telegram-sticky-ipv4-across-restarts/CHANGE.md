# F150: Telegram: preserve sticky IPv4 fallback across polling restarts

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/network: preserve sticky IPv4 fallback state across polling restarts so hosts with unstable IPv6 to `api.telegram.org` stop re-triggering repeated Telegram timeouts after each restart.
