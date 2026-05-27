# F95: Gateway/restart: defer externally signaled restarts through idle drain

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/restart: defer externally signaled unmanaged restarts through the in-process idle drain, and preserve the restored subagent run as remap fallback during orphan recovery so resumed sessions do not duplicate work.
