# F208: Discord: keep codex_resume picker callbacks alive across module graphs

**Area**: Channel
**Impact**: POSSIBLE

## Verbatim Release Note

Discord/pickers: keep `/codex_resume --browse-projects` picker callbacks alive in Discord by sharing component callback state across duplicate module graphs, preserving callback fallbacks, and acknowledging matched plugin interactions before dispatch.
