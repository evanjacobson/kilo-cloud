# Investigation: F46 — Gateway/probe: honor --timeout for local loopback probes

## Risk Rating: NONE

## Search Queries Run
- `probe|loopback.*timeout` in kiloclaw/ (no results)
- `gateway.*mode.*local|bind.*loopback` in controller/src/config-writer.ts (lines 127-128)

## Findings
KiloClaw runs the gateway on loopback. This fix ensures probe timeouts are honored for local probes and clamped to JS-safe bounds. This is a reliability improvement for health checks but is internal to OpenClaw's gateway. KiloClaw's health checks use the controller's `/_kilo/health` endpoint, not OpenClaw's probe mechanism.

## Required Actions
None.
