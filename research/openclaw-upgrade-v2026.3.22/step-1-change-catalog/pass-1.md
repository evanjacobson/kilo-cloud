# Pass 1 — Change Catalog for OpenClaw v2026.3.22

## Methodology

### Codebase Investigation Summary

Files examined to determine KiloClaw's OpenClaw surface:

1. **`kiloclaw/Dockerfile`** — Installs `openclaw@2026.3.13` globally, runs `openclaw onboard`, installs `openclaw-channel-streamchat` plugin, installs Chromium (for browser tool), configures `/root/.openclaw` and `/root/clawd` directories.

2. **`kiloclaw/controller/src/config-writer.ts`** — Generates `openclaw.json` config:
   - Gateway: port 3001, mode local, bind loopback, auth token
   - Channels: Telegram, Discord, Slack, StreamChat (via `plugins.load.paths`)
   - Exec: host=gateway, security=allowlist, ask=on-miss
   - Browser: enabled=true, headless=true, noSandbox=true
   - Models/providers: kilocode provider management
   - Agents: defaults.model.primary, defaults.models allowlist removal
   - Tools: profile=full
   - Update: checkOnStart=false
   - Hooks: gmail preset
   - Plugins: entries for telegram, discord, slack, streamchat
   - MCP: mcporter.json for AgentCard, Linear MCP servers

3. **`kiloclaw/controller/src/bootstrap.ts`** — Bootstrap sequence:
   - Env decryption (KILOCLAW_ENC_* vars)
   - Directory setup (/root/.openclaw, /root/clawd)
   - Feature flags (npm-global-prefix, pip-global-prefix, uv-global-prefix, kilo-cli)
   - GitHub config (gh CLI)
   - Linear config (MCP)
   - Runs `openclaw onboard` (first boot) or `openclaw doctor --fix` (subsequent)
   - TOOLS.md sections management
   - mcporter config
   - Gateway args: `--port 3001 --verbose --allow-unconfigured --bind loopback`

4. **`kiloclaw/controller/src/supervisor.ts`** — Spawns `openclaw gateway ...` as a supervised child process.

5. **`kiloclaw/controller/src/pairing-cache.ts`** — References `CLAWDBOT_STATE_DIR` as a legacy fallback for `resolveOpenClawStateDir()`.

6. **`kiloclaw/controller/src/index.ts`** — Full controller: creates supervisor with `['gateway', ...gatewayArgs]`, manages gateway lifecycle.

7. **`kiloclaw/src/gateway/env.ts`** — Worker-side env var building: passes OPENCLAW_GATEWAY_TOKEN, KILOCODE_API_KEY, channel tokens, exec settings, feature flags, etc.

### Key KiloClaw Dependencies on OpenClaw

- **Config schema** (`openclaw.json`): gateway, channels, plugins, exec, browser, tools, agents, update, hooks, models
- **CLI commands**: `openclaw onboard`, `openclaw doctor --fix`, `openclaw gateway`, `openclaw --version`
- **Environment variables**: `OPENCLAW_*` prefix, `OPENCLAW_CONFIG_PATH`, `OPENCLAW_STATE_DIR`, `OPENCLAW_NO_RESPAWN`, `OPENCLAW_GATEWAY_TOKEN`
- **Legacy env fallback**: `CLAWDBOT_STATE_DIR` used in `pairing-cache.ts`
- **Plugin loading**: `plugins.load.paths` for streamchat, `plugins.entries` for telegram/discord/slack
- **Plugin SDK**: streamchat plugin is external (`openclaw-channel-streamchat`), uses OpenClaw plugin APIs
- **Browser**: configured headless Chromium, no sandbox
- **Exec**: gateway-hosted, allowlist security
- **Gateway**: supervised process, health monitoring, proxy, WebSocket
- **Channels**: Telegram, Discord, Slack, StreamChat (primary UI channel)

### Duplicate Detection

The following 9 items appear twice in the Fixes section of the release notes. Each is cataloged once under its first occurrence; duplicates are noted but not assigned separate IDs:

1. Media/Windows security (lines 104, 192)
2. Security/pairing (lines 106, 175)
3. Memory/core tools (lines 107, 318)
4. Web tools/Exa (lines 108, 193)
5. Nostr/security (lines 110, 176)
6. Synology Chat/security (lines 111, 177)
7. Agents/default timeout (lines 112, 194)
8. Plugins/Matrix KeyedAsyncQueue (lines 109, 295)
9. Slack/embedded delivery (lines 321, 322)

Unique items: 303 (18 Breaking + 74 Changes + 211 unique Fixes)

---

## Breaking Changes (B1–B18)

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| B1 | Plugin | `openclaw plugins install` now prefers ClawHub over npm for npm-safe names | POSSIBLE | KiloClaw installs streamchat plugin from GitHub in Dockerfile (`npm install -g github:...`), not via `openclaw plugins install`. But any user-initiated plugin installs would be affected. |
| B2 | Browser | Remove legacy Chrome extension relay path, `driver: "extension"`, `browser.relayBindHost` | POSSIBLE | KiloClaw configures `browser.enabled=true`, `browser.headless=true`, `browser.noSandbox=true`. Does not use extension relay or relayBindHost. But the `doctor --fix` migration path runs on every boot, which could modify browser config. |
| B3 | Model | Standardize image generation on `image_generate` tool, remove old nano-banana-pro path | NONE | KiloClaw does not configure image generation models or the nano-banana-pro skill. |
| B4 | Model | Remove bundled `nano-banana-pro` skill wrapper, use `agents.defaults.imageGenerationModel` | NONE | KiloClaw does not configure image generation. |
| B5 | Plugin | New plugin SDK surface `openclaw/plugin-sdk/*`; `openclaw/extension-api` removed | INDIRECT | KiloClaw's streamchat plugin (`openclaw-channel-streamchat`) is external and likely imports from the OpenClaw plugin API. If it uses `openclaw/extension-api`, it will break. |
| B6 | Plugin | Require `ChannelMessageActionAdapter.describeMessageTool(...)` for message tool discovery; legacy adapters removed | INDIRECT | Same as B5 — affects external streamchat plugin if it used legacy adapter methods. |
| B7 | Channel | New Matrix plugin backed by `matrix-js-sdk` | NONE | KiloClaw does not use Matrix. |
| B8 | Config | Remove legacy `CLAWDBOT_*` and `MOLTBOT_*` env name compatibility | CERTAIN | `kiloclaw/controller/src/pairing-cache.ts` line 103 references `CLAWDBOT_STATE_DIR` as a fallback. This fallback will no longer work in OpenClaw itself, and the code comment references `openclaw paths.ts:65`. While the controller's own code just reads the env var directly, the underlying OpenClaw runtime will no longer honor `CLAWDBOT_STATE_DIR`. |
| B9 | Config | Remove legacy `.moltbot` state-dir and `moltbot.json` auto-detection/migration fallback | NONE | KiloClaw containers always create `/root/.openclaw`, never used `.moltbot`. |
| B10 | Exec | Block build-tool JVM injection env vars and restrict Gradle init script redirect from exec environment | LIKELY | KiloClaw configures `tools.exec.host=gateway` with security/ask settings. This changes exec sandbox env filtering which affects exec behavior on KiloClaw instances. |
| B11 | Channel | Discord: switch native command deployment to Carbon reconcile by default | POSSIBLE | KiloClaw configures Discord channel when DISCORD_BOT_TOKEN is set. This changes Discord slash command deployment behavior, which could affect Discord-connected KiloClaw instances. |
| B12 | Security | Treat `time` as transparent dispatch wrapper in exec allowlist evaluation | POSSIBLE | KiloClaw uses exec allowlist security. This changes allowlist evaluation semantics. |
| B13 | Security | Voice-call webhooks: reject missing provider signature headers, reduce pre-auth body budget | NONE | KiloClaw does not use voice-call webhooks. |
| B14 | Channel | Matrix: stop dropped room chatter from refreshing thread bindings | NONE | KiloClaw does not use Matrix. |
| B15 | Channel | Matrix: durably dedupe inbound room events across gateway restarts | NONE | KiloClaw does not use Matrix. |
| B16 | Channel | Agents/media replies: migrate browser/canvas/nodes snapshot outputs onto `details.media` | POSSIBLE | KiloClaw uses browser tool. If agents generate media from browser snapshots, the output format changes. |
| B17 | Channel | Android/contacts: escape SQL LIKE wildcards in contact queries | NONE | KiloClaw does not use Android. |
| B18 | Gateway | Include reset/deleted archived sessions in usage totals | POSSIBLE | KiloClaw instances expose the usage view via Control UI. This changes what usage data is visible. |

