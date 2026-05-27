# Pass 1: Impact Analysis — openclaw 2026.3.24 → 2026.3.28

Generated: 2026-04-03T01:26:13Z

## Methodology

Analyzed all 120 changelog entries against 10 KiloClaw touchpoints:
1. Dockerfile
2. bootstrap.ts (CLI flags)
3. config-writer.ts (config keys, onboard flags)
4. pairing-cache.ts (CLI commands, file paths, TTLs)
5. openclaw-version.ts (version regex)
6. File paths
7. Environment variables
8. Skills and container assets
9. Worker source (src/)
10. Provider/router

## Per-Entry Analysis

### Entry #1: Breaking — Remove deprecated `qwen-portal-auth` OAuth
- **Impact**: NOT AFFECTED
- **Analysis**: Searched config-writer.ts and all controller/src for "qwen" — no references. KiloClaw uses only the kilocode provider, not Qwen directly. No config keys written for Qwen.
- **Provider sub-investigation**: KiloClaw does NOT set Qwen credentials, does NOT inject Qwen model IDs, the KiloCode native provider does not depend on Qwen plugin, no Qwen URL patterns in config-writer.ts migration logic.

### Entry #2: Breaking — Drop automatic config migrations older than 2 months
- **Impact**: NOT AFFECTED (with caveat)
- **Analysis**: KiloClaw's config-writer.ts writes config from scratch (via onboard) or patches it (via generateBaseConfig). It does NOT rely on openclaw's automatic config migration system for old keys. The onboard path uses `writeBaseConfig()` which runs `openclaw onboard` fresh. The doctor path runs `openclaw doctor --fix` then patches.
- **Caveat**: If a user's persistent volume has a very old config with legacy keys, `openclaw doctor --fix` might now fail validation instead of auto-migrating them. However, this is an openclaw-side behavior change that KiloClaw cannot mitigate — the bootstrap's try/catch around doctor already handles doctor failures.

### Entry #3: Change — Move bundled xAI provider to Responses API, add `x_search`
- **Impact**: NOT AFFECTED
- **Provider sub-investigation**: KiloClaw does not set xAI credentials, does not inject xAI model IDs (uses kilocode provider only), KiloCode native provider does not depend on xAI plugin, no xAI URL patterns in config-writer.ts.

### Entry #4: Change — Bundled Grok web-search plugin offers `x_search` setup during onboard
- **Impact**: NOT AFFECTED
- **Analysis**: KiloClaw passes `--skip-channels --skip-skills --skip-health` during onboard. This is an interactive onboard feature; KiloClaw uses `--non-interactive`.

### Entry #5: Change — Add MiniMax image generation provider
- **Impact**: NOT AFFECTED
- **Provider sub-investigation**: KiloClaw does not set MiniMax credentials directly, uses kilocode provider.

### Entry #6: Change — Add async `requireApproval` to `before_tool_call` hooks
- **Impact**: NOT AFFECTED
- **Analysis**: Plugin hook API change internal to openclaw's plugin runtime. No KiloClaw touchpoint affected.

### Entry #7: Change — Add current-conversation ACP binds for Discord, BlueBubbles, iMessage
- **Impact**: NOT AFFECTED
- **Analysis**: Channel-specific ACP feature. No KiloClaw CLI flags or config keys affected.

### Entry #8: Change — Enable `apply_patch` by default for OpenAI/Codex models
- **Impact**: NOT AFFECTED
- **Analysis**: Internal tool policy change within openclaw. No config key changes.

### Entry #9: Change — Add Gemini CLI backend; rename `--claude-cli-logs` to `--cli-backend-logs`
- **Impact**: NOT AFFECTED
- **Analysis**: Searched bootstrap.ts for `claude-cli-logs` and `cli-backend-logs` — NOT FOUND. KiloClaw's `buildGatewayArgs()` only passes: `--port 3001 --verbose --allow-unconfigured --bind loopback --token <token>`. The renamed flag is a `gateway run` subcommand flag, not a `gateway` flag. Old flag kept as alias anyway.

### Entry #10: Change — Auto-load bundled provider/CLI-backend plugins from config refs
- **Impact**: NOT AFFECTED
- **Analysis**: Internal plugin loading change. No config keys or CLI flags affected for KiloClaw.

### Entry #11: Change — Simplify Podman container setup
- **Impact**: NOT AFFECTED
- **Analysis**: Podman-specific. KiloClaw uses Docker, not Podman.

