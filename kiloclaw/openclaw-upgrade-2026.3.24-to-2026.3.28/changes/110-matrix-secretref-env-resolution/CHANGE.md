# Change 110: Resolve env-backed Matrix `accessToken`/`password` SecretRefs against active config path

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/54980

## Raw Text
Plugins/Matrix: resolve env-backed `accessToken` and `password` SecretRefs against the active Matrix config env path during startup, and officially accept SecretRef `accessToken` config values.
