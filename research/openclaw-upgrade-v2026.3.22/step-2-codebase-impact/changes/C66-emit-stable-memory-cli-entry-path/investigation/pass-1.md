# Investigation: C66 — Emit dist/cli/memory-cli.js as stable core entry for memory_search loading

## Risk Rating: NONE

## Search Queries Run
- `memory.*search|memory.*cli|hashed.*bundle` in kiloclaw/ (no results)

## Findings
Changes how `memory_search` tool loads at runtime, using a stable entry path instead of hashed bundle names. This is an internal build/loading change within OpenClaw. KiloClaw doesn't reference any specific OpenClaw bundle paths.

## Required Actions
None.
