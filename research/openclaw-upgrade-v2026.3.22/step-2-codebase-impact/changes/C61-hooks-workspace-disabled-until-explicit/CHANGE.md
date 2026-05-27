# C61: Hooks: keep repo-local workspace hooks disabled until explicitly enabled; block shadowing

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Hooks/workspace: keep repo-local `<workspace>/hooks` disabled until explicitly enabled, block workspace hook name collisions from shadowing bundled/managed/plugin hooks, and treat `hooks.internal.load.extraDirs` as trusted managed hook sources.