## Changes (C1–C74)

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| C1 | CLI | Add native `openclaw skills search/install/update` flows + ClawHub plugin install path | NONE | KiloClaw doesn't use skill install flows; skills are pre-installed in the Docker image. |
| C2 | Plugin | Add Claude marketplace registry resolution and marketplace installs | NONE | KiloClaw doesn't use marketplace installs. |
| C3 | CLI | Add owner-gated `/plugins` and `/plugin` chat commands | POSSIBLE | These new commands would be available to KiloClaw users. `commands.plugins` config gating may need attention. |
| C4 | CLI | Allow package-manager installs from GitHub main via `openclaw update --tag main` | NONE | KiloClaw disables update checks (`update.checkOnStart=false`). |
| C5 | Plugin | Add Codex, Claude, Cursor bundle discovery/install, map bundles to OpenClaw skills | POSSIBLE | Bundle discovery could activate automatically on KiloClaw instances. |
| C6 | CLI | Route hook-pack install/update through `openclaw plugins`, keep hooks focused on visibility | POSSIBLE | KiloClaw configures hooks for Gmail preset. Hook management CLI changes could affect hook behavior. |
| C7 | Model | Switch default OpenAI model to `openai/gpt-5.4`, centralize OpenAI defaults | POSSIBLE | KiloClaw sets `agents.defaults.model.primary` from `KILOCODE_DEFAULT_MODEL` env var. If a user hasn't set a model and the kilocode provider falls through to OpenAI, the default changes. |
| C8 | Model | Add per-agent thinking/reasoning/fast defaults and auto-revert disallowed model overrides | POSSIBLE | Affects model selection behavior on KiloClaw instances. |
| C9 | CLI | Add `/btw` side-question command | NONE | New user-facing command, no config impact. |
| C10 | Exec | Add pluggable sandbox backends with OpenShell backend | NONE | KiloClaw uses `exec.host=gateway` (no sandbox). |
| C11 | Exec | Add core SSH sandbox backend | NONE | KiloClaw uses `exec.host=gateway` (no sandbox). |
| C12 | Browser | Support `browser.profiles.<name>.userDataDir` for Chromium-based browsers | NONE | KiloClaw uses headless Chromium without profiles. |
| C13 | Plugin | Make enabled bundle MCP servers expose tools in embedded Pi | POSSIBLE | Could affect MCP tool availability on KiloClaw instances if bundles auto-activate. |
| C14 | Plugin | Move OpenRouter, GitHub Copilot, OpenAI Codex provider logic into bundled plugins | POSSIBLE | Changes provider loading architecture. KiloClaw uses the kilocode provider, but users might configure other providers. |
| C15 | Model | Add `anthropic-vertex` provider for Claude via Google Vertex AI | NONE | New provider, opt-in. |
| C16 | Plugin | Add bundled Chutes provider plugin | NONE | New provider, opt-in. |
| C17 | Plugin | Add Exa web-search plugin | NONE | New plugin, opt-in. |
| C18 | Plugin | Add Tavily web-search plugin | NONE | New plugin, opt-in. |
| C19 | Plugin | Add Firecrawl web-search/scrape plugin | NONE | New plugin, opt-in. |
| C20 | Model | Add `gpt-5.4-mini` and `gpt-5.4-nano` support in OpenAI provider | NONE | New model support, opt-in. |
| C21 | Other | Control UI: add expand-to-canvas button, in-app session navigation | NONE | UI enhancement, no config impact. |
| C22 | Other | Control UI: unify theme border radii, add Roundness slider | NONE | UI enhancement, no config impact. |
| C23 | Other | Control UI: improve usage overview styling and localization | NONE | UI enhancement. |
| C24 | Other | Control UI: drop empty session-detail placeholder card | NONE | UI enhancement. |
| C25 | Other | Android: dark theme across onboarding/post-onboarding | NONE | Android only. |
| C26 | Other | Android/Talk: move TTS behind gateway `talk.speak` | NONE | Android only. |
| C27 | Other | Android/nodes: add `callLog.search` + Call Log permission | NONE | Android only. |
| C28 | Other | Android/nodes: add `sms.search` + SMS permission | NONE | Android only. |
| C29 | Channel | Telegram: add per-account custom Bot API endpoint support | POSSIBLE | KiloClaw configures Telegram. New config option available but not required. |
| C30 | Channel | Telegram: auto-rename DM forum topics with LLM labels | POSSIBLE | KiloClaw configures Telegram. New behavior may activate on Telegram-connected instances. |
| C31 | Channel | Telegram: add `topic-edit` action for forum topic renames | NONE | New Telegram action, opt-in. |
| C32 | Channel | Telegram: add `silentErrorReplies` setting (default off) | NONE | Default off, opt-in. |
| C33 | Channel | Feishu: add interactive approval/quick-action cards | NONE | KiloClaw does not use Feishu. |
| C34 | Channel | Feishu: add ACP and subagent session binding | NONE | KiloClaw does not use Feishu. |
| C35 | Channel | Feishu: add reasoning stream support | NONE | KiloClaw does not use Feishu. |
| C36 | Channel | Feishu: add identity-aware card headers/footers | NONE | KiloClaw does not use Feishu. |
| C37 | Channel | Matrix: add `allowBots` room policy | NONE | KiloClaw does not use Matrix. |
| C38 | Channel | Matrix: add `allowPrivateNetwork` opt-in | NONE | KiloClaw does not use Matrix. |
| C39 | Model | MiniMax: add M2.7 models, update default | NONE | KiloClaw doesn't configure MiniMax specifically. |
| C40 | Model | MiniMax: map `/fast` to highspeed models | NONE | KiloClaw doesn't configure MiniMax specifically. |
| C41 | Model | MiniMax: raise context-window/max-token/pricing metadata | NONE | Model metadata update. |
| C42 | Model | MiniMax: add M2, M2.1, M2.1-highspeed catalog entries | NONE | Model catalog addition. |
| C43 | Plugin | MiniMax: merge API and OAuth plugin surfaces into single plugin | NONE | KiloClaw doesn't configure MiniMax. |
| C44 | Model | Align bundled MiniMax runtime with Pi 0.61.1 | NONE | Internal runtime alignment. |
| C45 | Model | GitHub Copilot: allow forward-compat dynamic model ids | NONE | New model support. |
| C46 | Model | xAI: sync Grok catalog to current Pi-backed IDs and pricing | NONE | Model catalog update. |
| C47 | Model | xAI: map `/fast` to Grok fast model family | NONE | Model fast-mode mapping. |
| C48 | CLI | `config set` with SecretRef, provider builder, JSON/batch, --dry-run | POSSIBLE | Changes to `config set` could affect any user or automation that modifies openclaw.json. |
| C49 | Model | Z.AI: sync GLM catalog to current Pi metadata | NONE | Model catalog update. |
| C50 | Model | Mistral: sync default pricing metadata | NONE | Model pricing update. |
| C51 | Plugin | Xiaomi: switch to `/v1` endpoint, add MiMo V2 models | NONE | KiloClaw doesn't configure Xiaomi. |
| C52 | Other | Agents: notify users on followup auto-compaction start/finish | NONE | UX improvement, no config impact. |
| C53 | Plugin | Memory: let active memory plugin register system-prompt section | NONE | Memory plugin API change, no KiloClaw config impact. |
| C54 | Gateway | Health monitor: add configurable stale-event thresholds and restart limits | POSSIBLE | KiloClaw runs the gateway with health monitoring. New config options could affect gateway restart behavior. |
| C55 | Plugin | Plugins: broaden plugin surface for app-server integrations with channel-aware commands | POSSIBLE | Plugin API expansion could affect channel plugin behavior. |
| C56 | Plugin | Plugins: add `onConversationBindingResolved(...)` callback | NONE | Plugin API addition, opt-in. |
| C57 | Plugin | Context engines: expose `delegateCompactionToRuntime(...)` on plugin SDK | NONE | Plugin SDK addition, opt-in. |
| C58 | Plugin | Context engines: pass embedded runner `modelId` into `assemble()` | NONE | Plugin API change, no KiloClaw config impact. |
| C59 | Plugin | Context engines: add transcript maintenance rewrites | NONE | Plugin API addition. |
| C60 | Other | Skills: preserve skills via compact catalog fallback when prompt exceeds limit | NONE | Skills prompt management, no config impact. |
| C61 | Other | Hooks: keep repo-local hooks disabled until explicitly enabled, block shadowing | POSSIBLE | KiloClaw enables hooks with gmail preset. Hook loading behavior changes. |
| C62 | Security | Reject remote marketplace manifests with external installation paths | NONE | Security hardening, doesn't affect KiloClaw's installation method. |
| C63 | Gateway | Clarify empty URL allowlist behavior, document `allowUrl: false` | NONE | Documentation/behavior clarification. |
| C64 | Security | Harden read-only SecretRef command paths | NONE | Internal hardening. |
| C65 | Security | Scope message SecretRef resolution, harden doctor/status paths | POSSIBLE | KiloClaw runs `openclaw doctor --fix` on every boot. Hardened doctor paths could change behavior. |
| C66 | Build | Emit `dist/cli/memory-cli.js` as stable entry for `memory_search` | POSSIBLE | Changes how memory_search tool loads at runtime. Could affect KiloClaw if the old hashed path was relied upon. |
| C67 | Plugin | Add public `openclaw/plugin-sdk/testing` surface | NONE | Testing-only addition. |
| C68 | Other | Update embedded Pi steering docs for current upstream behavior | NONE | Documentation update. |
| C69 | Doctor | Start splitting doctor provider checks into `src/commands/doctor/providers/*` | POSSIBLE | KiloClaw runs `openclaw doctor --fix`. Refactored doctor checks should produce same behavior but could have regressions. |
| C70 | Other | Remove legacy channel shim directories, point imports at extension-owned implementations | POSSIBLE | Internal refactor but could affect plugin loading paths. |
| C71 | Other | Docs: Zalo marketplace-bot support matrix clarification | NONE | Documentation only. |
| C72 | Other | Docs: add community DingTalk plugin listing | NONE | Documentation only. |
| C73 | Other | Docs: add community QQbot plugin listing | NONE | Documentation only. |
| C74 | Other | Docs: add community wecom plugin listing | NONE | Documentation only. |

