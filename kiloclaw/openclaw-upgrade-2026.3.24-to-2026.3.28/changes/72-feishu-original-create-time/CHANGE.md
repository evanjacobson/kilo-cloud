# Change 72: Use original Feishu message `create_time` instead of `Date.now()` for inbound timestamps

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/52809

## Raw Text
Feishu: use the original message `create_time` instead of `Date.now()` for inbound timestamps so offline-retried messages carry the correct authoring time, preventing mis-targeted agent actions on stale instructions.