### Entry #12: Change — Add explicit `upload-file` Slack action
- **Impact**: NOT AFFECTED
- **Analysis**: Slack channel feature. No config changes.

### Entry #13: Change — Unify file-first sends for Teams, Google Chat, BlueBubbles
- **Impact**: NOT AFFECTED

### Entry #14: Change — Matrix TTS replies as native voice bubbles
- **Impact**: NOT AFFECTED

### Entry #15: Change — Add `openclaw config schema` CLI command
- **Impact**: NOT AFFECTED
- **Analysis**: New CLI command. KiloClaw does not call `openclaw config schema`.

### Entry #16: Change — Auto-migrate legacy speech config; remove `tts.<provider>` runtime fallback
- **Impact**: NOT AFFECTED
- **Analysis**: Searched controller/src for "tts" and "speech" — no references. KiloClaw does not write any TTS config keys.

### Entry #17: Change — Move pre-compaction memory flush behind memory plugin contract
- **Impact**: NOT AFFECTED

### Entry #18: Change — Remove legacy MiniMax models (M2, M2.1, M2.5, VL-01)
- **Impact**: NOT AFFECTED
- **Provider sub-investigation**: KiloClaw uses kilocode provider exclusively. Model catalog is managed by KiloCode API, not by openclaw's bundled MiniMax provider. No MiniMax model IDs in config-writer.ts.

### Entry #19: Change — Expose `runHeartbeatOnce` in plugin runtime
- **Impact**: NOT AFFECTED

### Entry #20: Change — Preserve post-compaction AGENTS refresh
- **Impact**: NOT AFFECTED

### Entry #21: Change — Surface safeguard-specific cancel reasons for compaction
- **Impact**: NOT AFFECTED

### Entry #22: Docs — Add `pnpm docs:check-links:anchors`
- **Impact**: NOT AFFECTED

### Entry #23: Change — Tavily requests include `X-Client-Source: openclaw` header
- **Impact**: NOT AFFECTED

### Entries #24-27: Fixes — Anthropic/Gemini/Codex/image provider fixes
- **Impact**: NOT AFFECTED
- **Analysis**: Internal provider logic fixes. No config or CLI changes.

### Entry #28: Fix — WhatsApp infinite echo loop
- **Impact**: NOT AFFECTED

### Entries #29-31: Fixes — Telegram message splitting, whitespace filtering, replyToMessageId validation
- **Impact**: NOT AFFECTED

### Entry #32: Fix — Mistral OpenAI-compatible request flags
- **Impact**: NOT AFFECTED

### Entry #33: Fix — Control UI sensitive config handling
- **Impact**: NOT AFFECTED
- **Analysis**: Control UI change. KiloClaw proxies the Control UI but doesn't interfere with its config display.

### Entry #34: Fix — zsh `compdef` registration
- **Impact**: NOT AFFECTED

### Entry #35: Fix — BlueBubbles debounce flush null guard
- **Impact**: NOT AFFECTED

### Entry #36: Fix — Suppress JSON-wrapped NO_REPLY envelopes
- **Impact**: NOT AFFECTED

### Entry #37: Fix — ACPX agent registry alignment
- **Impact**: NOT AFFECTED

### Entry #38: Fix — Web search key audit extension
- **Impact**: NOT AFFECTED

### Entry #39: Fix — Remove broken Xfinity SSL cross-links from FAQ
- **Impact**: NOT AFFECTED

### Entry #40: Fix — Telegram verbose summaries in forum topics
- **Impact**: NOT AFFECTED

### Entries #41-42: Fixes — BlueBubbles CLI image refs, group participant enrichment
- **Impact**: NOT AFFECTED

### Entry #43: Fix — Discord gateway socket reconnect loop
- **Impact**: NOT AFFECTED

### Entry #44: Fix — iMessage reply_to tag leaking
- **Impact**: NOT AFFECTED

### Entry #45: Fix — Routed commands bundled-channel snapshot
- **Impact**: NOT AFFECTED

### Entry #46: Fix — `openclaw message send` transcript writing
- **Impact**: NOT AFFECTED

### Entry #47: Fix — Kimi Code API key option in Moonshot setup
- **Impact**: NOT AFFECTED

### Entry #48: Fix — Anthropic 4.6 context window in `/status`
- **Impact**: NOT AFFECTED

### Entries #49-50: Fixes — OpenAI WebSocket reasoning/tool-call metadata
- **Impact**: NOT AFFECTED

