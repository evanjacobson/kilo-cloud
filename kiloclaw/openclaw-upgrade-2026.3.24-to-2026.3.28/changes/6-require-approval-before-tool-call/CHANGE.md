# Change 6: Add async `requireApproval` to `before_tool_call` hooks for plugin tool approval

Version: 2026.3.28
Category: Change
PR/Commit: https://github.com/openclaw/openclaw/pull/55339

## Raw Text
Plugins/hooks: add async `requireApproval` to `before_tool_call` hooks, letting plugins pause tool execution and prompt the user for approval via the exec approval overlay, Telegram buttons, Discord interactions, or the `/approve` command on any channel.
