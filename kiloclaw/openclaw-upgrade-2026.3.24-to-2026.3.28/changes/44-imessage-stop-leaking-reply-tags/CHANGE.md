# Change 44: Stop leaking `[[reply_to:...]]` tags into delivered iMessage text

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/39512

## Raw Text
iMessage: stop leaking inline `[[reply_to:...]]` tags into delivered text by sending `reply_to` as RPC metadata and stripping stray directive tags from outbound messages.
