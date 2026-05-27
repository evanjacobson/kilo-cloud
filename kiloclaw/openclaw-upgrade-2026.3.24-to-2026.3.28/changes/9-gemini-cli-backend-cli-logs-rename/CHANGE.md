# Change 9: Add Gemini CLI backend; rename `--claude-cli-logs` to `--cli-backend-logs` (old flag kept as alias)

Version: 2026.3.28
Category: Change
PR/Commit: N/A

## Raw Text
Plugins/CLI backends: move bundled Claude CLI, Codex CLI, and Gemini CLI inference defaults onto the plugin surface, add bundled Gemini CLI backend support, and replace `gateway run --claude-cli-logs` with generic `--cli-backend-logs` while keeping the old flag as a compatibility alias.
