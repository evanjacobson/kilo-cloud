# F144: Agents/usage: stop forcing supportsUsageInStreaming false on compat providers

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Agents/usage tracking: stop forcing `supportsUsageInStreaming: false` on non-native OpenAI-completions providers so compatible backends report token usage and cost again instead of showing all zeros.
