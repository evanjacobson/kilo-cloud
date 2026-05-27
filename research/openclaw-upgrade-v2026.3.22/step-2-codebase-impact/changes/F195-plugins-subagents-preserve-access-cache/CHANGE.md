# F195: Plugins/subagents: preserve gateway plugin subagent access across loader split

**Area**: Plugin
**Impact**: POSSIBLE

## Verbatim Release Note

Plugins/subagents: preserve gateway-owned plugin subagent access across runtime, tool, and embedded-runner load paths so gateway plugin tools and context engines can still spawn and manage subagents after the loader cache split.
