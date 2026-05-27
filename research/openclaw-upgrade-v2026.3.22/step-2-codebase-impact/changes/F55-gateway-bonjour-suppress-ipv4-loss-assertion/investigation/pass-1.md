# Investigation: F55 — Gateway/bonjour: suppress @homebridge/ciao IPv4-loss assertion

## Risk Rating: NONE

## Search Queries Run
- `bonjour|ciao|homebridge` in kiloclaw/ (no results)

## Findings
KiloClaw runs on Fly.io VMs where network interface churn can occur. This fix suppresses an assertion failure in the Bonjour library when IPv4 interfaces are briefly lost. While relevant to KiloClaw's environment, the fix is entirely within OpenClaw and prevents a crash. Beneficial fix.

## Required Actions
None.
