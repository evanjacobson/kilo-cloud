# Change 37: Align ACPX built-in agent mirror with latest defaults; prevent unknown agent id fallthrough

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/28321

## Raw Text
ACP/ACPX agent registry: align OpenClaw's ACPX built-in agent mirror with the latest `openclaw/acpx` command defaults and built-in aliases, pin versioned `npx` built-ins to exact versions, and stop unknown ACP agent ids from falling through to raw `--agent` command execution on the MCP-proxy path.
