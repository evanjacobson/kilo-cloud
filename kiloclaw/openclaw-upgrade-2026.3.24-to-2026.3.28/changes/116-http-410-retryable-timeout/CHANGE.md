# Change 116: Classify HTTP 410 as retryable timeout while preserving auth/billing signals

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/55201

## Raw Text
Agents/failover: classify HTTP 410 errors as retryable timeouts by default while still preserving explicit session-expired, billing, and auth signals from the payload.
