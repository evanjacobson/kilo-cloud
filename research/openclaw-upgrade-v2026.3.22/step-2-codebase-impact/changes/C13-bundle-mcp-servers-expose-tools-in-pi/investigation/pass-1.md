# Investigation: C13 — Make enabled bundle MCP servers expose runnable tools in embedded Pi

## Risk Rating: NONE

## Search Queries Run
- `mcp|mcporter|bundle.*mcp` in controller/src/config-writer.ts (lines 373-449, mcporter config)
- `mcp.servers` in kiloclaw/ (config-writer.ts:379 TODO comment)
- `Pi|embedded.*runner` in kiloclaw/ (no results)

## Files Examined
- `controller/src/config-writer.ts` — MCP config via mcporter.json, not openclaw.json

## Findings
KiloClaw configures MCP servers via mcporter.json (AgentCard, Linear), not through OpenClaw's bundled MCP system. The change to expose bundle MCP server tools in embedded Pi affects bundle-discovered MCP servers (from C5's Codex/Claude/Cursor bundle discovery). Since KiloClaw doesn't pre-install bundles and MCP servers are configured via mcporter, this is not relevant.

## Required Actions
None.
