# Gmail Integration Risk Assessment: openclaw 2026.3.24 → 2026.3.28

Generated: 2026-04-03
Method: 4 parallel investigator agents, one per subsystem

---

## Part 1: gog → openclaw Session Trigger Mechanism

**Investigator focus:** How does gog trigger an openclaw agent session, and does
anything in 2026.3.28 affect that mechanism?

### Finding: HTTP POST to /hooks/gmail

The trigger mechanism is NOT a CLI call, NOT a heartbeat — it is an HTTP webhook:

```
gog gmail watch serve \
  --account <KILOCLAW_GOOGLE_ACCOUNT_EMAIL> \
  --bind 127.0.0.1 \
  --port 3002 \
  --path /gmail-pubsub \
  --token <OPENCLAW_GATEWAY_TOKEN>        # authenticates requests TO gog's port 3002
  --hook-url http://127.0.0.1:3001/hooks/gmail   # openclaw gateway HTTP hook endpoint
  --hook-token <KILOCLAW_HOOKS_TOKEN>     # authenticates gog's POST to openclaw
  --include-body \
  --max-bytes 20000
```

`KILOCLAW_HOOKS_TOKEN` is a randomly-generated 32-byte hex token generated fresh at
each boot by `generateHooksToken()` in `bootstrap.ts`. It is passed to both gog
(`--hook-token`) and written into `openclaw.json` (`hooks.token`).

`openclaw.json` config written by `config-writer.ts`:
```json
{
  "hooks": {
    "enabled": true,
    "token": "<KILOCLAW_HOOKS_TOKEN>",
    "presets": ["gmail"]
  }
}
```

When a Gmail push arrives, gog processes it and POSTs to `http://127.0.0.1:3001/hooks/gmail`.
The openclaw gateway authenticates via `hooks.token`, routes through the `gmail` preset,
and creates an agent session.

### 2026.3.28 changelog scan

Nothing in any of the 120 changelog entries touches:
- `hooks.enabled`, `hooks.token`, `hooks.presets`
- The `/hooks/gmail` endpoint
- The `gmail` hook preset implementation
- `openclaw gateway` CLI flags used by KiloClaw

IMPACT_REPORT Touchpoint 2 confirms: all gateway CLI flags unchanged. Touchpoint 7
confirms: no new/removed env vars.

### Verdict: NOT AFFECTED

---

## Part 2: cloudflare-gmail-push Worker + Platform Routes

**Investigator focus:** Does any 2026.3.28 change affect the push worker's calls to
KiloClaw platform APIs or the `/_kilo/gmail-pubsub` controller route?

### Platform routes called by cloudflare-gmail-push consumer

| Route | DO method | Returns | Changed? |
|---|---|---|---|
| `GET /api/platform/status?userId=...` | `stub.getStatus()` | machine status + gmailNotificationsEnabled | No — pure KiloClaw DO code |
| `GET /api/platform/gateway-token?userId=...` | `stub.getStatus()` + `deriveGatewayToken()` | `{ gatewayToken: string }` | No — pure HMAC-SHA256 |
| `POST /api/platform/gmail-history-id` | `stub.updateGmailHistoryId(historyId)` | `{ ok: true }` | No — simple DO write |
| `GET /api/platform/gmail-oidc-email?userId=...` | `stub.getGmailOidcEmail()` | `{ gmailPushOidcEmail: string | null }` | No — DO state read |

All four routes are Cloudflare Worker code — no openclaw binary involvement.

### Gateway token auth on `/_kilo/gmail-pubsub`

Derivation: `HMAC-SHA256(sandboxId, GATEWAY_TOKEN_SECRET)` in KiloClaw's own
`gateway-token.ts`. Validation: `timingSafeTokenEqual(token, env.OPENCLAW_GATEWAY_TOKEN)`
in the controller. Both sides are KiloClaw code, unchanged by openclaw bump.

### `/_kilo/gmail-pubsub` controller route

`controller/src/routes/gmail-push.ts` validates Bearer token, checks gog supervisor
state, proxies raw body to `http://127.0.0.1:3002/gmail-pubsub` with `x-gog-token`.
This is KiloClaw controller code (compiled into Docker image) — unchanged by openclaw bump.

