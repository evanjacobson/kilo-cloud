# Investigation: B12 — Treat time as transparent dispatch wrapper in exec allowlist

## Risk Rating: NONE

## Search Queries Run
- `time.*wrapper|transparent.*dispatch` in kiloclaw/ (no results)
- `exec.*allowlist|safe.*bin` in kiloclaw/ (no custom allowlist config)
- `tools.exec` in controller/src/config-writer.ts (lines 210-214)

## Files Examined
- `controller/src/config-writer.ts` — exec config

## Findings
KiloClaw uses `exec.security=allowlist` with `ask=on-miss`. The change treats `time` as a transparent wrapper, meaning `time make build` evaluates `make`'s allowlist status, not `time`'s. This is a semantic improvement that makes the allowlist more intuitive. No KiloClaw-specific config needed.

## Required Actions
None.
