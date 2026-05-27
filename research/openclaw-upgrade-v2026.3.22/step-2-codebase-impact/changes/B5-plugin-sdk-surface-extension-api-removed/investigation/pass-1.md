# Investigation: B5 — New plugin SDK surface openclaw/plugin-sdk/*; openclaw/extension-api removed

## Risk Rating: HIGH

## Search Queries Run
- `openclaw/extension-api|openclaw/plugin-sdk` in kiloclaw/ (no direct imports)
- `@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (Dockerfile:58, config-writer.ts:296)
- `require\(|import.*from` in kiloclaw/controller/ (no OpenClaw package imports)
- `plugins.load.paths` in controller/src/config-writer.ts (line 293-298)

## Files Examined
- `kiloclaw/Dockerfile` — installs streamchat from GitHub
- `controller/src/config-writer.ts` — configures streamchat plugin path
- All controller source files — no OpenClaw package imports

## Findings

KiloClaw's own code does NOT import from `openclaw/extension-api` or any OpenClaw package. The controller interacts with OpenClaw exclusively via:
1. CLI commands (`openclaw onboard`, `openclaw doctor`, `openclaw gateway`, `openclaw pairing approve`, `openclaw devices approve`)
2. Config file generation (`openclaw.json`)
3. File system reads (pairing files, pending.json)

**However**, the streamchat plugin (`@wunderchat/openclaw-channel-streamchat`) is an EXTERNAL dependency that imports from OpenClaw's plugin API. With `openclaw/extension-api` removed and no compatibility shim, the streamchat plugin MUST use `openclaw/plugin-sdk/*` subpaths or it will fail to load.

The streamchat plugin is installed from `github:Kilo-Org/openclaw-channel-streamchat#catrielmuller/attach-support`. Its compatibility with the new SDK surface cannot be determined from KiloClaw code alone.

## Impact
- **HIGH RISK for streamchat plugin**: External dependency may break at module resolution time
- No risk for KiloClaw's own code
- StreamChat is the primary web UI channel — failure is critical

## Required Actions
- **BLOCKING**: Check `openclaw-channel-streamchat` repo to verify it uses `openclaw/plugin-sdk/*` or injected runtime (not `openclaw/extension-api`)
- If the plugin is incompatible, update it BEFORE upgrading OpenClaw
