# Investigation: C8 — Add per-agent thinking/reasoning/fast defaults and auto-revert disallowed model overrides

## Risk Rating: NONE

## Search Queries Run
- `thinking|reasoning|fast.*default|auto.*revert` in kiloclaw/controller/ (no results)
- `agents.defaults` in controller/src/config-writer.ts (lines 185-197)

## Files Examined
- `controller/src/config-writer.ts` — sets agents.defaults.model.primary only

## Findings
KiloClaw only configures `agents.defaults.model.primary` via `KILOCODE_DEFAULT_MODEL`. It doesn't set thinking/reasoning/fast model defaults. The new per-agent defaults and auto-revert for disallowed models are internal to OpenClaw's model selection logic. Since KiloClaw uses the kilocode provider, model overrides are managed by the provider's catalog, not local config.

## Required Actions
None.