## Fixes (F1–F211)

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| F1 | Other | Web tools/search provider lists: keep onboarding provider lists alphabetical | NONE | Onboarding provider list ordering, no config impact. |
| F2 | Security | Media/Windows: block remote-host `file://` URLs and UNC paths | NONE | Windows-only fix. KiloClaw runs on Linux (Debian). |
| F3 | Gateway | Gateway/discovery: fail closed on unresolved Bonjour/DNS-SD endpoints | POSSIBLE | KiloClaw runs gateway in local mode with loopback binding, but discovery behavior changes. |
| F4 | Security | Security/pairing: bind iOS setup codes to intended node profile | NONE | iOS-only pairing fix. KiloClaw uses auto-approve devices. |
| F5 | Other | Memory/core tools: register `memory_search` and `memory_get` independently | NONE | Memory tool registration fix. No KiloClaw config impact. |
| F6 | Plugin | Web tools/Exa: align bundled Exa plugin with current API | NONE | Exa plugin fix, KiloClaw doesn't configure Exa. |
| F7 | Plugin | Matrix: move `KeyedAsyncQueue` imports to stable `plugin-sdk/core` | NONE | Matrix plugin fix. |
| F8 | Channel | Nostr/security: enforce inbound DM policy before decrypt | NONE | Nostr channel fix. KiloClaw doesn't use Nostr. |
| F9 | Channel | Synology Chat/security: bind replies to stable `user_id` | NONE | Synology Chat fix. KiloClaw doesn't use Synology Chat. |
| F10 | Other | Agents/default timeout: raise from 600s to 48h | LIKELY | KiloClaw instances run long agent sessions. This affects default timeout for all KiloClaw users who haven't explicitly configured a timeout. |
| F11 | Gateway | Gateway/startup: load bundled channel plugins from compiled `dist/extensions` | LIKELY | This changes gateway startup behavior. KiloClaw boots the gateway on every start. Faster cold starts benefit KiloClaw. |
| F12 | Gateway | Gateway/startup: prewarm primary model before channel startup | LIKELY | KiloClaw users experienced first-message failures after boot. This directly addresses that by prewarming the model. |
| F13 | CLI | CLI/startup: lazy-load channel add and root help paths | NONE | CLI startup optimization, doesn't affect gateway mode. |
| F14 | CLI | Configure/startup: move outbound send-deps into lightweight helper | NONE | `openclaw configure` optimization, not used by KiloClaw. |
| F15 | CLI | CLI/auth choice: lazy-load plugin/provider fallback resolution | NONE | CLI auth choice optimization. |
| F16 | Gateway | Gateway/Discord startup: load only configured channel plugins, lazy-load Discord | POSSIBLE | KiloClaw configures Discord when token is present. Lazy-loading could improve startup. |
| F17 | Other | Agents/inbound: lazy-load media/link understanding for plain-text turns | NONE | Agent optimization, transparent. |
| F18 | Other | Agents/openai-compatible: deduplicate repeated tool call ids | NONE | Tool call dedup fix, transparent to KiloClaw. |
| F19 | Other | Agents/openai-responses: strip `prompt_cache_key`/`prompt_cache_retention` for non-OpenAI endpoints | NONE | API compatibility fix for third-party providers. |
| F20 | Model | Models/openai-completions: default to omit `strict` fields for non-native providers | NONE | API compatibility fix for third-party providers. |
| F21 | Model | Models/OpenRouter: fetch uncatalogued model metadata on first use | NONE | OpenRouter-specific fix. |
| F22 | Other | Control UI/session routing: preserve external delivery routes in webchat | POSSIBLE | KiloClaw uses StreamChat as primary channel and Control UI. Session routing between them matters. |
| F23 | Channel | Telegram/replies: set `allow_sending_without_reply` on sends | POSSIBLE | KiloClaw configures Telegram. Fixes dropped replies when parent message deleted. |
| F24 | Channel | Telegram/polling: hard-timeout stuck `getUpdates` requests | POSSIBLE | KiloClaw configures Telegram. Fixes polling stalls. |
| F25 | Other | Android/location: drop late callbacks after timeout | NONE | Android only. |
| F26 | Other | Android/pairing: resolve portless secure URLs to 443 | NONE | Android only. |
| F27 | Other | Android/canvas: ignore bridge messages from non-bundled pages | NONE | Android only. |
| F28 | CLI | CLI/status: keep `status --json` clean by skipping plugin scans | NONE | CLI status fix. |
| F29 | Channel | WhatsApp/reconnect: restore append recency filter, handle Long timestamps | NONE | WhatsApp-specific fix. KiloClaw doesn't configure WhatsApp directly (streamchat is the primary channel). |
| F30 | Channel | WhatsApp/login: wait for pending creds writes before reopening | NONE | WhatsApp-specific fix. |
| F31 | Other | Android/canvas: serialize A2UI action-status event strings | NONE | Android only. |
| F32 | Other | Android/camera: recycle bitmaps in `camera.snap` | NONE | Android only. |
| F33 | Other | Control UI/logging: avoid eager temp-dir resolution in browser logger | POSSIBLE | Could affect Control UI stability on KiloClaw dashboard. |
| F34 | Other | Control UI/chat sessions: show human-readable labels in session dropdown | NONE | UI fix, cosmetic. |
| F35 | Channel | Telegram/replies: ignore malformed non-string reply text/caption fields | POSSIBLE | KiloClaw configures Telegram. Prevents crash on malformed replies. |
| F36 | Other | Control UI/dashboard: preserve structured gateway shutdown reasons | POSSIBLE | Affects Control UI dashboard on KiloClaw. Better restart reason display. |
| F37 | Other | Android/chat: theme thinking dropdown and TLS trust dialogs | NONE | Android only. |
| F38 | Other | Node/startup: remove leftover debug `console.log` | NONE | Debug log removal, no functional impact. |
| F39 | Channel | Slack/startup: harden `@slack/bolt` import interop | LIKELY | KiloClaw configures Slack. Fixes Slack monitor crash after plugin-sdk bundling changes (B5). |
| F40 | Other | Control UI/model switching: preserve provider prefix when switching models | POSSIBLE | Affects Control UI model selection on KiloClaw dashboard. |
| F41 | Other | Control UI/storage: scope persisted settings by gateway base path | NONE | Multi-gateway dashboard fix. KiloClaw instances have one gateway each. |
| F42 | Other | Control UI/overview: keep language dropdown aligned with persisted locale | NONE | UI localization fix. |
| F43 | Other | macOS/node service startup: use `openclaw node start/stop --json` | NONE | macOS only. |
| F44 | Other | ACP/gateway startup: use direct Telegram/Discord helpers, prepend Node bin to PATH | POSSIBLE | KiloClaw uses Telegram and Discord. ACP startup path changes could affect channel behavior. |
| F45 | Channel | WhatsApp/active-listener: pin registry to globalThis singleton | NONE | WhatsApp-specific fix. |
| F46 | Gateway | Gateway/probe: honor `--timeout` for local loopback probes | POSSIBLE | KiloClaw runs gateway on loopback. Probe timeouts affect health checks. |
| F47 | Config | Config/startup: keep bundled web-search allowlist on lightweight manifest path | POSSIBLE | Config validation startup change. KiloClaw boots with config validation. |
| F48 | Gateway | Gateway/chat.send: persist uploaded image references across reloads/compaction | NONE | Chat.send image persistence fix. Transparent to KiloClaw. |
| F49 | Other | Android/canvas: recycle snapshot bitmaps | NONE | Android only. |
| F50 | Other | Android/theme: switch status bar icon contrast | NONE | Android only. |
| F51 | Gateway | Gateway/openresponses: preserve assistant commentary in `/v1/responses` | NONE | OpenResponses API fix. Transparent to KiloClaw. |
| F52 | Other | Android/Talk: serialize TalkModeManager player teardown | NONE | Android only. |
| F53 | Channel | WhatsApp/reconnect: preserve last inbound timestamp across reconnects | NONE | WhatsApp-specific fix. |
| F54 | Gateway | Gateway/network discovery: guard interface enumeration for WSL2/restricted hosts | NONE | WSL2/restricted host fix. KiloClaw runs on Fly.io Linux VMs. |
| F55 | Gateway | Gateway/bonjour: suppress `@homebridge/ciao` IPv4-loss assertion | POSSIBLE | KiloClaw runs gateway which uses Bonjour for discovery. Interface churn on Fly VMs could trigger this. |
| F56 | Browser | Browser/launch: stop forcing extra blank tab on launch | POSSIBLE | KiloClaw configures browser.enabled=true. Affects browser tool behavior. |
| F57 | CLI | CLI/onboarding: import static provider definitions for onboarding helpers | NONE | Onboarding optimization. |
| F58 | Exec | Agents/exec: return plain-text error output for timeouts/non-success | POSSIBLE | KiloClaw uses exec with gateway host. Better error messages for exec failures. |
| F59 | CLI | CLI/config: make `config set --strict-json` enforce real JSON | NONE | CLI config set fix. Not directly used by KiloClaw. |
| F60 | CLI | CLI/Ollama onboarding: keep interactive model picker for explicit Ollama auth | NONE | Ollama-specific onboarding fix. |
| F61 | CLI | CLI/configure: clarify fresh-setup memory-search warnings | NONE | Configure flow fix. |
| F62 | Channel | Mattermost/threading: honor `replyToMode: "off"` for threaded posts | NONE | Mattermost-specific fix. |
| F63 | CLI | Onboarding/custom providers: store Azure endpoints with Responses API config shape | NONE | Azure-specific onboarding fix. |
| F64 | CLI | CLI/completion: reduce recursive completion-script churn, fix PowerShell | NONE | CLI completion fix. |
| F65 | Other | macOS/launch at login: stop emitting `KeepAlive` for launch agent | NONE | macOS only. |
| F66 | Channel | Mattermost/DM send: retry transient direct-channel creation failures | NONE | Mattermost-specific fix. |
| F67 | Security | Secrets/exec refs: require `--allow-exec` for exec SecretRefs in `secrets apply` | NONE | CLI secrets fix. Not used by KiloClaw. |
| F68 | Channel | Signal/runtime API: re-export `SignalAccountConfig` | NONE | Signal-specific fix. |
| F69 | Channel | Google Chat/runtime API: thin private barrel onto public SDK surface | NONE | Google Chat-specific fix. |
| F70 | CLI | Onboarding/custom providers: keep Azure AI Foundry endpoints on compatibility path | NONE | Azure-specific onboarding fix. |
| F71 | CLI | Make `openclaw update status` say `up to date` when versions match | NONE | CLI update status fix. KiloClaw disables updates. |
| F72 | Other | Agents/embedded transport errors: distinguish network failures from timeouts | NONE | Better error messages, transparent. |
| F73 | Security | Security/pairing: bind iOS setup codes to intended node profile (duplicate of F4) | NONE | Already cataloged as F4. |
| F74 | Channel | Nostr/security: enforce inbound DM policy before decrypt (duplicate of F8) | NONE | Already cataloged as F8. |
| F75 | Channel | Synology Chat/security: bind replies to stable user_id (duplicate of F9) | NONE | Already cataloged as F9. |
| F76 | Browser | Browser/node proxy: enforce `allowProfiles` across query/body profile params | NONE | Browser node proxy fix. KiloClaw uses headless browser, no node proxy. |
| F77 | Security | Security/device pairing: harden device.token.rotate deny handling (GHSA) | POSSIBLE | KiloClaw uses device pairing (AUTO_APPROVE_DEVICES=true). Security hardening affects pairing flow. |
| F78 | Security | Security/exec: remove `jq` from default safe-bin allowlist, fail closed on `jq env` | LIKELY | KiloClaw uses exec with allowlist security. `jq` is installed in the Docker image. Removing it from safe-bins means users need explicit approval to use `jq`. |
| F79 | Security | Security/exec: escape blank Hangul filler in approval prompts | NONE | UI-level fix for approval prompts. |
| F80 | Security | Security/exec: unify transparent dispatch-wrapper handling for approvals | POSSIBLE | Related to B12. Affects exec allowlist behavior on KiloClaw. |
| F81 | Security | Security/exec: harden macOS allowlist resolution, require fresh approval for inline eval | NONE | macOS-specific fix. |
| F82 | Security | Security/network: harden explicit-proxy SSRF pinning | NONE | Proxy SSRF fix. KiloClaw doesn't use explicit proxies. |
| F83 | Security | Security/Synology Chat: require explicit per-account webhook paths | NONE | Synology Chat security fix. |
| F84 | Browser | Browser/remote CDP: honor strict SSRF policy during remote CDP checks | NONE | Remote CDP fix. KiloClaw uses local headless Chromium. |
| F85 | Security | Media/security: bound remote-media error-body snippets with caps/timeouts | NONE | Security hardening, transparent. |
| F86 | Gateway | Gateway/auth: ignore spoofed loopback hops, block scope elevation in device approvals | POSSIBLE | KiloClaw uses AUTO_APPROVE_DEVICES=true and gateway auth. Scope blocking could affect auto-approval flow. |
| F87 | Gateway | Gateway/auth: clear self-declared scopes for device-less trusted-proxy sessions | POSSIBLE | KiloClaw uses trusted-proxy auth (REQUIRE_PROXY_TOKEN). This could affect Control UI sessions. |
| F88 | Security | Hardening: refresh stale device pairing requests and pending metadata | NONE | Pairing request cleanup, transparent. |
| F89 | Gateway | Gateway/auth: add regression coverage for device-less proxy sessions off privileged RPCs | NONE | Test-only change. |
| F90 | Security | Media/Windows: block remote-host file:// URLs (duplicate of F2) | NONE | Already cataloged as F2. |
| F91 | Plugin | Web tools/Exa: align Exa plugin with API (duplicate of F6) | NONE | Already cataloged as F6. |
| F92 | Other | Agents/default timeout: raise to 48h (duplicate of F10) | LIKELY | Already cataloged as F10. |
| F93 | CLI | CLI: avoid loading provider discovery during startup model normalization | NONE | CLI startup optimization. |
| F94 | Channel | Agents/Telegram: avoid rebuilding full model catalog on inbound replies | POSSIBLE | KiloClaw configures Telegram. Reduces Telegram message handling latency. |
| F95 | Other | Agents/models: cache `models.json` readiness by config/auth state | NONE | Performance optimization, transparent. |
| F96 | Gateway | Gateway/status: tolerate network interface discovery failures | POSSIBLE | KiloClaw runs on Fly.io VMs. Tolerating interface discovery failures improves resilience. |
| F97 | Gateway | Gateway/Linux: auto-detect nvm-managed Node TLS CA bundle | NONE | nvm-specific fix. KiloClaw installs Node directly, not via nvm. |
| F98 | Other | Google auth/Node 25: patch gaxios for native fetch without injecting window | NONE | Node 25 compatibility fix. KiloClaw uses Node 22. |
| F99 | Gateway | Gateway/status: resolve env-backed SecretRefs before probe auth checks | NONE | SecretRef resolution fix. KiloClaw doesn't use SecretRefs in gateway auth. |
| F100 | Gateway | Gateway/plugins: pin runtime webhook routes to startup registry | LIKELY | KiloClaw configures channel plugins (Telegram, Discord, Slack). Webhook route stability directly affects channel reliability. |
| F101 | Gateway | Gateway/restart: defer externally signaled restarts through idle drain | POSSIBLE | KiloClaw's supervisor restarts the gateway. Restart behavior changes could affect supervisor interaction. |
| F102 | Channel | Telegram/setup: seed fresh setups with `requireMention=true` for groups | LIKELY | KiloClaw runs `openclaw onboard` on fresh installs. This seeds Telegram group config with mention-gating, affecting new Telegram-connected instances. |
| F103 | Security | Inbound policy hardening: tighten callback/webhook sender checks across channels | NONE | Mattermost/Google Chat/Nextcloud/Twitch fix. KiloClaw doesn't use these. |
| F104 | Security | Webhooks/runtime: move auth earlier, tighten pre-auth body limits | POSSIBLE | Webhook auth tightening affects all webhook-based channels. Could affect Telegram/Discord/Slack webhook behavior. |
| F105 | Security | Email/webhook wrapping: sanitize sender/subject metadata | NONE | Email webhook fix. |
| F106 | Gateway | Gateway/chat: reap orphaned stale chat buffers after abort controller gone | NONE | Chat buffer cleanup, transparent. |
| F107 | Exec | Tools/apply-patch: revalidate workspace-only delete/directory targets before mutating | NONE | Apply-patch hardening, transparent. |
| F108 | Gateway | Gateway/config views: strip embedded credentials from URL fields | POSSIBLE | KiloClaw exposes config views via the controller. Credential stripping is security improvement. |
| F109 | Security | ACP/approvals: use canonical tool identity for prompting decisions | NONE | ACP approval fix, transparent. |
| F110 | Security | ACP: require admin scope for mutating internal actions | POSSIBLE | KiloClaw auto-approves devices. ACP scope requirements could affect admin action flows. |
| F111 | Security | Subagents/follow-ups: require controller ownership for `/subagents send` | NONE | Subagent security fix, transparent. |
| F112 | Other | Web search/onboarding: clarify provider labels and key prompts | NONE | Onboarding UI fix. |
| F113 | Other | macOS/canvas actions: keep unattended agent actions on trusted canvas surfaces | NONE | macOS only. |
| F114 | Other | Agents/compaction: extend run deadline during active compaction, abort on timeout | POSSIBLE | Compaction behavior change affects long sessions on KiloClaw. |
| F115 | Gateway | Gateway/Telegram shutdown: abort stalled polling on shutdown, keep watchdog timing | LIKELY | KiloClaw's supervisor sends SIGTERM on shutdown. This prevents zombie gateway processes. |
| F116 | Channel | Telegram/setup: warn when DMs on pairing without allowlist | POSSIBLE | KiloClaw runs doctor on boot. This new warning could appear in logs. |
| F117 | Doctor | Doctor/Telegram: replace empty group-allowlist false positive with first-run guidance | POSSIBLE | KiloClaw runs `openclaw doctor --fix` on boot. This changes doctor output for Telegram. |
| F118 | Doctor | Doctor/extensions: keep Matrix DM repairs on canonical path | NONE | Matrix-specific doctor fix. |
| F119 | Doctor | Doctor/refactor: centralize channel doctor semantics in static capability registry | POSSIBLE | KiloClaw runs `openclaw doctor --fix`. Refactored doctor semantics could change fix behavior. |
| F120 | Channel | Channels/plugins: fix Slack custom callback routing and repeat-click dedupe | POSSIBLE | KiloClaw configures Slack. Callback routing fix. |
| F121 | Channel | Slack/interactive replies: preserve `channelData.slack.blocks` through DM delivery | POSSIBLE | KiloClaw configures Slack. Block Kit rendering fix. |
| F122 | Channel | Feishu/actions: expand runtime action surface | NONE | Feishu-specific fix. |
| F123 | Channel | Feishu/topic threads: fetch full thread context | NONE | Feishu-specific fix. |
| F124 | Channel | Feishu/media: align native media handling across sends/downloads | NONE | Feishu-specific fix. |
| F125 | Channel | Feishu/webhooks: harden signed webhook verification | NONE | Feishu-specific fix. |
| F126 | Channel | Telegram/message send: forward `--force-document` through sendPayload path | POSSIBLE | KiloClaw configures Telegram. Image upload behavior fix. |
| F127 | Channel | Telegram/message chunking: preserve spaces/word boundaries in HTML rechunking | POSSIBLE | KiloClaw configures Telegram. Message formatting fix. |
| F128 | Model | Z.AI/onboarding: detect working default model for Coding Plan setup | NONE | Z.AI-specific onboarding fix. |
| F129 | Other | CI/onboarding smoke: surface fetch failures as workflow warnings | NONE | CI-only fix. |
| F130 | Model | Z.AI/onboarding: add `glm-5-turbo` to default Z.AI catalog | NONE | Z.AI-specific catalog addition. |
| F131 | Channel | Zalo Personal/group gating: stop reapplying dmPolicy.allowFrom to groups | NONE | Zalo-specific fix. |
| F132 | Channel | Zalo/plugin runtime: export `resolveClientIp` from SDK | NONE | Zalo-specific fix. |
| F133 | Other | Docker/live tests: mount CLI auth homes, derive Codex OAuth from JWT exp | NONE | Test infrastructure fix. |
| F134 | Gateway | Gateway/watch mode: restart on bundled-plugin package/manifest changes | NONE | Dev-mode watch fix. KiloClaw doesn't use watch mode. |
| F135 | Gateway | Gateway/watch mode: recreate plugin metadata after clean/stale dist | NONE | Dev-mode watch fix. |
| F136 | Other | Control UI: scope persisted session selection per gateway | NONE | Multi-gateway UI fix. |
| F137 | Model | Models/OpenAI Codex OAuth: start remote manual-input race for login | NONE | OpenAI Codex OAuth fix. |
| F138 | Other | Group mention gating: reject invalid/unsafe nested-repetition mentionPatterns | POSSIBLE | KiloClaw instances could have groups configured. Mention pattern validation hardening. |
| F139 | Browser | Browser/profiles: drop auto-created `chrome-relay` profile | NONE | Chrome relay profile removal. KiloClaw uses headless browser. |
| F140 | Other | CI/channel test routing: move built-in channel suites into test:channels | NONE | CI-only fix. |
| F141 | Gateway | Gateway/config validation: stop treating implicit default memory slot as required plugin | LIKELY | KiloClaw instances could hit this validation error on startup. Fixes false startup failure. |
| F142 | Channel | Tlon: honor explicit empty allowlists and defer cite expansion | NONE | Tlon-specific fix. |
| F143 | Channel | Tlon/DM auth: defer cited-message expansion until after DM authorization | NONE | Tlon-specific fix. |
| F144 | Gateway | Gateway/agent events: stop broadcasting false `seq gap` errors to clients | POSSIBLE | KiloClaw proxies gateway WebSocket events to clients. False errors visible in dashboard. |
| F145 | Other | Nodes/pending actions: re-check queued foreground actions against current policy | NONE | Node-specific fix. |
| F146 | Other | Windows/gateway status: accept `schtasks` alias for `Last Run Result` | NONE | Windows-only fix. |
| F147 | Other | ACP/acpx: resolve bundled plugin root from actual plugin directory | NONE | ACPX plugin path fix, transparent. |
| F148 | Gateway | Gateway/WS handshake: raise default pre-auth handshake timeout to 10s, add override env | POSSIBLE | KiloClaw proxies WebSocket connections. The controller already has its own WS_HANDSHAKE_TIMEOUT_MS. The gateway raising its default could improve connection reliability. |
| F149 | Gateway | Gateway/websocket: skip device-pairing enforcement when auth disabled | NONE | KiloClaw uses auth with token, not mode=none. |
| F150 | Other | Agents/usage tracking: stop forcing `supportsUsageInStreaming: false` on non-native providers | POSSIBLE | KiloClaw uses the kilocode provider which is OpenAI-compatible. Usage tracking fix could improve cost reporting. |
| F151 | Other | ACP/acpx: keep plugin-local installs under extensions/acpx, avoid lock churn | NONE | ACPX install path fix. |
| F152 | Other | Agents/compaction: rerun transcript repair after `session.compact()` | POSSIBLE | Compaction repair fix. Prevents Anthropic API errors from orphaned tool_result blocks. |
| F153 | Other | Agents/compaction: trigger overflow recovery from tool-result guard post-compaction | POSSIBLE | Compaction overflow fix. Prevents hard failures in long tool loops. |
| F154 | Other | macOS/exec approvals: harden HMAC verification with timing-safe compare | NONE | macOS-only fix. |
| F155 | Exec | Gateway/exec approvals: surface requested env override keys in approval prompts | POSSIBLE | KiloClaw uses exec with gateway host. Approval prompts show more context. |
| F156 | Channel | Telegram/network: preserve sticky IPv4 fallback across polling restarts | POSSIBLE | KiloClaw configures Telegram. Network stability fix for IPv6-unstable environments. |
| F157 | Other | Agents/compaction: write minimal boundary summaries for empty preparations | NONE | Compaction edge-case fix. |
| F158 | Model | Models/chat commands: keep version suffixes intact in `/model` command | NONE | Model command fix, transparent. |
| F159 | Gateway | Gateway/channels: serialize per-account channel startup to prevent EADDRINUSE | POSSIBLE | KiloClaw configures multiple channels. Prevents crash loops during multi-channel startup. |
| F160 | Channel | Discord: enforce strict DM component allowlist auth | POSSIBLE | KiloClaw configures Discord. DM component auth hardening. |
| F161 | Plugin | Stabilize plugin loader and Docker extension smoke | LIKELY | KiloClaw loads plugins in Docker. Plugin loader stability directly affects KiloClaw. |
| F162 | Channel | Telegram: stabilize pairing/session/forum routing and reply formatting tests | NONE | Test-only change. |
| F163 | Gateway | Gateway: harden OpenResponses file-context escaping | NONE | OpenResponses hardening, transparent. |
| F164 | Channel | LINE: harden Express webhook parsing to verified raw body | NONE | LINE-specific fix. |
| F165 | Exec | Exec: harden host env override handling across gateway and node | POSSIBLE | KiloClaw uses exec with gateway host. Env override hardening. |
| F166 | Other | Voice Call: enforce spoken-output contract, fix stream TTS silence regression | NONE | Voice call fix. KiloClaw doesn't use voice calls directly. |
| F167 | Model | xAI/models: rename Grok 4.20 catalog entries to GA IDs, normalize deprecated IDs | NONE | Model catalog rename. |
| F168 | Other | Agents/bootstrap warnings: move truncation warnings out of system prompt into per-turn body | POSSIBLE | Improves prompt-cache stability. Affects all KiloClaw sessions. |
| F169 | Channel | Telegram/DM topic session keys: route named-account DM topics through per-account key | POSSIBLE | KiloClaw configures Telegram. Session routing fix for DM topics. |
| F170 | Other | ACP/configured bindings: reinitialize stuck ACP sessions instead of reusing failed runtime | NONE | ACP session recovery fix, transparent. |
| F171 | Channel | Telegram/network: unify API/media fetches under sticky IPv4 fallback chain | POSSIBLE | KiloClaw configures Telegram. Network stability improvement. |
| F172 | Other | Agents/prompt composition: append bootstrap warnings to current-turn prompt, stable cache | POSSIBLE | Prompt composition change affects all sessions. |
| F173 | Channel | Synology Chat/multi-account: scope DM sessions by account and sender | NONE | Synology Chat-specific fix. |
| F174 | Channel | Telegram/security: add regression coverage for pinned fallback host overrides | NONE | Test-only change. |
| F175 | Other | Tools/image generation: add bundled fal image generation support | NONE | New image generation support, opt-in. |
| F176 | Gateway | Gateway/hooks: preserve immutable hook ingress provenance across async dispatch | POSSIBLE | KiloClaw uses hooks with gmail preset. Hook routing preservation matters. |
| F177 | Other | Messages/polls: treat zero-valued poll params as unset defaults | NONE | Poll parameter fix, transparent. |
| F178 | Model | xAI/web search: add missing Grok credential metadata | NONE | xAI-specific fix. |
| F179 | Other | Agents/session cache: sweep expired session cache entries opportunistically | NONE | Session cache cleanup, transparent. |
| F180 | Channel | WhatsApp: stabilize inbound monitor and setup tests | NONE | Test-only change. |
| F181 | Channel | Matrix: make onboarding status runtime-safe | NONE | Matrix-specific fix. |
| F182 | Channel | Channels: stabilize lane harness and monitor tests | NONE | Test-only change. |
| F183 | Other | Agents/compaction: add opt-in post-compaction JSONL truncation step | NONE | Opt-in compaction feature. |
| F184 | Channel | Telegram/routing: fail loud for unknown non-default Telegram accountId | POSSIBLE | KiloClaw configures Telegram. Fail-loud routing prevents silent misrouting. |
| F185 | Other | Web search: align onboarding/configure/finalize with plugin-owned contracts | NONE | Web search provider alignment. |
| F186 | Other | Agents/replay: sanitize malformed assistant tool-call replay blocks | NONE | Replay sanitization fix, transparent. |
| F187 | Channel | Discord/startup logging: report client initialization while connecting | NONE | Logging improvement, cosmetic. |
| F188 | Other | Agents/compaction safeguard: preserve split-turn context in capped retry fallback | NONE | Compaction safeguard fix, transparent. |
| F189 | Other | Agents/memory flush: keep transcript-hash dedup across flush retries | NONE | Memory flush dedup fix, transparent. |
| F190 | Channel | Discord/ACP: forward worker abort signals into ACP turns | POSSIBLE | KiloClaw configures Discord. Abort signal forwarding for timed-out jobs. |
| F191 | Other | ACP/Codex session replay: preserve hidden assistant thinking in ACP sessions | NONE | ACP Codex replay fix, transparent. |
| F192 | Gateway | Gateway/commands: keep `chat.send` slash-command UX, require admin for exec/phone | POSSIBLE | KiloClaw uses gateway. Admin scope requirement for `/exec` persistence could affect behavior. |
| F193 | Plugin | Plugins/Matrix: move KeyedAsyncQueue to stable SDK (duplicate of F7) | NONE | Already cataloged as F7. |
| F194 | Plugin | Plugins/context engines: enforce owner-aware registration on loader and SDK | NONE | Plugin security fix, transparent. |
| F195 | Plugin | Plugins/bundler TDZ: fix `RESERVED_COMMANDS` temporal dead zone error | LIKELY | This prevented device-pair, phone-control, and talk-voice plugins from registering. Could affect KiloClaw plugin loading. |
| F196 | Plugin | Plugins/imports: fix stale googlechat runtime-api imports and signal SDK re-exports | NONE | Google Chat/Signal-specific fix. |
| F197 | Plugin | Plugins/install precedence: keep bundled plugins ahead of auto-discovered globals | LIKELY | KiloClaw installs streamchat globally. This affects plugin load order — bundled plugins win by default but explicitly installed ones can override. |
| F198 | Plugin | Plugins/scoped ids: preserve scoped plugin ids during install/config keying | POSSIBLE | KiloClaw installs `@wunderchat/openclaw-channel-streamchat` which is scoped. ID preservation matters. |
| F199 | Other | Docs/Mintlify: fix MDX marker syntax on docs pages | NONE | Documentation fix. |
| F200 | Plugin | Plugins/runtime barrels: route extension imports through public SDK subpaths | LIKELY | Plugin loading path changes. Affects all plugins including those loaded by KiloClaw. |
| F201 | Other | Docs/security audit: document `allowedOrigins: ["*"]` risk | NONE | Documentation. |
| F202 | Plugin | Plugins/subagents: preserve gateway plugin subagent access across loader cache split | POSSIBLE | Plugin subagent access fix. Could affect plugin behavior on KiloClaw. |
| F203 | Plugin | Plugins/subagents: forward per-run provider/model overrides through plugin dispatch | NONE | Plugin subagent model override fix, transparent. |
| F204 | Other | Tests/OpenAI Codex auth: align login expectations with gpt-5.4 default | NONE | Test-only change. |
| F205 | Plugin | Plugins/Matrix TTS: send auto-TTS as native Matrix voice bubbles | NONE | Matrix-specific fix. |
| F206 | Plugin | Plugins/discovery: distinguish missing entry files from path escape violations | LIKELY | KiloClaw loads plugins from global npm paths. This affects plugin discovery error handling. |
| F207 | Plugin | Plugins/Matrix: accept shared send-tool media aliases, preserve voice intent | NONE | Matrix-specific fix. |
| F208 | Plugin | Plugins/runtime-api: pin extension runtime-api export surfaces with guardrails | NONE | Plugin API surface pinning, test coverage. |
| F209 | Plugin | Plugins/WhatsApp: share split-load singleton state for command registration | NONE | WhatsApp-specific fix. |
| F210 | Plugin | Plugins/update: let `openclaw plugins update` target tracked npm installs | NONE | CLI plugin update fix. |
| F211 | Other | Tests/CLI: reduce command-secret gateway test import pressure | NONE | Test-only change. |
| F212 | Gateway | Gateway/plugins: share plugin interactive callback routing across module graphs | POSSIBLE | KiloClaw configures channel plugins. Callback routing fix for Telegram Codex picker. |
| F213 | Plugin | Plugins/context engines: retry strict `assemble()` calls without `prompt` field | NONE | Context engine backward compat fix. |
| F214 | Plugin | Plugins/runtime state: share plugin-facing infra singleton across module graphs | POSSIBLE | Plugin singleton state sharing. Affects all plugins loaded by KiloClaw. |
| F215 | Channel | Discord/pickers: keep `/codex_resume --browse-projects` picker callbacks alive | POSSIBLE | KiloClaw configures Discord. Picker callback fix. |
| F216 | Other | Memory/core tools: register independently (duplicate of F5) | NONE | Already cataloged as F5. |
| F217 | Channel | Telegram/Mattermost message tool: keep button schemas optional in isolated sessions | POSSIBLE | KiloClaw configures Telegram. Prevents validation failure in sessions without active channel. |
| F218 | Other | Release/npm publish: fail on missing Control UI assets in tarball | NONE | Release process fix. |
| F219 | Channel | Slack/embedded delivery: suppress delivery-mirror, raise chunk fallback | POSSIBLE | KiloClaw configures Slack. Message delivery fix for embedded sessions. |
| F220 | Channel | Slack/embedded delivery (duplicate of F219) | POSSIBLE | Already cataloged as F219. |

Note: Items F73, F74, F75, F90, F91, F92, F193, F216, F220 are duplicates. The unique fix count is 211.

---

## Impact Summary (unique items only)

| Impact | Count |
|--------|-------|
| CERTAIN | 1 |
| LIKELY | 12 |
| POSSIBLE | 56 |
| INDIRECT | 1 |
| NONE | 233 |
| **Total unique** | **303** |
