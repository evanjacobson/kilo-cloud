# Investigation: C5 — Add Codex, Claude, Cursor bundle discovery/install

## Risk Rating: LOW

## Search Queries Run
- `bundle|codex|cursor|claude.*config` in controller/src/ (no results related to bundle discovery)
- `.cursor|.codex|claude_desktop_config` in kiloclaw/ (no results)
- `WORKSPACE_DIR|/root/clawd` in controller/src/bootstrap.ts (line 23)

## Files Examined
- `controller/src/bootstrap.ts` — workspace dir is `/root/clawd`
- `controller/src/config-writer.ts` — no bundle-related config
- `kiloclaw/Dockerfile` — no Codex/Claude/Cursor configs pre-installed

## Findings

Bundle discovery in v2026.3.22 auto-detects Codex, Claude, and Cursor config files and imports their settings (MCP servers, skills, settings) into OpenClaw. For this to activate on KiloClaw instances:

1. A `.codex`, `.cursor`, or `claude_desktop_config.json` file would need to exist in the workspace
2. KiloClaw's workspace is `/root/clawd` (persistent volume)
3. Users could create these files, but they aren't pre-installed

**Risk**: If a user clones a repo that contains `.codex/` or `.cursor/` config, bundle discovery could auto-import those settings, potentially adding unexpected MCP servers or modifying agent behavior.

**Mitigation**: Bundle discovery is a feature designed to make OpenClaw work alongside other tools. It should only import safe, non-conflicting settings. The risk is LOW because it requires user action (creating or cloning config files).

## Impact
- Low risk of unexpected behavior if users have Codex/Claude/Cursor configs in their workspace
- No pre-existing configs on KiloClaw instances
- No code changes needed

## Required Actions
- **OPTIONAL**: Monitor for unexpected MCP server activations after upgrade
