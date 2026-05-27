# Change 10: Auto-load bundled provider and CLI-backend plugins from config refs

Version: 2026.3.28
Category: Change
PR/Commit: N/A

## Raw Text
Plugins/startup: auto-load bundled provider and CLI-backend plugins from explicit config refs, so bundled Claude CLI, Codex CLI, and Gemini CLI message-provider setups no longer need manual `plugins.allow` entries.