### Entry #51: Fix — Provider quota/reset details surfacing
- **Impact**: NOT AFFECTED

### Entries #52-53: Fixes — Claude CLI backend stream-json, MCP config overlay
- **Impact**: NOT AFFECTED

### Entry #54: Fix — Surface mid-turn 429 for embedded runs
- **Impact**: NOT AFFECTED

### Entry #55: Fix — Chat send button theme styling
- **Impact**: NOT AFFECTED

### Entry #56: Fix — WhatsApp allowFrom policy error
- **Impact**: NOT AFFECTED

### Entry #57: Fix — Per-model rate-limit cooldowns
- **Impact**: NOT AFFECTED

### Entry #58: Fix — Embedded-run transport error diagnostics
- **Impact**: NOT AFFECTED

### Entry #59: Fix — Telegram self-authored DM pairing ignore
- **Impact**: NOT AFFECTED
- **Analysis**: This is a fix inside openclaw's Telegram handling. KiloClaw's pairing-cache reads the resulting pairing files (filesystem) — this fix means fewer bogus pairing requests appearing, which is beneficial but requires no change.

### Entry #60: Fix — Mattermost pairing/slash-command replies
- **Impact**: NOT AFFECTED

### Entry #61: Fix — Teams config keys in strict validation
- **Impact**: NOT AFFECTED

### Entry #62: Fix — Gateway-backed channel MCP bridge
- **Impact**: NOT AFFECTED
- **Analysis**: Internal gateway feature. No config key changes for KiloClaw.

### Entry #63: Fix — Plugin SDK `moduleUrl` threading
- **Impact**: NOT AFFECTED

### Entry #64: Fix — Allow `tools.web.fetch.maxResponseBytes` in schema validation
- **Impact**: NOT AFFECTED
- **Analysis**: Searched KiloClaw for `maxResponseBytes` and `web.fetch` — not used. KiloClaw doesn't set this config key. This fix just allows users who manually set it to not get validation errors.

### Entry #65: Fix — `buttons` schema optional in tool definitions
- **Impact**: NOT AFFECTED

### Entry #66: Fix — Deduplicate OpenAI-compatible tool call ids
- **Impact**: NOT AFFECTED

### Entry #67: Fix — Non-native providers omit `strict` tool fields
- **Impact**: NOT AFFECTED

### Entry #68: Fix — Retry legacy `assemble()` for older context engines
- **Impact**: NOT AFFECTED

### Entry #69: Fix — "up to date" message when version matches npm latest
- **Impact**: NOT AFFECTED
- **Analysis**: CLI update status display. KiloClaw sets `update.checkOnStart = false` so this codepath shouldn't trigger.

### Entry #70: Fix — Stop flagging non-gateway systemd services
- **Impact**: NOT AFFECTED
- **Analysis**: systemd-specific. KiloClaw runs on Docker/Fly.io, not systemd.

### Entries #71-72: Fixes — Feishu WebSocket cleanup, message timestamp
- **Impact**: NOT AFFECTED

### Entry #73: Fix — Control UI skill dialogs modal lifecycle
- **Impact**: NOT AFFECTED

### Entry #74: Fix — Matrix poll context in replies
- **Impact**: NOT AFFECTED

### Entry #75: Fix — Matrix plugin bootstrap mixed entrypoint crash
- **Impact**: NOT AFFECTED
- **Analysis**: Internal to openclaw's Matrix plugin.

### Entries #76-77: Fixes — Sandbox `alsoAllow`, blocked-tool guidance
- **Impact**: NOT AFFECTED

### Entries #78-79: Fixes — Compaction timeout/reconciliation
- **Impact**: NOT AFFECTED

### Entry #80: Fix — Codex accountId auth error classification
- **Impact**: NOT AFFECTED

### Entry #81: Fix — Plugin registry compatibility across tools/providers/channels
- **Impact**: NOT AFFECTED

### Entry #82: Fix — macOS system-voice TTS failures
- **Impact**: NOT AFFECTED

### Entries #83-85: Fixes — Discord Carbon reconnect-exhausted error handling
- **Impact**: NOT AFFECTED

### Entry #86: Fix — GitHub Copilot auth refresh timer clamping
- **Impact**: NOT AFFECTED

### Entry #87: Fix — Persisted session model in `session_status`
- **Impact**: NOT AFFECTED

### Entry #88: Fix — Heartbeat interval timer re-arm
- **Impact**: NOT AFFECTED

