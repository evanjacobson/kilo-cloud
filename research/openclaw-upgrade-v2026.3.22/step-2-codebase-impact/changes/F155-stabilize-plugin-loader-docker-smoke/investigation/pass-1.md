# Investigation: F155 — Stabilize plugin loader and Docker extension smoke

## Risk Rating: LOW

## Search Queries Run
- `plugin` in controller/src/config-writer.ts (plugins.entries, plugins.load.paths)
- `docker` in kiloclaw/Dockerfile (full review)
- `plugins.load.paths` in controller/src/config-writer.ts (line 293-298)

## Files Examined
- `kiloclaw/Dockerfile` — installs plugins globally
- `controller/src/config-writer.ts` — configures plugin loading
- `controller/src/bootstrap.ts` — runs onboard which initializes plugins

## Findings

KiloClaw loads plugins in a Docker container environment. The streamchat plugin is installed globally (`npm install -g`) and loaded via `plugins.load.paths`. Built-in channel plugins (Telegram, Discord, Slack) are loaded via `plugins.entries`.

This fix stabilizes the plugin loader specifically for Docker environments and adds smoke tests for extension loading. This directly benefits KiloClaw's Docker-based deployment model.

## Impact
- Beneficial fix: more stable plugin loading in Docker containers
- No config or code changes required

## Required Actions
None. Beneficial fix for KiloClaw's deployment model.
