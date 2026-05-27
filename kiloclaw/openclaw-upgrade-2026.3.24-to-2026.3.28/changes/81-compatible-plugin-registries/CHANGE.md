# Change 81: Reuse only compatible active plugin registries across tools/providers/channels

Version: 2026.3.28
Category: Fix
PR/Commit: N/A

## Raw Text
Plugins/runtime: reuse only compatible active plugin registries across tools, providers, web search, and channel bootstrap, align `/tools/invoke` plugin loading with the session workspace, and retry outbound channel recovery when the pinned channel surface changes so plugin tools and channels stop disappearing or re-registering from mismatched runtime loads.
