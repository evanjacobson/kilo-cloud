# B6: Require describeMessageTool for message discovery; legacy listActions/getCapabilities/getToolSchema removed

**Area**: Plugin
**Impact**: LIKELY

## Verbatim Release Note

Plugins/message discovery: require `ChannelMessageActionAdapter.describeMessageTool(...)` for shared `message` tool discovery. The legacy `listActions`, `getCapabilities`, and `getToolSchema` adapter methods are removed.
