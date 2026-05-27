# F12: Gateway/startup: prewarm configured primary model before channel startup

**Area**: Gateway
**Impact**: CERTAIN

## Verbatim Release Note

Gateway/startup: prewarm the configured primary model before channel startup and retry one transient provider-runtime miss so the first Telegram or Discord message after boot no longer fails with `Unknown model: openai-codex/gpt-5.4`.
