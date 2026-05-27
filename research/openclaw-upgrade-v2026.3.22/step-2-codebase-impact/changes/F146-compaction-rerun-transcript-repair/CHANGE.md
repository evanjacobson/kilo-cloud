# F146: Agents/compaction: rerun transcript repair after session.compact for orphaned blocks

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/compaction: rerun transcript repair after `session.compact()` so orphaned `tool_result` blocks cannot survive compaction and break later Anthropic requests.
