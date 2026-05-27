# Impact Report: openclaw 2026.3.24 → 2026.3.28

Generated: 2026-04-03T01:26:13Z

## Per-Changelog-Entry Analysis

### Entry #1: 2026.3.28 — Remove deprecated `qwen-portal-auth` OAuth
- **Category**: Breaking
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw uses only the kilocode provider. No Qwen references in config-writer.ts or any controller source.

### Entry #2: 2026.3.28 — Drop automatic config migrations older than 2 months
- **Category**: Breaking
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw writes config from scratch (onboard) or patches it (generateBaseConfig). Does not rely on openclaw's automatic migration rewriting. Minor theoretical risk: if a user's volume has very old legacy keys, `openclaw doctor --fix` may now fail validation instead of auto-migrating. Risk is extremely low given KiloClaw's lifecycle.

### Entry #3: 2026.3.28 — Move bundled xAI provider to Responses API, add `x_search`
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #4: 2026.3.28 — Bundled Grok web-search plugin offers `x_search` setup during onboard
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #5: 2026.3.28 — Add MiniMax image generation provider
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #6: 2026.3.28 — Add async `requireApproval` to `before_tool_call` hooks
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #7: 2026.3.28 — Add current-conversation ACP binds for Discord, BlueBubbles, iMessage
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #8: 2026.3.28 — Enable `apply_patch` by default for OpenAI/Codex models
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #9: 2026.3.28 — Add Gemini CLI backend; rename `--claude-cli-logs` to `--cli-backend-logs`
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw's buildGatewayArgs() only passes `--port 3001 --verbose --allow-unconfigured --bind loopback --token`. Does not use `--claude-cli-logs`. Old flag kept as alias anyway.

### Entry #10: 2026.3.28 — Auto-load bundled provider/CLI-backend plugins from config refs
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #11: 2026.3.28 — Simplify Podman container setup
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #12: 2026.3.28 — Add explicit `upload-file` Slack action
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #13: 2026.3.28 — Unify file-first sends for Teams, Google Chat, BlueBubbles
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #14: 2026.3.28 — Matrix TTS replies as native voice bubbles
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #15: 2026.3.28 — Add `openclaw config schema` CLI command
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #16: 2026.3.28 — Auto-migrate legacy speech config; remove `tts.<provider>` runtime fallback
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw does not write any TTS/speech config keys.

### Entry #17: 2026.3.28 — Move pre-compaction memory flush behind memory plugin contract
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #18: 2026.3.28 — Remove legacy MiniMax models (M2, M2.1, M2.5, VL-01)
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw uses kilocode provider exclusively; model catalog from KiloCode API.

