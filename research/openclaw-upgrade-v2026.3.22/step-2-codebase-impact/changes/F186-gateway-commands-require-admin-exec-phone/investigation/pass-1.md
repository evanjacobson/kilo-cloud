# Investigation: F186 — Gateway/commands: require operator.admin for exec/phone mutation
## Risk Rating: NONE

## Search Queries Run
- `operator.*admin|exec.*mutation|phone.*mutation` in kiloclaw/ (no results)

## Findings
Requires admin scope for exec and phone mutation commands in the gateway. KiloClaw's auto-approved devices get full access. The admin scope requirement affects interactive command users in the Control UI. Since KiloClaw uses token-based auth for all controller-to-gateway communication, this doesn't affect automated operations.
## Required Actions
None.
