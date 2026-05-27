# Investigation: C65 — Scope message SecretRef resolution; harden doctor/status paths

## Risk Rating: NONE

## Search Queries Run
- `SecretRef|doctor.*status` in kiloclaw/ (no SecretRef usage)
- `openclaw doctor` in controller/src/bootstrap.ts (line 393)

## Findings
KiloClaw runs `openclaw doctor --fix` on boot but doesn't use SecretRefs. The hardening of doctor/status paths is internal to OpenClaw's diagnostic flow. The doctor command's behavior on KiloClaw instances is unchanged.

## Required Actions
None.
