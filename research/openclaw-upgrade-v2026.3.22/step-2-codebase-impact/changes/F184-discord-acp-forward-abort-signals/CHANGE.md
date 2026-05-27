# F184: Discord/ACP: forward worker abort signals into ACP turns for timeouts

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Discord/ACP: forward worker abort signals into ACP turns so timed-out Discord jobs cancel the running turn instead of silently leaving the bound ACP session working in the background.
