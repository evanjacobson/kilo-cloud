# F188: Plugins: fix RESERVED_COMMANDS TDZ preventing device-pair/phone/talk registration

**Area**: Plugin
**Impact**: CERTAIN

## Verbatim Release Note

Plugins/bundler TDZ: fix `RESERVED_COMMANDS` temporal dead zone error that prevented device-pair, phone-control, and talk-voice plugins from registering when the bundler placed the commands module after call sites in the same output chunk.
