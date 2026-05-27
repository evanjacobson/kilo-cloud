# Investigation: F102 — Gateway/config views: strip embedded credentials from URL-based endpoint fields

## Risk Rating: NONE
## Findings
Security improvement: strips credentials from URLs in config views. KiloClaw exposes config via `/_kilo/config/read`. The gateway's own config views (separate from KiloClaw's controller routes) will strip credentials. Beneficial.
## Required Actions
None.
