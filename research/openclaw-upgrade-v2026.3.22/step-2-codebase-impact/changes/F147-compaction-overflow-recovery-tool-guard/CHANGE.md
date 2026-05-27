# F147: Agents/compaction: trigger overflow recovery from tool-result guard post-compaction

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/compaction: trigger overflow recovery from the tool-result guard once post-compaction context still exceeds the safe threshold, so long tool loops compact before the next model call hard-fails.
