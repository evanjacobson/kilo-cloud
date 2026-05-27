# F40: Control UI: preserve provider prefix when switching models from chat dropdown

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Control UI/model switching: preserve the selected provider prefix when switching models from the chat dropdown, so multi-provider setups no longer send `anthropic/gpt-5.2`-style mismatches when the user picked `openai/gpt-5.2`.
