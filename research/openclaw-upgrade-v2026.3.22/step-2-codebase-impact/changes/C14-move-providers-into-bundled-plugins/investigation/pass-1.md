# Investigation: C14 — Move OpenRouter, GitHub Copilot, OpenAI Codex provider/runtime logic into bundled plugins

## Risk Rating: NONE

## Search Queries Run
- `openrouter|copilot|codex` in kiloclaw/ (no provider configuration)
- `models.providers` in controller/src/config-writer.ts (lines 151-180, only kilocode provider)

## Files Examined
- `controller/src/config-writer.ts` — only configures kilocode provider (and removes stale kilocode config)

## Findings
KiloClaw only configures the kilocode provider. It does NOT configure OpenRouter, GitHub Copilot, or OpenAI Codex providers. The internal restructuring of these providers into bundled plugins is transparent to KiloClaw. Users who manually add these providers via the Control UI config editor would see them work through the new plugin system instead of the old built-in path, but the behavior should be identical.

## Required Actions
None.
