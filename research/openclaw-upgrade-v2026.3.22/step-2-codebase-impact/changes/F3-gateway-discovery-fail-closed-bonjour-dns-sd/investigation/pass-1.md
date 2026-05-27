# Investigation: F3 — Gateway/discovery: fail closed on unresolved Bonjour/DNS-SD endpoints

## Risk Rating: NONE

## Search Queries Run
- `bonjour|dns-sd|discovery` in kiloclaw/ (no results)
- `gateway.*mode|local` in controller/src/config-writer.ts (line 127: mode=local)

## Findings
KiloClaw runs the gateway in `local` mode with `loopback` binding. Bonjour/DNS-SD discovery is used for remote gateway discovery, which is not relevant to KiloClaw's loopback configuration. The fail-closed behavior on unresolved endpoints only affects discovery flows that KiloClaw doesn't use.

## Required Actions
None.