### Verdict: NOT AFFECTED

---

## Part 3: google-setup Docker Image + Credential Pipeline

**Investigator focus:** Does 2026.3.28 affect the OAuth setup flow or the boot-time
credential extraction?

### Full credential pipeline

```
google-setup Docker image (run locally by user)
  → OAuth flow (device code)
  → tar ~/.config/gogcli/ → base64-encode
  → encrypt with KiloClaw worker RSA public key (EncryptedEnvelope)
  → POST to KiloClaw worker as GoogleCredentials

KiloClaw worker
  → updateGoogleCredentials() on KiloClawInstance DO
  → stores { gogConfigTarball: EncryptedEnvelope, email, gmailPushOidcEmail }

buildEnvVars (env.ts)
  → decryptWithPrivateKey(gogConfigTarball, AGENT_ENV_VARS_PRIVATE_KEY) → tarballBase64
  → sensitive.KILOCLAW_GOG_CONFIG_TARBALL = tarballBase64   (→ KILOCLAW_ENC_ bucket)
  → plainEnv.KILOCLAW_GOOGLE_ACCOUNT_EMAIL = email
  → plainEnv.KILOCLAW_GMAIL_LAST_HISTORY_ID = historyId (from DO)

Machine boot (gog-credentials.ts)
  → decrypt KILOCLAW_ENC_KILOCLAW_GOG_CONFIG_TARBALL → tarball
  → clear /root/.config/gogcli/
  → tar xzf → restore gogcli/ tree
  → set GOG_KEYRING_BACKEND=file, GOG_KEYRING_PASSWORD=kiloclaw, GOG_ACCOUNT=<email>
  → patchGogHistoryId() if KILOCLAW_GMAIL_LAST_HISTORY_ID set and newer than file value
```

### 2026.3.28 changelog scan

Zero entries touching:
- Env var injection or OPENCLAW_* / KILOCLAW_* namespace
- `/root/.config/gogcli/` or any related path
- Credential storage or keyring behavior
- The sensitive/plain env bucket split
- Breaking change #2 (config migration drop) — only affects `openclaw.json` key rewrites,
  not gogcli state files

### Verdict: NOT AFFECTED

---

## Part 4: Gmail-Triggered Agent Sessions

**Investigator focus:** Do any 2026.3.28 changes affect how the agent processes
Gmail-triggered turns differently from chat-triggered turns?

### gog invocation path confirmation

gog uses HTTP hook (event-driven), NOT the openclaw heartbeat scheduler. The heartbeat
interval is architecturally bypassed by the Gmail trigger path.

### Per-change verdicts

| Change | Relevant to Gmail path? | Verdict |
|---|---|---|
| Fix #88: Heartbeat re-arm | No — Gmail trigger uses HTTP hook, not heartbeat | NOT AFFECTED |
| Fix #13: NO_REPLY suppression | No — Gmail replies use `gog gmail send` CLI, not openclaw channel delivery | NOT AFFECTED |
| Fix #23: Session transcript (openclaw message send) | No — Gmail uses /hooks/gmail HTTP endpoint, not openclaw message send CLI | NOT AFFECTED |
| Compaction fixes (rows 78, 79) | Applies equally to Gmail and chat sessions | NOT AFFECTED differently |
| Failover fixes (rows 57, 80, 99, 116) | Applies equally — same model resolution path | NOT AFFECTED differently |
| Embedded run errors (rows 54, 58) | Applies equally — same session framework | NOT AFFECTED differently |

TOOLS.md Gmail section: injected at runtime by `bootstrap.ts` only when
`KILOCLAW_GOG_CONFIG_TARBALL` is set. Documents `gog gmail search/get/send` CLI tools.
No openclaw hook or channel plugin references — it is a pure CLI tool integration.

### Verdict: NOT AFFECTED

---

## Overall Verdict: Gmail Integration is NOT AFFECTED by 2026.3.28

All four parts of the Gmail integration are insulated from this upgrade:
- The gog→hooks trigger path is unchanged
- The platform API routes and controller route are KiloClaw-owned code
- The credential pipeline is entirely in KiloClaw code
- Gmail-triggered agent sessions run the same framework as chat sessions with no
  differential exposure to any 2026.3.28 change
