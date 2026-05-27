# Investigation: F104 — ACP: require admin scope for mutating internal actions

## Risk Rating: NONE

## Search Queries Run
- `admin.*scope|ACP|mutating` in kiloclaw/ (no ACP scope configuration)
- `AUTO_APPROVE_DEVICES` in kiloclaw/ (env.ts:209)

## Findings
ACP (Agent Control Protocol) admin scope requirements. KiloClaw auto-approves devices and uses token-based auth. The admin scope requirement for mutating actions is within OpenClaw's ACP layer and doesn't affect KiloClaw's controller-to-gateway communication.

## Required Actions
None.
