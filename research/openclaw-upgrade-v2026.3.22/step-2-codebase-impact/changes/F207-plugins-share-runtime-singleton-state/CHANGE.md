# F207: Plugins: share plugin-facing infra singleton across duplicate module graphs

**Area**: Plugin
**Impact**: POSSIBLE

## Verbatim Release Note

Plugins/runtime state: share plugin-facing infra singleton state across duplicate module graphs and keep session-binding adapter ownership stable until the active owner unregisters.
