# Investigation: F193 — Plugins/runtime barrels: route extension imports through openclaw/plugin-sdk/* subpaths

## Risk Rating: HIGH

## Search Queries Run
- `openclaw/extension-api|openclaw/plugin-sdk` in kiloclaw/ (no direct imports — KiloClaw doesn't import from OpenClaw packages)
- `@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (Dockerfile, config-writer.ts)
- `plugins.load.paths` in controller/src/config-writer.ts (lines 293-298)

## Files Examined
- `kiloclaw/Dockerfile` — installs streamchat from GitHub
- `controller/src/config-writer.ts` — configures streamchat via plugins.load.paths
- All controller/*.ts files — no direct OpenClaw package imports

## Findings

This change routes ALL extension plugin imports through `openclaw/plugin-sdk/*` subpaths instead of the old barrel exports. This is the runtime complement to B5 (which removes `openclaw/extension-api`).

**KiloClaw itself does not import from OpenClaw packages** — the controller is a separate Node.js application that shells out to the `openclaw` CLI and generates config files.

**However**, the streamchat plugin (`@wunderchat/openclaw-channel-streamchat`) is an external plugin that DOES import from OpenClaw's plugin API surface. If the streamchat plugin hasn't been updated to use `openclaw/plugin-sdk/*` instead of `openclaw/extension-api`, it will fail to load at runtime.

The streamchat plugin is installed from a specific GitHub branch (`catrielmuller/attach-support`). Whether this branch has been updated for the new plugin SDK surface is unknown from the KiloClaw codebase alone — it requires checking the external repo.

**Combined with B5**: The old `openclaw/extension-api` is removed with no compat shim. If streamchat still imports from it, the plugin will fail at module resolution time, causing the web UI chat channel to be non-functional.

## Impact
- **CRITICAL for streamchat**: If the external plugin hasn't migrated to `openclaw/plugin-sdk/*`, it will fail to load
- No impact on KiloClaw's own code (no direct OpenClaw imports)
- StreamChat is the primary web UI channel — failure is user-facing

## Required Actions
- **BLOCKING**: Verify the `openclaw-channel-streamchat` plugin (branch `catrielmuller/attach-support`) is compatible with `openclaw/plugin-sdk/*` imports
- **IF NOT COMPATIBLE**: Update the streamchat plugin before upgrading OpenClaw, or find a compatible version/branch
- **ALTERNATIVE**: If OpenClaw provides a migration shim or the plugin uses runtime injection (not direct imports), this may be safe — but must be verified
