# F163: Telegram: route DM topics through per-account base session key

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/DM topic session keys: route named-account DM topics through the same per-account base session key across inbound messages, native commands, and session-state lookups so `/status` and thread recovery stop creating phantom `agent:main:main:thread:...` sessions.
