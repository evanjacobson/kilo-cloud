# Investigation: B6 — Require ChannelMessageActionAdapter.describeMessageTool() for message discovery

## Risk Rating: HIGH

## Search Queries Run
- `describeMessageTool|listActions|getCapabilities|getToolSchema` in kiloclaw/ (no results — these are OpenClaw plugin API methods)
- `streamchat|channel.*message` in kiloclaw/controller/ (config-writer.ts only)
- `@wunderchat/openclaw-channel-streamchat` in kiloclaw/ (Dockerfile, config-writer)

## Files Examined
- `kiloclaw/Dockerfile` — streamchat plugin install
- `controller/src/config-writer.ts` — streamchat plugin configuration

## Findings

KiloClaw's streamchat plugin implements channel message handling as an OpenClaw channel plugin. The breaking change removes legacy adapter methods (`listActions`, `getCapabilities`, `getToolSchema`) and requires `describeMessageTool()` for message discovery.

If the streamchat plugin uses any of the legacy methods, the agent will not be able to discover the channel's message send/reply capabilities. This would mean agents on KiloClaw cannot send messages through StreamChat even though the channel is connected.

This is another facet of the plugin SDK migration (B5 + F193). The streamchat plugin must implement `describeMessageTool()` to work with v2026.3.22.

## Impact
- **HIGH RISK for streamchat plugin**: If it uses legacy adapter methods, message discovery breaks
- Agents wouldn't know how to send messages through StreamChat
- Impacts all KiloClaw web UI users

## Required Actions
- **BLOCKING**: Verify streamchat plugin implements `describeMessageTool()` (or verify it uses runtime-injected message tools that don't require explicit adapter implementation)
- Combined with B5/F193 verification
