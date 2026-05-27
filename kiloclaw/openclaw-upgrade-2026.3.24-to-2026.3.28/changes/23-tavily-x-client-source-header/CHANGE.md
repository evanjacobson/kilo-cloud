# Change 23: Tavily requests now include `X-Client-Source: openclaw` header

Version: 2026.3.28
Category: Change
PR/Commit: https://github.com/openclaw/openclaw/pull/55335

## Raw Text
Tavily: mark outbound API requests with `X-Client-Source: openclaw` so Tavily can attribute OpenClaw-originated traffic.
