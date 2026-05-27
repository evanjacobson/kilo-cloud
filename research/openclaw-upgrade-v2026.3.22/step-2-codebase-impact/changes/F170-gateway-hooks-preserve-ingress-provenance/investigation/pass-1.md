# Investigation: F170 — Gateway/hooks: preserve immutable hook ingress provenance across async dispatch
## Risk Rating: NONE

## Search Queries Run
- `hooks` in controller/src/config-writer.ts (lines 309-321)
- `hook.*provenance|ingress` in kiloclaw/ (no results)

## Findings
KiloClaw uses hooks with gmail preset. This fix preserves the hook's ingress provenance (which endpoint received the hook) across async dispatch. Important for correct routing of gmail push notifications. Beneficial fix.
## Required Actions
None.