### Entry #19: 2026.3.28 — Expose `runHeartbeatOnce` in plugin runtime
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #20: 2026.3.28 — Preserve post-compaction AGENTS refresh
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #21: 2026.3.28 — Surface safeguard-specific cancel reasons for compaction
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #22: 2026.3.28 — Add `pnpm docs:check-links:anchors` for Mintlify
- **Category**: Docs
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #23: 2026.3.28 — Tavily requests include `X-Client-Source: openclaw` header
- **Category**: Change
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #24: 2026.3.28 — Recover unhandled Anthropic stop reasons
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #25: 2026.3.28 — Resolve Gemini 3.1 pro/flash/flash-lite for Google provider aliases
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #26: 2026.3.28 — Register Codex for media understanding
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #27: 2026.3.28 — Restore generic image-runtime fallback for openrouter, minimax-portal
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #28: 2026.3.28 — Fix WhatsApp infinite echo loop
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #29: 2026.3.28 — Fix Telegram message splitting at word boundaries
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #30: 2026.3.28 — Skip whitespace-only Telegram replies
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #31: 2026.3.28 — Validate `replyToMessageId` at all Telegram API sinks
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #32: 2026.3.28 — Normalize Mistral OpenAI-compatible request flags
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #33: 2026.3.28 — Keep sensitive config hidden by default in Control UI
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #34: 2026.3.28 — Defer zsh `compdef` registration
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #35: 2026.3.28 — Guard BlueBubbles debounce flush against null message text
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #36: 2026.3.28 — Suppress JSON-wrapped NO_REPLY control envelopes
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #37: 2026.3.28 — Align ACPX built-in agent mirror
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #38: 2026.3.28 — Extend web search key audit
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #39: 2026.3.28 — Remove broken Xfinity SSL cross-links from FAQ
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #40: 2026.3.28 — Deliver verbose tool summaries in Telegram forum topics
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #41: 2026.3.28 — Restore inbound prompt image refs for BlueBubbles CLI
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #42: 2026.3.28 — Enrich BlueBubbles group participant names
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #43: 2026.3.28 — Drain stale Discord gateway sockets
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #44: 2026.3.28 — Stop leaking `[[reply_to:...]]` tags in iMessage
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #45: 2026.3.28 — Routed commands use same bundled-channel snapshot
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #46: 2026.3.28 — Write `openclaw message send` into agent transcript
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #47: 2026.3.28 — Show Kimi Code API key in Moonshot setup
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #48: 2026.3.28 — Provider-aware context window for Anthropic 4.6 in `/status`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #49: 2026.3.28 — Preserve reasoning metadata on OpenAI WebSocket turns
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #50: 2026.3.28 — Restore reasoning blocks for OpenAI Responses WebSocket
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #51: 2026.3.28 — Surface provider quota/reset details
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #52: 2026.3.28 — Switch Claude CLI backend to `stream-json` output
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #53: 2026.3.28 — Always pass strict `--mcp-config` overlay for Claude CLI
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #54: 2026.3.28 — Surface mid-turn 429/overload for embedded runs
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #55: 2026.3.28 — Move chat send button to ghost-button theme
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #56: 2026.3.28 — Show specific allowFrom policy error for WhatsApp
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #57: 2026.3.28 — Scope rate-limit cooldowns per model
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #58: 2026.3.28 — Distinguish network failures from timeouts in embedded runs
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #59: 2026.3.28 — Ignore self-authored Telegram DM updates
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #60: 2026.3.28 — Keep Mattermost replies on resolved config path
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #61: 2026.3.28 — Accept existing Teams config keys in strict validation
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #62: 2026.3.28 — Gateway-backed channel MCP bridge
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #63: 2026.3.28 — Thread `moduleUrl` through plugin-sdk alias resolution
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #64: 2026.3.28 — Allow `tools.web.fetch.maxResponseBytes` in schema validation
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw does not set this config key.

### Entry #65: 2026.3.28 — Keep `buttons` schema optional in tool definitions
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #66: 2026.3.28 — Deduplicate OpenAI-compatible tool call ids
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #67: 2026.3.28 — Default non-native providers to omit `strict` tool fields
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #68: 2026.3.28 — Retry legacy `assemble()` for older context engines
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #69: 2026.3.28 — "up to date" when version matches npm latest
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #70: 2026.3.28 — Stop flagging non-gateway systemd services
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #71: 2026.3.28 — Close Feishu WebSocket on monitor stop
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #72: 2026.3.28 — Use original Feishu message `create_time`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #73: 2026.3.28 — Open skill dialogs with browser modal lifecycle
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #74: 2026.3.28 — Include quoted poll question in Matrix reply context
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #75: 2026.3.28 — Prevent Matrix plugin crash from mixed entrypoints
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #76: 2026.3.28 — Honor `tools.sandbox.tools.alsoAllow`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #77: 2026.3.28 — Make blocked-tool guidance glob-aware
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #78: 2026.3.28 — Trigger timeout recovery compaction before retrying
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #79: 2026.3.28 — Reconcile `compactionCount` after embedded auto-compaction
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #80: 2026.3.28 — Classify Codex accountId failures as auth errors
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #81: 2026.3.28 — Reuse compatible plugin registries
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #82: 2026.3.28 — Fix macOS system-voice TTS failures
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #83: 2026.3.28 — Keep Discord Carbon errors suppressed through shutdown
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #84: 2026.3.28 — Treat Discord reconnect-exhausted as clean shutdown
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #85: 2026.3.28 — Suppress pre-teardown Discord reconnect-exhausted events
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #86: 2026.3.28 — Clamp GitHub Copilot auth refresh timers
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #87: 2026.3.28 — Use persisted runtime session model in `session_status`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #88: 2026.3.28 — Re-arm heartbeat interval timer
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #89: 2026.3.28 — Rewrite stale bundled plugin load paths from `extensions/*`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw's config-writer.ts only writes `/usr/local/lib/node_modules/...` paths in plugins.load.paths, never `extensions/*` paths.

