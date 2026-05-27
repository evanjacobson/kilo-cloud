# C66: Emit dist/cli/memory-cli.js as stable entry so memory_search no longer needs hashed names

**Area**: Build
**Impact**: POSSIBLE

## Verbatim Release Note

Build/memory tools: emit `dist/cli/memory-cli.js` as a stable core entry so runtime `memory_search` loading no longer depends on hashed `memory-cli-*` bundle names.
