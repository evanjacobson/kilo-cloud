# F135: Gateway/config: stop treating implicit memory slot as required explicit plugin

**Area**: Gateway
**Impact**: CERTAIN

## Verbatim Release Note

Gateway/config validation: stop treating the implicit default memory slot as a required explicit plugin config, so startup no longer fails with `plugins.slots.memory: plugin not found: memory-core` when `memory-core` was only inferred.
