# Change 109: Prefer explicit DM signals for Matrix outbound direct rooms

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/56076

## Raw Text
Plugins/Matrix: prefer explicit DM signals when choosing outbound direct rooms and routing unmapped verification summaries, so strict 2-person fallback rooms do not outrank the real DM.
