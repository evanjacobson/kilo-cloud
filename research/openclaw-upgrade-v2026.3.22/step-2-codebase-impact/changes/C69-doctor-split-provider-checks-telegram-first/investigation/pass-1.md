# Investigation: C69 — Doctor: split provider checks into providers/* by extracting Telegram first-run warnings

## Risk Rating: NONE

## Search Queries Run
- `openclaw doctor` in controller/src/bootstrap.ts (line 393)
- `doctor.*provider|provider.*check` in kiloclaw/ (no results)

## Findings
KiloClaw runs `openclaw doctor --fix` on subsequent boots. This refactor splits doctor provider checks into separate modules, extracting Telegram first-run warnings. The refactored checks should produce identical behavior — this is a code organization change within OpenClaw, not a behavioral change.

## Required Actions
None.
