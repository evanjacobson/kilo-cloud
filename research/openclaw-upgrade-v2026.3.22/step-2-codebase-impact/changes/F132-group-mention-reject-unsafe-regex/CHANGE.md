# F132: Group mention: reject invalid/unsafe nested-repetition mentionPatterns; cache regex

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Group mention gating: reject invalid and unsafe nested-repetition `mentionPatterns`, reuse the shared safe config-regex compiler across mention stripping and detection, and cache strip-time regex compilation so noisy groups avoid repeated recompiles.
