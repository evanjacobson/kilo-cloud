# C69: Start splitting doctor provider checks into providers/ by extracting Telegram first

**Area**: Doctor
**Impact**: POSSIBLE

## Verbatim Release Note

Doctor/refactor: start splitting doctor provider checks into `src/commands/doctor/providers/*` by extracting Telegram first-run and group allowlist warnings into a provider-specific module, keeping the current setup guidance and warning behavior intact.
