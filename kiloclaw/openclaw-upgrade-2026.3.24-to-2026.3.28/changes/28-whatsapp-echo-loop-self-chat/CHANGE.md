# Change 28: Fix WhatsApp infinite echo loop in self-chat DM mode

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/54570

## Raw Text
WhatsApp: fix infinite echo loop in self-chat DM mode where the bot's own outbound replies were re-processed as new inbound user messages.
