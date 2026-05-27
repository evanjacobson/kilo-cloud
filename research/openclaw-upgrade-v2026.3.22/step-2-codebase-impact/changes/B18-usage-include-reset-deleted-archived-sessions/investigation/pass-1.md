# Investigation: B18 — Include reset/deleted/archived session transcripts in usage totals

## Risk Rating: NONE

## Search Queries Run
- `usage|session.*total|transcript` in kiloclaw/controller/ (no usage-related code)
- `Control UI|dashboard` in kiloclaw/ (TOOLS.md, docs only)

## Files Examined
- `controller/src/config-writer.ts` — no usage config
- `.dev.vars.example` — no usage-related vars

## Findings
KiloClaw instances expose usage views through the Control UI (OpenClaw's built-in web interface). The change to include reset/deleted/archived sessions in usage totals is entirely within OpenClaw's gateway and Control UI. KiloClaw doesn't intercept or modify usage data. Users will see more comprehensive usage totals — a positive change.

## Required Actions
None. Transparent data completeness improvement.
