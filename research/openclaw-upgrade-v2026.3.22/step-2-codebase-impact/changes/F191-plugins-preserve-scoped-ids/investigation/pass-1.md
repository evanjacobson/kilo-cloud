# Investigation: F191 — Plugins: preserve scoped plugin ids during install/config keying
## Risk Rating: LOW

## Search Queries Run
- `@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (Dockerfile, config-writer.ts)
- `plugins.load.paths|plugins.entries.streamchat` in config-writer.ts

## Findings
KiloClaw loads `@wunderchat/openclaw-channel-streamchat` which has a scoped npm package name. This fix preserves scoped plugin IDs (like `@wunderchat/...`) during install and config keying. Without this fix, the scoped package name could be mangled, causing config keying mismatches.

This is directly relevant to KiloClaw's streamchat plugin. The fix ensures the scoped ID is preserved correctly.

## Required Actions
None. Beneficial fix for streamchat plugin loading.
