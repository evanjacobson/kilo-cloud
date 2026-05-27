# F46: Gateway/probe: honor --timeout for local loopback probes; clamp to JS-safe bounds

**Area**: Gateway
**Impact**: POSSIBLE

## Verbatim Release Note

Gateway/probe: honor caller `--timeout` for active local loopback probes in `gateway status`, keep inactive remote-mode loopback probes fast, and clamp probe timers to JS-safe bounds so slow local/container gateways stop reporting false timeouts.
