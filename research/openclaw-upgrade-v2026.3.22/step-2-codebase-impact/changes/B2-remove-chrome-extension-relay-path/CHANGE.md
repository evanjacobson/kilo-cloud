# B2: Remove legacy Chrome extension relay path, driver extension, browser.relayBindHost; doctor --fix migrates

**Area**: Browser
**Impact**: LIKELY

## Verbatim Release Note

Browser/Chrome MCP: remove the legacy Chrome extension relay path, bundled extension assets, `driver: "extension"`, and `browser.relayBindHost`. Run `openclaw doctor --fix` to migrate host-local browser config to `existing-session` / `user`; Docker, headless, sandbox, and remote browser flows still use raw CDP.
