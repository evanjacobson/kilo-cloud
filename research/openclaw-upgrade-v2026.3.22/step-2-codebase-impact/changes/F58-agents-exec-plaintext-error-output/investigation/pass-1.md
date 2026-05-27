# Investigation: F58 — Agents/exec: return plain-text error output for timeouts/non-success

## Risk Rating: NONE
## Findings
KiloClaw uses exec with gateway host. This fix improves error messages from raw JSON to plain text for timeouts and non-success exit codes. UX improvement, transparent to KiloClaw.
## Required Actions
None.
