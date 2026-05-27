# Log Message Analysis: [xai-auth] bootstrap config fallback: no config-backed key found

Generated: 2026-04-03
Triggered by: message observed on first provisioning of a 2026.3.28 instance

---

## The Message

```
[agents/model-providers] [xai-auth] bootstrap config fallback: no config-backed key found
```

---

## Investigation

### Source in openclaw 2026.3.28 dist

File: `package/dist/auth-profiles-B5ypC5S-.js`

```js
function shouldTraceProviderAuth(provider) {
  return provider.trim().toLowerCase() === "xai";
}

function resolveConfigBackedProviderAuth(params) {
  const apiKey = (resolveProviderSyntheticAuthWithPlugin({...}) ??
                  resolveXaiConfigFallbackAuth(params))?.apiKey?.trim();
  if (!apiKey) {
    if (shouldTraceProviderAuth(params.provider))
      log$39.info("[xai-auth] bootstrap config fallback: no config-backed key found");
    return;
  }
  ...
}

function resolveXaiConfigFallbackAuth(params) {
  if (params.provider.trim().toLowerCase() !== "xai") return;
  if ((params.config?.plugins?.entries?.xai)?.enabled === false) return;
  const pluginApiKey = normalizeOptionalSecretInput(
    resolveProviderWebSearchPluginConfig(params.config, "xai")?.apiKey
  );
  if (pluginApiKey) return { apiKey: pluginApiKey, ... };
  // returns undefined if no key found
}
```

### What triggers it

`shouldTraceProviderAuth` is hardcoded to return `true` only for `"xai"`. This is
xAI-specific diagnostic tracing, not a general error pattern.

The call chain at gateway startup:
1. openclaw bootstraps all providers, including the bundled xAI provider
2. For xAI, `createProviderAuthResolver` is called:
   - Checks auth profiles (no xAI credentials stored) → no match
   - Checks env vars (no `XAI_API_KEY` injected by KiloClaw) → no match
   - Falls back to `resolveConfigBackedProviderAuth`
3. `resolveXaiConfigFallbackAuth` runs:
   - `plugins.entries.xai.enabled === false`? No — KiloClaw doesn't set this explicitly,
     so the check passes and resolution continues
   - `plugins.entries.xai.config.webSearch.apiKey`? Not set → returns undefined
4. No key found → `log.info(...)` fires → provider set to `mode: "none"`

### Why it's new in 2026.3.28

Not present on 2026.3.24. Changelog entry #3 (PR #56048): "xAI/tools: move the bundled
xAI provider to the Responses API, add first-class `x_search`, and auto-enable the xAI
plugin from owned web-search and tool config."

With `tools.profile = "full"` (which KiloClaw always sets), openclaw now attempts to
auto-bootstrap the bundled xAI provider at startup. When no key is found, it logs and
moves on.

---

## Verdict: NOT A CONCERN

- Severity: `log.info()` — not warn, not error
- Functional impact: xAI provider set to `mode: "none"` → simply unavailable to users
- KiloClaw impact: none — KiloClaw doesn't configure xAI, correct behavior
- Same message appears in openclaw/openclaw#60466 user's startup logs (unrelated user,
  2026.3.28) — confirms it is a universal startup message when no xAI key is configured

---

## Would This Message Appear on 2026.3.24?

No. The xAI auto-enable behavior was introduced in 2026.3.28 (PR #56048). On 2026.3.24,
the bundled xAI provider exists but is not auto-bootstrapped from tool config. The log
call itself is new in 2026.3.28.
