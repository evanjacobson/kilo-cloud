# F162: Agents: move truncation warnings from system prompt to per-turn body

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/bootstrap warnings: move bootstrap truncation warnings out of the system prompt and into the per-turn prompt body so prompt-cache reuse stays stable when truncation warnings appear or disappear.
