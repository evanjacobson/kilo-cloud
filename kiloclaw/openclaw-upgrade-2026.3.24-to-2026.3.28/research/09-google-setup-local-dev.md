# Google Setup: Local Dev Workflow

Generated: 2026-04-03
Source: `kiloclaw/google-setup/README.md`, `cloudflare-gmail-push/README.md`,
        `src/routers/kiloclaw-router.ts:1379`

---

## How the Session JWT Works

The JWT embedded in the docker command is generated server-side by the
`getGoogleSetupCommand` tRPC procedure on each page load:

```ts
// src/routers/kiloclaw-router.ts:1382
const token = generateApiToken(ctx.user, undefined, { expiresIn: TOKEN_EXPIRY.oneHour });
```

**Do not obtain it manually.** Open the KiloClaw settings page (Google Account section)
in the running local app and copy the displayed docker command — the token is already
embedded and expires in 1 hour.

---

## OAuth Credential Setup Only (no Gmail push needed)

```bash
docker run -it --network host ghcr.io/kilo-org/google-setup:dev \
  --token="<token-from-settings-ui>" \
  --worker-url=http://localhost:8795
```

- `--network host` is required so the container can reach localhost
- The OAuth flow uses a manual device-code / code-paste — no port mapping needed
- In `NODE_ENV=development`, the settings UI automatically generates this command
  with `:dev` tag and `--worker-url` appended

**Important:** The `:dev` image is pushed manually via `kiloclaw/google-setup/push-dev.sh`.
If that script has not been run recently, `docker pull` will fetch a stale image.

---

## Full Gmail Push E2E (Pub/Sub → gog → agent)

Requires additional infrastructure beyond the credential setup:

1. **kiloclaw worker** running locally (`wrangler dev --env dev`, port 8795)

2. **cloudflare-gmail-push worker** running locally:
   ```bash
   wrangler dev --env dev    # in cloudflare-gmail-push/
   ```
   Starts on port 8787 by default.

3. **Cloudflare Tunnel** for public Pub/Sub ingress:
   ```bash
   cloudflared tunnel --url http://localhost:8787
   ```
   Note the `https://<random>.trycloudflare.com` URL assigned.

4. **Set `GMAIL_PUSH_WORKER_URL`** in your shell before running the docker command:
   ```bash
   export GMAIL_PUSH_WORKER_URL=https://<random>.trycloudflare.com
   ```
   The settings UI emits `--gmail-push-worker-url=${GMAIL_PUSH_WORKER_URL}` as a
   **literal shell variable** (not expanded in JS). It must be set in your environment
   before running the displayed docker command.

5. Run the google-setup docker command from the Settings UI (which now includes
   `--gmail-push-worker-url=${GMAIL_PUSH_WORKER_URL}` resolved from your env).

6. Enable Gmail notifications in the Settings UI.

7. Send a test email to the connected Google account and verify the agent session fires.

**Note:** If the `cloudflared` tunnel is restarted (gets a new URL), you must re-run
the google-setup container with the new tunnel URL.

---

## Generated Command Structure (from kiloclaw-router.ts)

```ts
// In development:
const imageTag = ':dev';
const workerFlag = ` --worker-url=${process.env.KILOCLAW_API_URL ?? 'http://localhost:8795'}`;
const gmailPushFlag = ' --gmail-push-worker-url=${GMAIL_PUSH_WORKER_URL}';  // literal ${}
const imageUrl = `ghcr.io/kilo-org/google-setup${imageTag}`;

return {
  command: `docker pull ${imageUrl} ; docker run -it --network host ${imageUrl} --token="${token}"${workerFlag}${gmailPushFlag}`,
};

// In production:
// imageTag = ':latest', workerFlag = '', gmailPushFlag = ''
```
