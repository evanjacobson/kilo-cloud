# Investigation: F44 — ACP/gateway startup: use direct Telegram/Discord helpers; prepend Node bin to service PATH

## Risk Rating: NONE
## Findings
Internal refactoring of ACP gateway startup to use direct helpers for Telegram/Discord instead of intermediate abstractions. Also prepends Node bin to service PATH. KiloClaw's gateway startup is managed by the controller, not ACP. Transparent change.
## Required Actions
None.
