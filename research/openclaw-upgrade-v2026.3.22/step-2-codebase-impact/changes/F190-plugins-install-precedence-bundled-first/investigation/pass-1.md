# Investigation: F190 — Plugins/install precedence: keep bundled ahead of globals; let explicit installs win ties

## Risk Rating: HIGH

## Search Queries Run
- `plugins.load.paths` in controller/src/config-writer.ts (lines 293-298)
- `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (config-writer.ts:296, Dockerfile:58)
- `plugins.entries.streamchat` in controller/src/config-writer.ts (line 302)
- `npm install -g` in Dockerfile (line 58: streamchat from GitHub)

## Files Examined
- `kiloclaw/Dockerfile` — `npm install -g github:Kilo-Org/openclaw-channel-streamchat#catrielmuller/attach-support`
- `controller/src/config-writer.ts` — adds streamchat to `plugins.load.paths`
- `controller/src/config-writer.test.ts` — streamchat plugin config tests

## Findings

KiloClaw installs the streamchat plugin globally via `npm install -g` in the Dockerfile. At runtime, config-writer.ts adds the plugin path to `plugins.load.paths`:
```
/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat
```

The new precedence rules in v2026.3.22 are: bundled plugins load first, then globals, and explicit installs win ties. Since streamchat is NOT a bundled plugin (it's a third-party plugin installed globally), and it's NOT listed in `plugins.entries` (it uses `plugins.load.paths`), the precedence change could affect how it loads relative to bundled plugins.

**Key risk**: If OpenClaw v2026.3.22 introduces a bundled plugin with the same name or id as "streamchat", the bundled version would take precedence over the globally installed one. This would likely break KiloClaw's web UI chat since the bundled version wouldn't have the KiloClaw-specific `attach-support` branch changes.

**Mitigation**: The `plugins.load.paths` mechanism is an explicit install path, which per the new rules "wins ties". So if there's no naming conflict, this should be fine. But the streamchat plugin is loaded via `plugins.load.paths`, not `plugins.entries`, so it may be treated differently.

## Impact
- Risk of streamchat plugin loading failures if precedence changes affect `plugins.load.paths`
- StreamChat is KiloClaw's primary web UI channel — breakage here is user-facing

## Required Actions
- **VERIFY during testing**: Confirm streamchat plugin loads correctly after upgrade
- **VERIFY**: Check if OpenClaw v2026.3.22 introduces any bundled "streamchat" plugin that could conflict
- **MONITOR**: Watch for plugin loading order warnings in gateway startup logs
