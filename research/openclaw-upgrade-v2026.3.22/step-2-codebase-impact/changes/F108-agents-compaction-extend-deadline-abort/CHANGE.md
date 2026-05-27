# F108: Agents/compaction: extend run deadline during active compaction; abort on timeout

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/compaction: extend the enclosing run deadline once while compaction is actively in flight, and abort the underlying SDK compaction on timeout/cancel so large-session compactions stop freezing mid-run.