### Entry #90: 2026.3.28 — Stop treating WhatsApp mentions in quoted messages as direct
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #91: 2026.3.28 — Keep separate Matrix 2-person rooms out of DM routing
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #92: 2026.3.28 — Surface non-2xx Ollama HTTP errors
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #93: 2026.3.28 — Stop synthetic agent ids treated as Feishu account ids
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #94: 2026.3.28 — Strip empty `required: []` from Gemini tool schemas
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #95: 2026.3.28 — Show resolved gateway port in onboarding
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw uses `--non-interactive` and hardcodes port 3001 in buildGatewayArgs(). Does not parse onboard output for port.

### Entry #96: 2026.3.28 — Keep TUI system messages as single logical entries
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #97: 2026.3.28 — Validate `/activation` arguments in TUI
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #98: 2026.3.28 — Apply `/model` changes to active embedded runs
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #99: 2026.3.28 — Classify Codex `server_error` as failoverable
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #100: 2026.3.28 — Share memory embedding provider registrations
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #101: 2026.3.28 — Update `@buape/carbon` for Discord
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none
- **Rationale**: KiloClaw does not depend on `@buape/carbon`. Verified in both package.json files.

### Entry #102: 2026.3.28 — Pass full attachment arrays through `inbound_claim` hook
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #103: 2026.3.28 — Preserve sender filenames for Matrix media
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #104: 2026.3.28 — Recognize `matrix.to` mentions with room display name
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #105: 2026.3.28 — Route `thinkingLevel=off` through Ollama extension
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #106: 2026.3.28 — Stage `@pierre/diffs` runtime dependencies
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #107: 2026.3.28 — Load Pierre themes without JSON module imports
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #108: 2026.3.28 — Remove owned channel config on plugin uninstall
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #109: 2026.3.28 — Prefer explicit DM signals for Matrix outbound rooms
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #110: 2026.3.28 — Resolve Matrix env-backed `accessToken`/`password` SecretRefs
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #111: 2026.3.28 — Prefer freshest Teams proactive DM reference
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #112: 2026.3.28 — Reuse session workspace for HTTP `/tools/invoke`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #113: 2026.3.28 — Normalize Brave `country` filters to `ALL`
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #114: 2026.3.28 — Preserve Discord inline reply tag indentation
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #115: 2026.3.28 — Surface gateway close reasons in daemon status
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #116: 2026.3.28 — Classify HTTP 410 as retryable timeout
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #117: 2026.3.28 — Restore completion announce for extension channels
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #118: 2026.3.28 — Load `matrix-sdk-crypto-nodejs` via `createRequire` for ESM
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #119: 2026.3.28 — Encrypt E2EE Matrix image thumbnails
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

### Entry #120: 2026.3.28 — Keep `/new` and `/reset` routed to active Telegram topic
- **Category**: Fix
- **KiloClaw Impact**: NOT AFFECTED
- **Affected Files**: none
- **Required Change**: none

## Per-Touchpoint Sweep

### Touchpoint 1: Dockerfile
- **Finding**: `Dockerfile:45` pins `openclaw@2026.3.24` — must update to `2026.3.28`
- **Required Change**: Update `npm install -g openclaw@2026.3.24` to `npm install -g openclaw@2026.3.28`
- **Affected Line**: 45

### Touchpoint 2: bootstrap.ts
- **Finding**: All CLI flags (`doctor --fix --non-interactive`, gateway args, `openclaw --version`) unchanged in 2026.3.28
- **Required Change**: None

### Touchpoint 3: config-writer.ts
- **Finding**: All onboard flags, config keys, and migration logic still valid for 2026.3.28. No new config keys needed. No removed config keys used.
- **Required Change**: None

### Touchpoint 4: pairing-cache.ts
- **Finding**: CLI commands, file paths, TTLs all unchanged
- **Required Change**: None

### Touchpoint 5: openclaw-version.ts
- **Finding**: Version regex still matches `2026.3.28` output
- **Required Change**: None

### Touchpoint 6: File paths
- **Finding**: All file paths unchanged in 2026.3.28
- **Required Change**: None

