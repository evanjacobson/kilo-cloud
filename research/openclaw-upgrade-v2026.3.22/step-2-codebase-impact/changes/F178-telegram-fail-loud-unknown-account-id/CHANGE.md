# F178: Telegram: fail loud for unknown non-default accountId instead of wrong-bot fallback

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Telegram/routing: fail loud when `message send` targets an unknown non-default Telegram `accountId`, instead of silently falling back to the channel-level bot token and sending through the wrong bot.
