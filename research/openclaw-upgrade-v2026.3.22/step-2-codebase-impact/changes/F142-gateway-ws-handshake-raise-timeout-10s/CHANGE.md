# F142: Gateway/WS: raise pre-auth handshake timeout to 10s; add override env

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/WS handshake: raise the default pre-auth handshake timeout to 10 seconds and add `OPENCLAW_HANDSHAKE_TIMEOUT_MS` as a runtime override so busy local gateways stop dropping healthy CLI connections at 3 seconds.