### Entry #89: Fix — Rewrite stale bundled plugin load paths from legacy `extensions/*`
- **Impact**: NOT AFFECTED
- **Analysis**: Checked config-writer.ts plugins.load.paths — it only adds `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat`. No `extensions/*` paths. This fix is about openclaw doctor rewriting stale user configs, which is beneficial but requires no KiloClaw change.

### Entry #90: Fix — WhatsApp mention gating in quoted messages
- **Impact**: NOT AFFECTED

### Entry #91: Fix — Matrix DM routing after m.direct seeds
- **Impact**: NOT AFFECTED

### Entry #92: Fix — Ollama HTTP 503 model fallback
- **Impact**: NOT AFFECTED

### Entry #93: Fix — Feishu synthetic agent id handling
- **Impact**: NOT AFFECTED

### Entry #94: Fix — Gemini empty `required: []` tool schema
- **Impact**: NOT AFFECTED

### Entry #95: Fix — Show resolved gateway port in onboarding
- **Impact**: NOT AFFECTED
- **Analysis**: This is a display change in openclaw's onboarding TUI output. KiloClaw runs `openclaw onboard --non-interactive` and does not parse stdout for port info — it hardcodes port 3001 in buildGatewayArgs(). No KiloClaw change needed.

### Entries #96-97: Fixes — TUI chat log pruning, `/activation` validation
- **Impact**: NOT AFFECTED

### Entry #98: Fix — `/model` changes applied to active embedded runs
- **Impact**: NOT AFFECTED

### Entry #99: Fix — Codex `server_error` failover classification
- **Impact**: NOT AFFECTED

### Entry #100: Fix — Memory embedding provider across split plugin runtimes
- **Impact**: NOT AFFECTED

### Entry #101: Fix — Update `@buape/carbon` for Discord
- **Impact**: NOT AFFECTED
- **Analysis**: KiloClaw depends on `@kilocode/db`, `@kilocode/encryption`, `@kilocode/kiloclaw-secret-catalog`, `@kilocode/worker-utils`, `drizzle-orm`, `hono`, `jose`, `zod`. Controller depends on `hono` and `zod`. Neither depends on `@buape/carbon`. This is internal to openclaw's Discord plugin.

### Entry #102: Fix — Inbound attachment arrays through `inbound_claim` hook
- **Impact**: NOT AFFECTED

### Entries #103-104: Fixes — Matrix media filenames, mention recognition
- **Impact**: NOT AFFECTED

### Entry #105: Fix — Ollama `thinkingLevel=off` sending `think: false`
- **Impact**: NOT AFFECTED

### Entry #106: Fix — Stage `@pierre/diffs` runtime dependencies
- **Impact**: NOT AFFECTED
- **Analysis**: KiloClaw doesn't use `@pierre/diffs`. Internal to openclaw's bundled diff viewer plugin.

### Entries #107: Fix — Pierre themes without JSON module imports
- **Impact**: NOT AFFECTED

### Entry #108: Fix — Remove channel config on plugin uninstall
- **Impact**: NOT AFFECTED

### Entries #109-110: Fixes — Matrix DM signals, SecretRef resolution
- **Impact**: NOT AFFECTED

### Entry #111: Fix — Teams proactive DM conversation reference
- **Impact**: NOT AFFECTED

### Entry #112: Fix — Reuse session workspace for HTTP `/tools/invoke`
- **Impact**: NOT AFFECTED

### Entry #113: Fix — Brave country filter normalization
- **Impact**: NOT AFFECTED

### Entry #114: Fix — Discord reply tag indentation preservation
- **Impact**: NOT AFFECTED

### Entry #115: Fix — Daemon status gateway close reasons
- **Impact**: NOT AFFECTED

### Entry #116: Fix — HTTP 410 as retryable timeout in failover
- **Impact**: NOT AFFECTED

### Entry #117: Fix — Completion announce for extension channels
- **Impact**: NOT AFFECTED

### Entries #118-119: Fixes — Matrix E2EE native binding, encrypted thumbnails
- **Impact**: NOT AFFECTED
- **Analysis**: Internal to openclaw's Matrix plugin. KiloClaw doesn't use matrix-js-sdk or matrix-sdk-crypto-nodejs.

### Entry #120: Fix — Telegram forum topic `/new` and `/reset` routing
- **Impact**: NOT AFFECTED

## Per-Touchpoint Sweep

