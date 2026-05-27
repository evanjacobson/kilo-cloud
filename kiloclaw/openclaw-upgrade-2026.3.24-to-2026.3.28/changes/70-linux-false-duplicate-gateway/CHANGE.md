# Change 70: Stop flagging non-gateway systemd services as duplicate gateways on Linux

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/45328

## Raw Text
Daemon/Linux: stop flagging non-gateway systemd services as duplicate gateways just because their unit files mention OpenClaw, reducing false-positive doctor/log noise.
