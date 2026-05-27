# Change 24: Recover unhandled Anthropic provider stop reasons (e.g. `sensitive`) as structured errors

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/56639

## Raw Text
Agents/Anthropic: recover unhandled provider stop reasons (e.g. `sensitive`) as structured assistant errors instead of crashing the agent run.
