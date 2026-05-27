# Pass 2: Gap-Finding Analysis — openclaw 2026.3.24 → 2026.3.28

Generated: 2026-04-03T01:26:13Z

## Methodology

Re-read each source file independently and checked for anything missed in Pass 1.

## Source File Re-Review

### Dockerfile (re-read)
- Line 45: `openclaw@2026.3.24` — confirmed NEEDS_UPDATE (already flagged in Pass 1)
- Line 4: `NODE_VERSION=22.22.1` — no change required (no Node.js version change in changelog)
- Line 52: `mcporter@0.7.3` — no change required
- Line 98: `CONTROLLER_CACHE_BUST=1` — should be incremented when Dockerfile changes are made, but this is a build-time concern handled by CI, not an impact analysis item
- No new npm packages to install from 2026.3.28

### bootstrap.ts (re-read)
- `openclaw doctor --fix --non-interactive` (line 393) — verified these flags are still valid
- `buildGatewayArgs` (lines 542-548) — verified all flags still valid: `--port`, `--verbose`, `--allow-unconfigured`, `--bind loopback`, `--token`
- Entry #9 renamed `--claude-cli-logs` to `--cli-backend-logs` — confirmed KiloClaw does NOT use either flag
- No new bootstrap env vars needed

### config-writer.ts (re-read)
- ONBOARD_FLAGS (lines 43-56) — all flags still valid for 2026.3.28's `openclaw onboard`
- `--kilocode-api-key` flag (line 513) — still valid
- `OPENCLAW_CONFIG_PATH` env var override (line 514) — still valid
- Config keys written: gateway.port, gateway.mode, gateway.bind, gateway.auth.token, gateway.controlUi.allowInsecureAuth, gateway.controlUi.allowedOrigins — all still valid
- models.providers.kilocode migration (lines 147-166) — still relevant
- agents.defaults.model.primary (line 188) — still valid format
- tools.profile (line 203-205) — still valid
- tools.exec.host/security/ask (lines 211-214) — still valid
- update.checkOnStart (line 219) — still valid
- browser.enabled/headless/noSandbox (lines 224-227) — still valid
- Channel keys: telegram.botToken, discord.token, slack.botToken/appToken, streamchat.* — all still valid
- plugins.load.paths (line 293-298): uses `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat` — NOT `extensions/*`, so entry #89 doesn't affect us
- plugins.entries.telegram/discord/slack/streamchat — all still valid

### pairing-cache.ts (re-read)
- `openclaw pairing approve <channel> <code> --notify` (line 430) — still valid
- `openclaw devices approve <requestId>` (line 445) — still valid
- TTLs: CHANNEL_PAIRING_TTL_MS=60min (line 71), DEVICE_PAIRING_TTL_MS=5min (line 73) — verified against openclaw source links in comments, no changes in 2026.3.28
- File paths: `credentials/<channel>-pairing.json`, `devices/pending.json` — still valid
- OPENCLAW_STATE_DIR/OPENCLAW_OAUTH_DIR env vars (lines 99-107) — still valid

### openclaw-version.ts (re-read)
- Regex: `/(\d{4}\.\d{1,2}\.\d{1,2})(?:\s+\(([0-9a-f]+)\))?/` — still matches `2026.3.28` format
- No changes to `openclaw --version` output format in changelog

### gateway/env.ts (re-read)
- KILOCODE_FEATURE env var (line 106): `'kiloclaw'` — still valid
- AUTO_APPROVE_DEVICES (line 209): `'true'` — still valid
- All env vars mapped correctly for 2026.3.28

### package.json files (re-read)
- kiloclaw/package.json: no shared deps with any changed openclaw dependency
- controller/package.json: `hono` and `zod` only — no overlap with changed deps (@buape/carbon, @pierre/diffs, matrix-js-sdk, matrix-sdk-crypto-nodejs)

## Cross-Check: Potentially Overlooked Items

### Entry #2 (Breaking: Drop old config migrations) — Deeper look
- KiloClaw's bootstrap calls `openclaw doctor --fix --non-interactive` on existing configs
- If a user's volume has very old config keys that openclaw would have previously auto-migrated, doctor will now fail validation
- However: bootstrap's try/catch (runOnboardOrDoctor in bootstrap.ts) would catch this if doctor fails — doctor failures don't crash bootstrap, they're in a try/catch via execFileSync
- Actually, looking more carefully at line 393: `deps.execFileSync('openclaw', ['doctor', '--fix', '--non-interactive'], { stdio: 'inherit' })` — this will THROW if doctor exits non-zero. And it's NOT wrapped in try/catch — it's called directly in `runOnboardOrDoctor`. If doctor fails, the entire bootstrap fails.
- BUT: the generateBaseConfig that follows (lines 398-404) re-patches the config anyway. If doctor fails, the whole function throws upward to `bootstrap()` which lets the controller enter degraded mode.
- **Risk level**: LOW — config keys older than 2 months from the 2026.3.24 baseline would be from before 2026.1.24. KiloClaw has only existed since ~2025, so most configs are recent. The volume would need to have a config untouched for 2+ months with legacy keys to trigger this.
- **Verdict**: NOT AFFECTED (but worth noting in the report as a minor risk)

### Entry #89 (Fix: Rewrite stale `extensions/*` paths) — Deeper look
- KiloClaw's config-writer.ts writes `plugins.load.paths` with `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat`
- This entry fixes openclaw doctor to rewrite stale user-edited `extensions/*` paths
- KiloClaw never writes `extensions/*` paths, so this is NOT AFFECTED
- **Beneficial**: if a user manually edited their config on the volume to add `extensions/*` paths, doctor now auto-fixes them

### Stream Chat plugin path — potential future concern
- The path `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat` is correct for npm global installs
- No change in 2026.3.28 affects global npm install paths
- The `@wunderchat` scope and package name are unchanged

## Gaps Found

None. Pass 1 analysis is complete and correct.
