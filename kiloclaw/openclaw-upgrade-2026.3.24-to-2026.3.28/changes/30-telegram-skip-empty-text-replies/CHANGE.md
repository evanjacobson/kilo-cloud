# Change 30: Skip whitespace-only Telegram replies to prevent GrammyError 400

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/56620

## Raw Text
Telegram/delivery: skip whitespace-only and hook-blanked text replies in bot delivery to prevent GrammyError 400 empty-text crashes.
