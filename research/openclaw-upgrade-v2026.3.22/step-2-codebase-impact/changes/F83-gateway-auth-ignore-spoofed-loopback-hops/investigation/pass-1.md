# Investigation: F83 — Gateway/auth: ignore spoofed loopback hops; block device approvals requesting scopes above caller

## Risk Rating: NONE

## Search Queries Run
- `loopback|spoofed|scope.*block` in kiloclaw/ (no results)
- `AUTO_APPROVE_DEVICES` in kiloclaw/ (env.ts:209)

## Findings
KiloClaw uses `AUTO_APPROVE_DEVICES=true` and gateway auth with token. The loopback hop spoofing fix and scope blocking are security hardening within the gateway auth layer. Since KiloClaw's controller connects to the gateway on loopback with a valid token, this doesn't affect normal operation.

## Required Actions
None.
