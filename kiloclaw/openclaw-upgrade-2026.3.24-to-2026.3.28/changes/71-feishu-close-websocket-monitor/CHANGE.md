# Change 71: Close Feishu WebSocket connections on monitor stop/abort to prevent ghost connections

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/52844

## Raw Text
Feishu: close WebSocket connections on monitor stop/abort so ghost connections no longer persist, preventing duplicate event processing and resource leaks across restart cycles.
