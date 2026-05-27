# Change 102: Pass full inbound attachment arrays through `inbound_claim` hook metadata

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/55452

## Raw Text
Plugins/inbound claims: pass full inbound attachment arrays through `inbound_claim` hook metadata while keeping the legacy singular media attachment fields for compatibility.
