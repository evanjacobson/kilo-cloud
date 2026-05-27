# Log Message Analysis: [kilocode-models] Discovery failed: TimeoutError

Generated: 2026-04-03
Triggered by: message observed on 2026.3.28 instance provisioning

---

## The Message

```
[kilocode-models] Discovery failed: TimeoutError: The operation was aborted due to timeout, using static catalog
```

---

## Investigation

### Source in openclaw 2026.3.28 dist

File: `package/dist/provider-models-Bqn93PlO.js`

```js
const KILOCODE_BASE_URL = "https://api.kilo.ai/api/gateway/";
const KILOCODE_MODELS_URL = `${KILOCODE_BASE_URL}models`;
const DISCOVERY_TIMEOUT_MS = 5e3;

async function discoverKilocodeModels() {
  if (process.env.VITEST) return buildStaticCatalog();
  try {
    const response = await fetch(KILOCODE_MODELS_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(DISCOVERY_TIMEOUT_MS),
    });
    if (!response.ok) {
      log.warn(`Failed to discover models: HTTP ${response.status}, using static catalog`);
      return buildStaticCatalog();
    }
    // ... merge discovered + static catalog
  } catch (error) {
    log.warn(`Discovery failed: ${String(error)}, using static catalog`);
    return buildStaticCatalog();
  }
}
```

### Is this new in 2026.3.28?

**No.** The `discoverKilocodeModels` function is byte-for-byte identical between
2026.3.24 (`provider-models-GbpUTgQg.js`) and 2026.3.28 (`provider-models-Bqn93PlO.js`).
Same 5-second timeout, same URL, same fallback. This is not a regression from the bump.

### Does KILOCODE_API_BASE_URL affect the discovery URL?

No. `KILOCODE_API_BASE_URL` only overrides `models.providers.kilocode.baseUrl` in
`config-writer.ts:179` — used for completions. The discovery URL is hardcoded inside
the openclaw binary and cannot be overridden from KiloClaw's side.

### Does KiloClaw use KILOCODE_MODELS_JSON to bypass discovery?

No. `env.test.ts:108` explicitly asserts:
```ts
expect(result.env.KILOCODE_MODELS_JSON).toBeUndefined();
// comment: "Model catalog is handled natively by OpenClaw's kilocode provider"
```
`KILOCODE_MODELS_JSON` does not appear in the openclaw dist at all — openclaw does not
read it. Discovery via the live endpoint is the only mechanism.

---

## Fallback Behavior

`buildStaticCatalog()` returns:
```js
const KILOCODE_MODEL_CATALOG = [{
  id: "kilo/auto",
  name: "Kilo Auto",
  input: ["text", "image"],
  reasoning: true,
}];
```

The static catalog contains only `kilo/auto`. Completions are **unaffected** —
`KILOCODE_DEFAULT_MODEL` env var still routes correctly to the configured model.
Impact is limited to the model picker UI: if discovery fails on every boot, users
see only `kilo/auto` in the model selector and never see the full model catalog.

---

## Verdict: NOT A CONCERN (but worth monitoring)

- Severity: `log.warn()` — not an error, no crash
- Functional impact: completions still work; model picker shows only `kilo/auto`
- Not a 2026.3.28 regression — identical behavior exists in 2026.3.24
- Root cause likely: `api.kilo.ai/api/gateway/models` taking >5s from Fly machines,
  possibly on cold start before network is fully ready

If firing consistently on all instances: investigate latency from Fly `iad` region
to `api.kilo.ai/api/gateway/models`. The fix would be on the KiloCode API side
(ensure the endpoint responds within 5 seconds from Fly machines).
