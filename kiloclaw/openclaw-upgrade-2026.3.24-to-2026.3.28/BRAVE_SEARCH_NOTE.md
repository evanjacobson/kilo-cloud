# Note: Brave Search API Key Never Wired into openclaw.json

**Date:** 2026-04-03
**Discovered during:** openclaw 2026.3.24 → 2026.3.28 upgrade investigation (active bug triage)
**Related upstream issue:** openclaw/openclaw#60194 (Brave Search always falls back to DuckDuckGo)
**Classification:** KiloClaw-side bug — independent of upstream openclaw#60194

---

## Summary

Users who configure a Brave Search API key through the KiloClaw UI always receive
DuckDuckGo search results. Their API key is transported to the Fly machine as the
`BRAVE_API_KEY` env var but is never written into `skills.entries.brave-search.apiKey`
in `openclaw.json`. OpenClaw therefore sees no Brave skill configuration and falls
back to DuckDuckGo unconditionally.

This is a KiloClaw config-writer gap. It exists regardless of whether openclaw
upstream bug #60194 is real.

---

## Investigation Trail

### How the bug was found

openclaw/openclaw#60194 was filed against openclaw 2026.3.28: a user reported that
Brave Search was always ignored despite a valid API key in openclaw.json. The upstream
report was classified as QUESTIONABLE (thin reproduction steps, likely misconfiguration).

During active-bug impact analysis for the 2026.3.24→2026.3.28 upgrade, an agent
investigated whether KiloClaw's infrastructure was affected. The investigation
uncovered that the problem is real for KiloClaw users — but the root cause is in
KiloClaw's config pipeline, not in openclaw itself.

### What the agent found

**`kiloclaw/packages/secret-catalog/src/catalog.ts` (lines 180–199)**

The `brave-search` entry is defined as a first-class user-configurable secret:

```ts
{
  id: 'brave-search',
  label: 'Brave Search',
  category: 'tool',
  envVar: 'BRAVE_API_KEY',
  // ...
}
```

When a user saves their Brave API key in the KiloClaw settings UI, it is stored in
the Instance DO's `encryptedSecrets` and transported to the Fly machine as
`BRAVE_API_KEY` (after AES-256-GCM decryption at boot). The key arrives in the
machine's process environment.

**`kiloclaw/controller/src/config-writer.ts`**

`generateBaseConfig` never reads `BRAVE_API_KEY` from the environment and never writes
`skills.entries.brave-search.apiKey` (or `skills.entries.brave-search.enabled`) into
`openclaw.json`. The `skills` namespace is entirely absent from the config-writer.

OpenClaw therefore starts with no Brave skill configuration. It falls back to
DuckDuckGo regardless of what the user has provided.

**`kiloclaw/packages/secret-catalog/src/catalog.ts` (lines 455–456)**

`ALLOWED_CONFIG_PATH_PATTERNS` includes `'skills.entries.*.apiKey'`, so the mechanism
exists to wire a secret directly into a skills entry via `configPath`. The catalog's
`brave-search` entry does not use it.

**`kiloclaw/src/gateway/env.ts`**

`BRAVE_API_KEY` reaches the machine in the `sensitive` bucket of `buildEnvVars` (via
`ALL_SECRET_ENV_VARS` → `SENSITIVE_KEYS`). It is present as a plaintext env var after
bootstrap decryption. The gap is entirely in `config-writer.ts`.

---

## Root Cause

`generateBaseConfig` in `config-writer.ts` writes channel tokens (Telegram, Discord,
Slack, Stream Chat) by reading their respective env vars and patching the corresponding
`channels.*` config keys. No equivalent code exists for web search skills. `BRAVE_API_KEY`
is delivered but never consumed by the config-writer.

---

## Proposed Fix

Two equivalent options:

**Option A — Add `configPath` to the catalog entry**

In `kiloclaw/packages/secret-catalog/src/catalog.ts`, update the `brave-search` entry:

```ts
{
  id: 'brave-search',
  label: 'Brave Search',
  category: 'tool',
  envVar: 'BRAVE_API_KEY',
  configPath: 'skills.entries.brave-search.apiKey',   // add this
}
```

The existing `KILOCLAW_SECRET_CONFIG_PATHS` mechanism in `config-writer.ts`
(lines 355–368) will then automatically write the key into `openclaw.json` at boot
via `setNestedValue(config, 'skills.entries.brave-search.apiKey', value)`.

**Option B — Explicit handling in `generateBaseConfig`**

In `config-writer.ts`, add a block analogous to the channel token writes:

```ts
if (env.BRAVE_API_KEY) {
  config.skills = config.skills ?? {};
  config.skills.entries = config.skills.entries ?? {};
  config.skills.entries['brave-search'] = {
    ...config.skills.entries['brave-search'],
    apiKey: env.BRAVE_API_KEY,
  };
}
```

Option A is preferred — it is consistent with how other user secrets flow through
the config pipeline and requires no changes to `config-writer.ts`.

---

## Impact

- **Affected:** All KiloClaw users who have configured a Brave Search API key
- **Symptom:** `web_search` tool always returns DuckDuckGo results; Brave API key
  is silently unused
- **Severity:** Medium — Brave Search is a paid product; users paying for API access
  are not getting the service they configured
- **Workaround:** None available to users without KiloClaw code changes

---

## Relationship to Upstream openclaw#60194

The upstream bug report describes the same user-facing symptom (Brave Search ignored,
DuckDuckGo used instead) but attributes it to an openclaw configuration priority bug.
That may or may not be true for vanilla openclaw installations. For KiloClaw, the
cause is definitively in KiloClaw's config-writer — the key is never written to
`openclaw.json` in the first place, so openclaw has nothing to act on. Fixing
KiloClaw's config-writer will resolve the symptom for KiloClaw users regardless of
whether upstream #60194 is ever addressed.
