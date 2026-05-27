# F88: Telegram: avoid rebuilding full model catalog on ordinary inbound replies

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/Telegram: avoid rebuilding the full model catalog on ordinary inbound replies so Telegram message handling no longer pays multi-second core startup latency before reply generation.
