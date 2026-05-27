# F11: Gateway/startup: load channel plugins from compiled dist/extensions instead of recompiling

**Area**: Gateway
**Impact**: LIKELY

## Verbatim Release Note

Gateway/startup: load bundled channel plugins from compiled `dist/extensions` entries in built installs, so gateway boot no longer recompiles bundled extension TypeScript on every startup and WhatsApp-class cold starts drop back to seconds instead of tens of seconds or worse.
