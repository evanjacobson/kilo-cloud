# Change 87: Use persisted runtime session model in `session_status`; honor per-agent `thinkingDefault`

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/55425

## Raw Text
Agents/status: use the persisted runtime session model in `session_status` when no explicit override exists, and honor per-agent `thinkingDefault` in both `session_status` and `/status`.
