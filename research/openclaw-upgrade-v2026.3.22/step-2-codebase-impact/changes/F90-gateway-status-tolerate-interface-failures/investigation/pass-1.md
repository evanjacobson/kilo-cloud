# Investigation: F90 — Gateway/status: tolerate network interface discovery failures

## Risk Rating: NONE
## Findings
KiloClaw runs on Fly.io VMs where network interface enumeration can fail. This fix tolerates those failures in status/onboarding/self-presence. Beneficial resilience improvement.
## Required Actions
None.
