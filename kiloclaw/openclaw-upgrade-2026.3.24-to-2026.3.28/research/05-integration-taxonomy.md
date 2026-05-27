# KiloClaw Integration Taxonomy

Generated: 2026-04-03
Context: Classifying all settings-page integrations by delivery path to identify
which require manual verification after each openclaw version bump.

Source: `src/app/(app)/claw/components/SettingsTab.tsx`,
        `src/app/(app)/claw/components/WebhookIntegrationSection.tsx`,
        `kiloclaw/packages/secret-catalog/src/catalog.ts`

---

## Category A: Standard (env var → tool/MCP only)

These integrations deliver a credential as an environment variable to the Fly machine.
The agent uses the credential to call a CLI tool or MCP server. Changes to openclaw's
channel/plugin system do not affect these paths.

| Integration | Catalog ID | Env Var(s) | Delivery |
|---|---|---|---|
| Linear | `linear` | `LINEAR_API_KEY` | Linear MCP |
| GitHub | `github` | `GITHUB_USERNAME`, `GITHUB_EMAIL`, `GITHUB_TOKEN` | `gh` CLI / git |
| Brave Search | `brave-search` | `BRAVE_API_KEY` | web search tool skill |
| AgentCard | `agentcard` | `AGENTCARD_API_KEY` | tool (beta) |
| 1Password | `onepassword` | `OP_SERVICE_ACCOUNT_TOKEN` | `op` CLI |
| Custom Secrets | N/A | arbitrary | env vars only |

**Brave Search note:** Despite being Category A, has an independent KiloClaw bug
(cloud-bcv): `BRAVE_API_KEY` is delivered to the machine but `config-writer.ts` never
writes it into `skills.entries.brave-search.apiKey` in `openclaw.json`. OpenClaw
sees no Brave skill and uses DuckDuckGo regardless. See `BRAVE_SEARCH_NOTE.md`.

---

## Category B: Unique (live connections / plugin system / custom workers)

These integrations have non-trivial delivery paths that require manual verification
after every openclaw version bump.

### 1. Stream Chat (`@wunderchat/openclaw-channel-streamchat` plugin)

**Role:** Primary chat channel for every KiloClaw instance.

**Also carries:** Settings-page webhook triggers (`targetType=kiloclaw_chat`) and
scheduled cron triggers (up to 5 per instance, configured in `WebhookIntegrationSection`).

**Delivery path:**
```
External event / cron
  → cloudflare-webhook-agent-ingest
  → CF Queue
  → processKiloclawChatMessage()
  → POST /api/platform/send-chat-message
  → Stream Chat API (sendMessage in stream-chat/client.ts)
  → @wunderchat/openclaw-channel-streamchat plugin (on openclaw gateway)
  → agent session
```

**Risk surface:** plugin SDK changes, channel adapter interface changes,
`inbound_claim` hook metadata changes, outbound delivery system changes.

**Webhook/scheduled prompt templates:** plain text interpolation only
(`{{bodyJson}}`, `{{scheduledTime}}`, etc.) — no structured JSON envelopes generated.

**Session JWT for webhook trigger:** generated server-side by `getGoogleSetupCommand`
equivalent — the settings UI embeds it in the displayed command; it is not obtained manually.

### 2. Gmail / Google Account

**Role:** Gmail notification-triggered agent sessions. Entirely separate from Stream Chat.

**Setup:** Docker image (`ghcr.io/kilo-org/google-setup:latest`) run locally by user.
Completes OAuth flow, uploads encrypted gog credentials tarball to KiloClaw via a
short-lived JWT. The settings UI generates the full docker command with the token
pre-embedded (server-side via `getGoogleSetupCommand` tRPC procedure, 1-hour expiry).

**Delivery path:**
```
Google Pub/Sub push
  → cloudflare-gmail-push worker (OIDC-validated, idempotency DO)
  → CF Queue (exponential backoff, max 6 retries)
  → checks machine status + fetches gateway token
  → POST https://{flyApp}.fly.dev/_kilo/gmail-pubsub (Bearer token)
  → controller/src/routes/gmail-push.ts (proxies with x-gog-token)
  → gog process on port 3002 (gmail watch serve)
  → gog POSTs to http://127.0.0.1:3001/hooks/gmail (openclaw gateway HTTP hook endpoint)
  → openclaw gateway authenticates via hooks.token + gmail preset
  → agent session
```

**Boot credential pipeline:**
```
KILOCLAW_GOG_CONFIG_TARBALL (AES-256-GCM encrypted in Fly env)
  → gog-credentials.ts extracts to /root/.config/gogcli/
  → sets GOG_KEYRING_BACKEND=file, GOG_KEYRING_PASSWORD=kiloclaw, GOG_ACCOUNT=<email>
  → patches historyId from DO if newer than file value
```

**openclaw config written:**
```json
{
  "hooks": {
    "enabled": true,
    "token": "<KILOCLAW_HOOKS_TOKEN>",
    "presets": ["gmail"]
  }
}
```

**Watch renewal:** `gmail-watch-renewal.ts` runs `gog gmail watch renew` on a timer
(Google watches expire after ~7 days).

**gog session token:** A randomly-generated 32-byte hex token (`KILOCLAW_HOOKS_TOKEN`),
generated fresh at each boot in `bootstrap.ts`. Passed to gog as `--hook-token` and
written to `hooks.token` in `openclaw.json`.

**Does NOT go through:** Stream Chat, any openclaw channel plugin, or the heartbeat
scheduler. Event-driven via HTTP hook.

**Local dev:** See `kiloclaw/google-setup/README.md` and `cloudflare-gmail-push/README.md`.
Requires `--worker-url=http://localhost:8795` flag and optionally a `cloudflared` tunnel
for the full Pub/Sub path. Session JWT comes from the Settings UI (copy the displayed
docker command).

### 3. Telegram / Discord / Slack

**Role:** Messaging channels managed by openclaw's bundled channel plugins.

**Delivery path:** Configured via `channels.*` in `openclaw.json` (config-writer.ts).
Channel tokens delivered as env vars, written into config. Managed entirely by
openclaw's own channel plugin lifecycle.

**Risk surface:** Direct — any openclaw change touching channel plugin interfaces,
`channels.*` config schema, or channel adapter lifecycles affects these.

**Note on Discord:** KiloClaw writes `channels.discord.token` (NOT `channels.discord.botToken`
which would be wrong). Verify this key name on every upgrade.

---

## Summary: What to Manually Verify After Each Upgrade

1. **Stream Chat** — send a test message via the settings-page webhook; confirm agent
   responds in the KiloClaw chat UI.
2. **Gmail** — trigger a Gmail push notification; confirm agent session fires and
   processes the email.
3. **Telegram / Discord / Slack** — spot-check at least one channel message round-trip
   per channel that users have configured.

Category A integrations (Linear, GitHub, Brave Search, AgentCard, 1Password) do not
require channel-level verification — their behavior is determined by the tool/MCP
implementations, not openclaw version.
