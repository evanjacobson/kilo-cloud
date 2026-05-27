# Investigation: F199 — Plugins/discovery: distinguish missing entry files from path escape violations

## Risk Rating: LOW

## Search Queries Run
- `plugins.load.paths` in controller/src/config-writer.ts (lines 293-298)
- `/usr/local/lib/node_modules/@wunderchat` in kiloclaw/ (config-writer.ts:296)
- `plugin.*error|plugin.*load` in kiloclaw/controller/ (no relevant results)

## Files Examined
- `controller/src/config-writer.ts` — streamchat plugin path configuration
- `kiloclaw/Dockerfile` — plugin installation

## Findings

This fix improves error messages when plugins fail to load — distinguishing between "entry file not found" and "path escapes plugin root". For KiloClaw's streamchat plugin (loaded from `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat`), this means:

1. If the plugin is installed but its entry file is missing, the error message will say "entry file not found" instead of a generic load failure
2. If the plugin path tries to escape its root, the error will clearly say "path escape violation"

This is a diagnostic improvement that helps debug plugin loading issues. No behavioral change for correctly installed plugins.

## Impact
- Better error messages when streamchat plugin fails to load
- No behavioral change for working plugins
- Helps diagnose issues related to B5/F193 migration

## Required Actions
None. Diagnostic improvement.
