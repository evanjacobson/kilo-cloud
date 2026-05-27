# Change 85: Suppress pre-teardown Discord reconnect-exhausted events to prevent gateway crash

Version: 2026.3.28
Category: Fix
PR/Commit: N/A

## Raw Text
Discord/gateway shutdown: suppress reconnect-exhausted events that were already buffered before teardown flips `lifecycleStopping`, so stale-socket Discord restarts no longer crash the whole gateway.