### Touchpoint 1: Dockerfile
- **Finding**: Line 45 has `openclaw@2026.3.24` — NEEDS UPDATE to `2026.3.28`
- **Required Change**: Update version string on Dockerfile:45

### Touchpoint 2: bootstrap.ts
- **Finding**: CLI flags are `openclaw doctor --fix --non-interactive` (line 393), `openclaw --version` (via openclaw-version.ts), and gateway args `--port 3001 --verbose --allow-unconfigured --bind loopback --token` (line 543). All unchanged in 2026.3.28.
- **Required Change**: None

### Touchpoint 3: config-writer.ts
- **Finding**: ONBOARD_FLAGS (lines 43-56) match the current openclaw onboard interface. Config keys written: `gateway.*`, `channels.*`, `tools.*`, `browser.*`, `update.*`, `agents.defaults.model`, `plugins.*`, `hooks.*`. No new required keys from 2026.3.28.
- **Required Change**: None

### Touchpoint 4: pairing-cache.ts
- **Finding**: CLI commands: `openclaw pairing approve <channel> <code> --notify` (line 430), `openclaw devices approve <requestId>` (line 445). File paths: `credentials/<channel>-pairing.json`, `devices/pending.json`. TTLs: channel=60min, device=5min. All unchanged.
- **Required Change**: None

### Touchpoint 5: openclaw-version.ts
- **Finding**: Regex `/(\d{4}\.\d{1,2}\.\d{1,2})(?:\s+\(([0-9a-f]+)\))?/` — unchanged version output format. 2026.3.28 matches this regex.
- **Required Change**: None

### Touchpoint 6: File paths
- **Finding**: `/root/.openclaw/openclaw.json`, `/root/.openclaw/credentials/`, `/root/.openclaw/devices/pending.json`, `/root/.openclaw/workspace/TOOLS.md`, `/root/.openclaw/workspace/config/mcporter.json`. All unchanged.
- **Required Change**: None

### Touchpoint 7: Environment variables
- **Finding**: `OPENCLAW_NO_RESPAWN`, `INVOCATION_ID`, `NODE_COMPILE_CACHE`, `GOG_KEYRING_PASSWORD`, `OPENCLAW_GATEWAY_TOKEN`, `KILOCODE_API_KEY`, `KILOCODE_FEATURE`, `OPENCLAW_STATE_DIR`, `OPENCLAW_OAUTH_DIR`. None affected by 2026.3.28 changes.
- **Required Change**: None

### Touchpoint 8: Skills and container assets
- **Finding**: `skills/` is empty (just .gitkeep). `container/TOOLS.md` is a static asset. No changes needed.
- **Required Change**: None

### Touchpoint 9: Worker source (src/)
- **Finding**: `src/gateway/env.ts` builds env vars. No new env vars needed from 2026.3.28. `src/durable-objects/kiloclaw-instance/config.ts` — no changes needed.
- **Required Change**: None

### Touchpoint 10: Provider/router
- **Finding**: config-writer.ts lines 147-166 handle stale kilocode provider config migration. Still correct — removes `/api/openrouter/` and `https://api.kilo.ai/api/gateway/` baseUrls. No new stale patterns needed.
- **Required Change**: None

## Provider/Router Sub-Investigation

Entries #1 (Qwen), #3 (xAI), #4 (xAI onboard), #5 (MiniMax), #18 (MiniMax model removal):

a. **Does KiloClaw set credentials for these providers?** NO — only `kilocode` provider via KILOCODE_API_KEY.
b. **Does KiloClaw inject model IDs referencing these providers?** NO — model IDs come from KILOCODE_DEFAULT_MODEL/KILOCODE_MODELS_JSON (kilocode-prefixed).
c. **Does the KiloCode native provider depend on any of these provider plugins?** NO — kilocode is a standalone built-in provider in openclaw.
d. **Do these provider changes affect KiloCode API router request shapes?** NO — the router receives kilocode-provider requests; these changes affect direct provider usage only.
e. **Are there stale provider URL patterns in config-writer.ts migration logic?** Only `/api/openrouter/` and `https://api.kilo.ai/api/gateway/` — no new stale patterns from these entries.
f. **Conclusion**: No provider/router changes needed.

## Summary

**AFFECTED entries**: 0 out of 120 (all NOT AFFECTED)
**Version string updates needed**: 3 files (from step1/version-string-search.md)
**Touchpoint changes needed**: 1 (Dockerfile version bump)