### Touchpoint 7: Environment variables
- **Finding**: No new env vars required; no removed env vars used by KiloClaw
- **Required Change**: None

### Touchpoint 8: Skills and container assets
- **Finding**: No changes needed to skills/ or container/TOOLS.md
- **Required Change**: None

### Touchpoint 9: Worker source (src/)
- **Finding**: No changes needed to gateway/env.ts or durable-objects config
- **Required Change**: None

### Touchpoint 10: Provider/router
- **Finding**: Stale kilocode provider migration logic in config-writer.ts (lines 147-166) still correct. No new stale URL patterns.
- **Required Change**: None

## Provider/Router Sub-Investigation

For entries #1 (Qwen OAuth removal), #3 (xAI Responses API), #4 (xAI onboard), #5 (MiniMax image gen), #18 (MiniMax model removal):

| Question | Answer |
|---|---|
| Does KiloClaw set credentials for this provider? | NO — kilocode provider only |
| Does KiloClaw inject model IDs referencing this provider? | NO — model IDs from KiloCode API |
| Does the KiloCode native provider depend on this provider plugin? | NO — standalone built-in |
| Does this provider change affect KiloCode API router request shapes? | NO — only affects direct provider usage |
| Are there stale provider URL patterns in config-writer.ts? | Only `/api/openrouter/` and `https://api.kilo.ai/api/gateway/` — no new patterns needed |
| **Conclusion** | No provider/router changes needed |

## Version String Updates (from step1/version-string-search.md)

Files flagged NEEDS_UPDATE:
1. `Dockerfile:45` — update `openclaw@2026.3.24` to `openclaw@2026.3.28`
2. `.dev.vars.example:57` — update `OPENCLAW_VERSION=2026.3.24` to `OPENCLAW_VERSION=2026.3.28`
3. `e2e/docker-image-testing.md:144` — update expected version string from `2026.3.24` to `2026.3.28`

## Dependency Impact Analysis

Analysis of whether openclaw dependency changes (D1-D6) affect KiloClaw directly:

| Dependency | Package | In KiloClaw? | In Controller? | Impact |
|---|---|---|---|---|
| D1 | `@buape/carbon` | NO | NO | NOT AFFECTED |
| D2 | `@pierre/diffs` | NO | NO | NOT AFFECTED |
| D3 | `@matrix-org/matrix-sdk-crypto-nodejs` | NO | NO | NOT AFFECTED |
| D4 | `matrix-js-sdk` | NO | NO | NOT AFFECTED |
| D5 | `openclaw/plugin-sdk` | NO | NO | NOT AFFECTED |
| D6 | Pierre themes (JSON imports) | NO | NO | NOT AFFECTED |

KiloClaw's dependencies are: `@kilocode/db`, `@kilocode/encryption`, `@kilocode/kiloclaw-secret-catalog`, `@kilocode/worker-utils`, `drizzle-orm`, `hono`, `jose`, `zod`. Controller's dependencies are: `hono`, `zod`. None overlap with openclaw's changed dependencies.

## Summary

| File | Change Required | Reason |
|---|---|---|
| `kiloclaw/Dockerfile` | YES | Version bump `openclaw@2026.3.24` → `openclaw@2026.3.28` on line 45 |
| `kiloclaw/.dev.vars.example` | YES | Version string `OPENCLAW_VERSION=2026.3.24` → `2026.3.28` on line 57 |
| `kiloclaw/e2e/docker-image-testing.md` | YES | Expected version comment `2026.3.24` → `2026.3.28` on line 144 |
| `kiloclaw/controller/src/bootstrap.ts` | NO | All CLI flags and config unchanged |
| `kiloclaw/controller/src/config-writer.ts` | NO | All onboard flags, config keys, migration logic still valid |
| `kiloclaw/controller/src/pairing-cache.ts` | NO | CLI commands, file paths, TTLs unchanged |
| `kiloclaw/controller/src/openclaw-version.ts` | NO | Version regex still matches |
| `kiloclaw/src/gateway/env.ts` | NO | All env var mappings unchanged |
| `kiloclaw/src/durable-objects/kiloclaw-instance/config.ts` | NO | No changes needed |
| `kiloclaw/skills/` | NO | No changes needed |
| `kiloclaw/container/TOOLS.md` | NO | No changes needed |
