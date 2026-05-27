# Investigation: F132 — Group mention gating: reject invalid/unsafe nested-repetition mentionPatterns
## Risk Rating: NONE
## Findings
Security hardening for mention patterns. KiloClaw instances could have groups but don't set custom mentionPatterns. The validation prevents ReDoS via malicious patterns. Beneficial security fix.
## Required Actions
None.
