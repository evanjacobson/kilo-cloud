# F35: Telegram: ignore malformed non-string reply text/caption in context assembly

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/replies: ignore malformed non-string reply text and caption fields when describing reply context, so unexpected Telegram reply payloads no longer break inbound context assembly.
