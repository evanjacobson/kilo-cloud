# F44: ACP/gateway: use direct Telegram/Discord helpers; prepend Node bin to PATH

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

ACP/gateway startup: use direct Telegram and Discord startup/status helpers instead of routing probes through the plugin runtime, and prepend the selected daemon Node bin dir to service PATH so plugin-local installs can still find `npm` and `pnpm`.
