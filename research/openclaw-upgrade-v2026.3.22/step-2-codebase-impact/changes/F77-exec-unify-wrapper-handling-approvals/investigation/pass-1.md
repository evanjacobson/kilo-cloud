# Investigation: F77 — Security/exec: unify transparent dispatch-wrapper handling across resolution and allow-always

## Risk Rating: NONE
## Findings
Related to B12 (time wrapper). Unifies how transparent dispatch wrappers (like `time`) are handled in exec allowlist evaluation. Improves consistency. KiloClaw uses exec with allowlist security — this makes the allowlist behavior more predictable.
## Required Actions
None.
