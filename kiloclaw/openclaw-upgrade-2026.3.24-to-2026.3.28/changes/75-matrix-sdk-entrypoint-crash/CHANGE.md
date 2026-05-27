# Change 75: Prevent Matrix plugin bootstrap crash from mixed `matrix-js-sdk` entrypoints

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/56273

## Raw Text
Matrix/plugins: keep plugin bootstrap from crashing when built runtime mixes bare and deep `matrix-js-sdk` entrypoints, so unrelated channels do not get taken down during plugin load.
