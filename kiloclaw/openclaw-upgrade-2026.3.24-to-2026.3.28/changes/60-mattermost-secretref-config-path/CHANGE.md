# Change 60: Keep Mattermost pairing/slash-command replies on resolved config path for SecretRef tokens

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/48347

## Raw Text
Mattermost/replies: keep pairing replies, slash-command fallback replies, and model-picker messages on the resolved config path so `exec:` SecretRef bot tokens work across all outbound reply branches.
