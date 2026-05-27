# Change Catalog — OpenClaw v2026.3.22

## Summary
- Total release note line items: 312
- Duplicate line items: 9
- Total unique items cataloged: 303
- Impact breakdown:
  - CERTAIN: 10
  - LIKELY: 14
  - POSSIBLE: 76
  - INDIRECT: 0
  - NONE: 203

## Breaking Changes

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| B1 | Plugin | `openclaw plugins install` now prefers ClawHub over npm for npm-safe names | POSSIBLE | KiloClaw installs streamchat from GitHub in Dockerfile, not via `openclaw plugins install`. User-initiated plugin installs would be affected. |
| B2 | Browser | Remove legacy Chrome extension relay path, `driver: "extension"`, `browser.relayBindHost`; `doctor --fix` migrates to `existing-session`/`user` | LIKELY | KiloClaw runs `openclaw doctor --fix` on every boot. The doctor migration could modify browser config in `openclaw.json`, potentially conflicting with KiloClaw's own browser config patching (`browser.enabled=true`, `browser.headless=true`, `browser.noSandbox=true`). |
| B3 | Model | Standardize image generation on `image_generate` tool, remove old nano-banana-pro path | NONE | KiloClaw does not configure image generation models or the nano-banana-pro skill. |
| B4 | Model | Remove bundled `nano-banana-pro` skill wrapper; use `agents.defaults.imageGenerationModel` instead | NONE | KiloClaw does not configure image generation. |
| B5 | Plugin | New public plugin SDK surface `openclaw/plugin-sdk/*`; `openclaw/extension-api` removed with no compat shim | LIKELY | The streamchat plugin (`openclaw-channel-streamchat`) is a critical external dependency installed globally. It imports from OpenClaw's plugin API surface. With `openclaw/extension-api` removed, the plugin will fail to load unless already migrated to `openclaw/plugin-sdk/*`. |
| B6 | Plugin | Require `ChannelMessageActionAdapter.describeMessageTool(...)` for message discovery; legacy `listActions`, `getCapabilities`, `getToolSchema` removed | LIKELY | The streamchat plugin implements channel message handling and likely uses the legacy adapter methods. StreamChat is KiloClaw's primary web UI channel. |
| B7 | Channel | New Matrix plugin backed by `matrix-js-sdk` with migration guide | NONE | KiloClaw does not use Matrix. |
| B8 | Config | Remove legacy `CLAWDBOT_*` and `MOLTBOT_*` env name compatibility across runtime, installers, and test tooling | LIKELY | `pairing-cache.ts` references `CLAWDBOT_STATE_DIR` as a fallback in `resolveOpenClawStateDir()`. The container always creates `/root/.openclaw` and the env var is never set, so this is a dead path that should be cleaned up but won't cause runtime breakage. |
| B9 | Config | Remove legacy `.moltbot` state-dir and `moltbot.json` auto-detection/migration fallback | NONE | KiloClaw containers always create `/root/.openclaw`, never used `.moltbot`. |
| B10 | Exec | Block build-tool JVM injection (`MAVEN_OPTS`, `SBT_OPTS`, etc.), `GLIBC_TUNABLES`, `.NET` hijack from exec environment; restrict Gradle init redirect | LIKELY | KiloClaw configures `tools.exec.host=gateway` with security/ask settings. This changes exec sandbox env filtering, blocking env vars users may pass to JVM build tools. |
| B11 | Channel | Discord: switch native command deployment to Carbon reconcile by default | POSSIBLE | KiloClaw configures Discord when `DISCORD_BOT_TOKEN` is set. Changes Discord slash command deployment behavior. |
| B12 | Security | Treat `time` as transparent dispatch wrapper in exec allowlist evaluation and allow-always persistence | POSSIBLE | KiloClaw uses exec allowlist security. Changes allowlist evaluation semantics for `time` wrapper. |
| B13 | Security | Voice-call webhooks: reject missing provider signature headers, drop pre-auth body budget to 64KB/5s, cap concurrent pre-auth requests | NONE | KiloClaw does not use voice-call webhooks. |
| B14 | Channel | Matrix: stop dropped room chatter from refreshing thread bindings before message routing | NONE | KiloClaw does not use Matrix. |
| B15 | Channel | Matrix: durably dedupe inbound room events across gateway restarts | NONE | KiloClaw does not use Matrix. |
| B16 | Channel | Agents/media replies: migrate browser/canvas/nodes snapshot outputs onto `details.media` for collect-then-attach refactor | POSSIBLE | KiloClaw uses browser tool. If agents generate media from browser snapshots, the output format changes. |
| B17 | Channel | Android/contacts: escape literal `%` and `_` in contact-name SQL LIKE queries | NONE | Android only. |
| B18 | Gateway | Include reset and deleted archived session transcripts in usage totals and session discovery | POSSIBLE | KiloClaw instances expose the usage view via Control UI. Changes what usage data is visible. |

## Changes

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| C1 | CLI | Add native `openclaw skills search/install/update` flows + ClawHub plugin install path | NONE | KiloClaw doesn't use skill install flows; skills are pre-installed in Docker. |
| C2 | Plugin | Add Claude marketplace registry resolution, `plugin@marketplace` installs, marketplace listing | NONE | KiloClaw doesn't use marketplace installs. |
| C3 | CLI | Add owner-gated `/plugins` and `/plugin` chat commands with `commands.plugins` config gating | POSSIBLE | New commands available to KiloClaw users. Config gating may need attention. |
| C4 | CLI | Allow package-manager installs from GitHub `main` via `openclaw update --tag main` | NONE | KiloClaw disables update checks (`update.checkOnStart=false`). |
| C5 | Plugin | Add Codex, Claude, Cursor bundle discovery/install; map bundles into OpenClaw skills | LIKELY | Bundle discovery may auto-activate on KiloClaw instances if users have CLI configs present, injecting unexpected skills or settings. |
| C6 | CLI | Route hook-pack install/update through `openclaw plugins`; keep hooks focused on visibility | POSSIBLE | KiloClaw configures hooks for Gmail preset. Hook management CLI changes could affect hook behavior. |
| C7 | Model | Switch default OpenAI setup model to `openai/gpt-5.4`; centralize OpenAI defaults | LIKELY | KiloClaw routes through kilocode provider which may fall back to OpenAI defaults. Default model change affects fallback behavior. |
| C8 | Model | Add per-agent thinking/reasoning/fast defaults and auto-revert disallowed model overrides | POSSIBLE | Affects model selection behavior on KiloClaw instances. |
| C9 | CLI | Add `/btw` side-question command for quick tool-less answers | NONE | New user-facing command, no config impact. |
| C10 | Exec | Add pluggable sandbox backends; ship OpenShell backend with `mirror` and `remote` modes | NONE | KiloClaw uses `exec.host=gateway` (no sandbox). |
| C11 | Exec | Add core SSH sandbox backend with secret-backed key, certificate, and known_hosts inputs | NONE | KiloClaw uses `exec.host=gateway` (no sandbox). |
| C12 | Browser | Support `browser.profiles.<name>.userDataDir` for Chromium-based browsers via DevTools MCP | NONE | KiloClaw uses headless Chromium without profiles. |
| C13 | Plugin | Make enabled bundle MCP servers expose runnable tools in embedded Pi | POSSIBLE | Could affect MCP tool availability on KiloClaw instances if bundles auto-activate. |
| C14 | Plugin | Move OpenRouter, GitHub Copilot, OpenAI Codex provider/runtime logic into bundled plugins | POSSIBLE | Changes provider loading architecture. Users might configure these providers. |
| C15 | Model | Add core `anthropic-vertex` provider for Claude via Google Vertex AI | NONE | New provider, opt-in. |
| C16 | Plugin | Add bundled Chutes provider with plugin-owned auth and dynamic model discovery | NONE | New provider, opt-in. |
| C17 | Plugin | Add Exa web-search plugin with date filters, search-mode selection, content extraction | NONE | New plugin, opt-in. |
| C18 | Plugin | Add Tavily web-search plugin with `tavily_search` and `tavily_extract` tools | NONE | New plugin, opt-in. |
| C19 | Plugin | Add Firecrawl web-search/scrape plugin with `firecrawl_search` and `firecrawl_scrape` tools | NONE | New plugin, opt-in. |
| C20 | Model | Add native `gpt-5.4-mini` and `gpt-5.4-nano` support in OpenAI provider catalog | NONE | New model support, opt-in. |
| C21 | Other | Control UI: add expand-to-canvas button on chat bubbles and in-app session navigation | NONE | UI enhancement. |
| C22 | Other | Control UI: unify theme border radii across Claw/Knot/Dash; add Roundness slider | NONE | UI enhancement. |
| C23 | Other | Control UI: improve usage overview styling, localization, and responsive presentation | NONE | UI enhancement. |
| C24 | Other | Control UI: drop empty session-detail placeholder so usage stays single-column | NONE | UI enhancement. |
| C25 | Other | Android: add system-aware dark theme across onboarding and post-onboarding screens | NONE | Android only. |
| C26 | Other | Android/Talk: move TTS behind gateway `talk.speak`, switch to final-response audio | NONE | Android only. |
| C27 | Other | Android/nodes: add `callLog.search` + Call Log permission for call history search | NONE | Android only. |
| C28 | Other | Android/nodes: add `sms.search` + SMS permission for text message search | NONE | Android only. |
| C29 | Channel | Telegram: add per-account custom Bot API endpoint support for proxied/self-hosted deployments | POSSIBLE | New config option for Telegram-connected instances. Not required. |
| C30 | Channel | Telegram: auto-rename DM forum topics on first message with LLM-generated labels | LIKELY | Activates by default on Telegram-connected KiloClaw instances using DM forum topics. Visible behavior change with per-account overrides. |
| C31 | Channel | Telegram: add `topic-edit` action for forum topic renames and icon updates | NONE | New action, opt-in. |
| C32 | Channel | Telegram: add `silentErrorReplies` setting (default off) | NONE | Default off, opt-in. |
| C33 | Channel | Feishu: add structured interactive approval and quick-action launcher cards | NONE | KiloClaw does not use Feishu. |
| C34 | Channel | Feishu: add ACP and subagent session binding for DMs and topic conversations | NONE | KiloClaw does not use Feishu. |
| C35 | Channel | Feishu: add `onReasoningStream`/`onReasoningEnd` for streaming thinking tokens | NONE | KiloClaw does not use Feishu. |
| C36 | Channel | Feishu: add identity-aware structured card headers and note footers | NONE | KiloClaw does not use Feishu. |
| C37 | Channel | Matrix: add `allowBots` room policy for bot-to-bot communication | NONE | KiloClaw does not use Matrix. |
| C38 | Channel | Matrix: add per-account `allowPrivateNetwork` opt-in for internal homeservers | NONE | KiloClaw does not use Matrix. |
| C39 | Model | MiniMax: add M2.7 and M2.7-highspeed models; update default from M2.5 to M2.7 | NONE | KiloClaw doesn't configure MiniMax. |
| C40 | Model | MiniMax: map `/fast` and `params.fastMode` to `-highspeed` models | NONE | KiloClaw doesn't configure MiniMax. |
| C41 | Model | MiniMax: raise context-window, max-token, and pricing metadata to current upstream | NONE | Model metadata update. |
| C42 | Model | MiniMax: add M2, M2.1, M2.1-highspeed catalog entries | NONE | Model catalog addition. |
| C43 | Plugin | MiniMax: merge API and OAuth plugin surfaces into single default-on `minimax` plugin | NONE | KiloClaw doesn't configure MiniMax. |
| C44 | Model | Align bundled MiniMax runtime with upstream Pi 0.61.1 release | NONE | Internal runtime alignment. |
| C45 | Model | GitHub Copilot: allow forward-compat dynamic model ids without code updates | NONE | New model support. |
| C46 | Model | xAI: sync bundled Grok catalog to current Pi-backed IDs, limits, and pricing | NONE | Model catalog update. |
| C47 | Model | xAI: map `/fast` and `params.fastMode` to Grok fast model family | NONE | Model fast-mode mapping. |
| C48 | CLI | `config set` with SecretRef/provider builder, JSON/batch assignment, `--dry-run` validation | POSSIBLE | Changes to `config set` could affect user/automation config modifications. |
| C49 | Model | Z.AI: sync GLM catalog to current Pi metadata including 4.5/4.6 families | NONE | Model catalog update. |
| C50 | Model | Mistral: sync default metadata to current Pi pricing (no longer zero-cost) | NONE | Model pricing update. |
| C51 | Plugin | Xiaomi: switch to `/v1` OpenAI-compatible endpoint; add MiMo V2 Pro and Omni | NONE | KiloClaw doesn't configure Xiaomi. |
| C52 | Other | Agents: notify users when followup auto-compaction starts and finishes | NONE | UX improvement, no config impact. |
| C53 | Plugin | Memory: let active memory plugin register its own system-prompt section | NONE | Memory plugin API change, no KiloClaw config impact. |
| C54 | Gateway | Health monitor: add configurable stale-event thresholds/restart limits and per-channel overrides | LIKELY | KiloClaw's supervisor monitors gateway health. Changes to health monitor thresholds and restart limits affect how the gateway self-reports and triggers restarts. |
| C55 | Plugin | Plugins: broaden surface for app-server integrations with channel-aware commands and callbacks | POSSIBLE | Plugin API expansion could affect channel plugin behavior. |
| C56 | Plugin | Plugins: add `onConversationBindingResolved(...)` callback for post-approval reactions | NONE | Plugin API addition, opt-in. |
| C57 | Plugin | Context engines: expose `delegateCompactionToRuntime(...)` on public plugin SDK | NONE | Plugin SDK addition, opt-in. |
| C58 | Plugin | Context engines: pass embedded runner `modelId` into context-engine `assemble()` | NONE | Plugin API change, no KiloClaw config impact. |
| C59 | Plugin | Context engines: add transcript maintenance rewrites with overflow-recovery hardening | NONE | Plugin API addition. |
| C60 | Other | Skills: preserve all skills via compact catalog fallback before dropping entries on prompt overflow | NONE | Skills prompt management, no config impact. |
| C61 | Other | Hooks: keep repo-local `<workspace>/hooks` disabled until explicitly enabled; block name collisions with managed hooks | POSSIBLE | KiloClaw enables hooks with gmail preset. Hook loading behavior changes. |
| C62 | Security | Reject remote marketplace manifest entries that expand installation outside cloned repo | NONE | Security hardening for marketplace, doesn't affect KiloClaw's install method. |
| C63 | Gateway | Clarify empty URL allowlist treated as unset; document `allowUrl: false` as deny-all | NONE | Documentation/behavior clarification. |
| C64 | Security | Harden read-only SecretRef command paths and diagnostics | NONE | Internal hardening. |
| C65 | Security | Scope message SecretRef resolution; harden doctor/status paths | POSSIBLE | KiloClaw runs `openclaw doctor --fix` on every boot. Hardened doctor paths could change behavior. |
| C66 | Build | Emit `dist/cli/memory-cli.js` as stable core entry so `memory_search` loading no longer depends on hashed bundle names | POSSIBLE | Changes how `memory_search` tool loads at runtime. Could affect KiloClaw if the old hashed path was relied upon. |
| C67 | Plugin | Add public `openclaw/plugin-sdk/testing` surface for plugin-author test helpers | NONE | Testing-only addition. |
| C68 | Other | Update embedded Pi steering docs for current upstream queued-steering behavior | NONE | Documentation update. |
| C69 | Doctor | Start splitting doctor provider checks into `providers/*` by extracting Telegram first-run warnings | POSSIBLE | KiloClaw runs `openclaw doctor --fix`. Refactored doctor checks should produce same behavior but could have regressions. |
| C70 | Other | Remove legacy channel shim directories; point imports directly at extension-owned implementations | LIKELY | Combined with B5's plugin-sdk migration, this increases risk of import resolution failures for external plugins like streamchat. |
| C71 | Other | Docs: clarify Zalo Marketplace-bot support matrix and config guidance | NONE | Documentation only. |
| C72 | Other | Docs: add community DingTalk plugin listing | NONE | Documentation only. |
| C73 | Other | Docs: add community QQbot plugin listing | NONE | Documentation only. |
| C74 | Other | Docs: add community wecom plugin listing | NONE | Documentation only. |

## Fixes

| ID | Area | Summary | Impact | Rationale |
|----|------|---------|--------|-----------|
| F1 | Other | Web tools: keep onboarding/configure/docs provider lists alphabetical | NONE | Provider list ordering, no config impact. |
| F2 | Security | Media/Windows: block remote-host `file://` URLs and UNC/network paths before filesystem resolution | NONE | Windows only. KiloClaw runs on Linux. |
| F3 | Gateway | Gateway/discovery: fail closed on unresolved Bonjour/DNS-SD endpoints in CLI discovery and onboarding | POSSIBLE | KiloClaw runs gateway in local mode with loopback binding, but discovery behavior changes. |
| F4 | Security | Security/pairing: bind iOS setup codes to intended node profile; reject broader-scope bootstrap redemption | NONE | iOS-only pairing fix. KiloClaw uses auto-approve devices. |
| F5 | Other | Memory/core tools: register `memory_search` and `memory_get` independently | NONE | Memory tool registration fix, no KiloClaw config impact. |
| F6 | Plugin | Web tools/Exa: align bundled plugin with current Exa API, fix result-count cap | NONE | Exa plugin fix; KiloClaw doesn't configure Exa. |
| F7 | Plugin | Matrix: move `KeyedAsyncQueue` imports to stable `plugin-sdk/core` surface | NONE | Matrix plugin fix. |
| F8 | Channel | Nostr/security: enforce inbound DM policy before decrypt; add pre-crypto rate/size guards | NONE | Nostr channel fix. KiloClaw doesn't use Nostr. |
| F9 | Channel | Synology Chat/security: bind replies to stable numeric `user_id`; gate name matching behind opt-in | NONE | Synology Chat fix. KiloClaw doesn't use Synology Chat. |
| F10 | Other | Agents/default timeout: raise from 600s to 48h for ACP and agent sessions | LIKELY | KiloClaw instances run long agent sessions. Default timeout change affects all users who haven't explicitly configured a timeout. |
| F11 | Gateway | Gateway/startup: load bundled channel plugins from compiled `dist/extensions` instead of recompiling TypeScript | LIKELY | Changes gateway startup behavior. KiloClaw boots gateway on every start. Faster cold starts benefit KiloClaw. |
| F12 | Gateway | Gateway/startup: prewarm configured primary model before channel startup; retry one transient miss | CERTAIN | KiloClaw configures primary model via `agents.defaults.model.primary`. Prewarm directly fixes first-message failures after boot. |
| F13 | CLI | CLI/startup: lazy-load channel add and root help paths to trim RSS and latency | NONE | CLI startup optimization, doesn't affect gateway mode. |
| F14 | CLI | Configure/startup: move outbound send-deps resolution into lightweight helper | NONE | `openclaw configure` optimization, not used by KiloClaw. |
| F15 | CLI | CLI/auth choice: lazy-load plugin/provider fallback for mapped auth choices | NONE | CLI auth choice optimization. |
| F16 | Gateway | Gateway/Discord startup: load only configured channel plugins; lazy-load Discord runtime | POSSIBLE | KiloClaw configures Discord when token present. Lazy-loading improves startup. |
| F17 | Other | Agents/inbound: lazy-load media/link understanding for plain-text turns; cache auth stores | NONE | Agent optimization, transparent. |
| F18 | Other | Agents/openai-compatible: deduplicate repeated tool call ids across live and replayed messages | NONE | Tool call dedup fix, transparent. |
| F19 | Other | Agents/openai-responses: strip `prompt_cache_key`/`prompt_cache_retention` for non-OpenAI endpoints | NONE | API compat fix for third-party providers. |
| F20 | Model | Models/openai-completions: default non-native providers to omit tool-definition `strict` fields | NONE | API compat fix for third-party providers. |
| F21 | Model | Models/OpenRouter: fetch uncatalogued model metadata on first use for vision support | NONE | OpenRouter-specific fix. |
| F22 | Other | Control UI/session routing: preserve external delivery routes when webchat views externally originated sessions | POSSIBLE | KiloClaw uses StreamChat and Control UI. Session routing between them matters. |
| F23 | Channel | Telegram/replies: set `allow_sending_without_reply` so deleted parent messages don't drop replies | POSSIBLE | KiloClaw configures Telegram. Fixes dropped replies. |
| F24 | Channel | Telegram/polling: hard-timeout stuck `getUpdates` requests to fail over sooner | POSSIBLE | KiloClaw configures Telegram. Fixes polling stalls. |
| F25 | Other | Android/location: drop late callbacks after timeout instead of crashing | NONE | Android only. |
| F26 | Other | Android/pairing: resolve portless secure setup URLs to 443 | NONE | Android only. |
| F27 | Other | Android/canvas: ignore bridge messages from non-bundled pages | NONE | Android only. |
| F28 | CLI | CLI/status: keep `status --json` stdout clean by skipping unrendered plugin scans | NONE | CLI status fix. |
| F29 | Channel | WhatsApp/reconnect: restore append recency filter; handle protobuf Long timestamps | NONE | WhatsApp-specific fix. |
| F30 | Channel | WhatsApp/login: wait for pending creds writes before reopening after Baileys 515 restarts | NONE | WhatsApp-specific fix. |
| F31 | Other | Android/canvas: serialize A2UI action-status event strings before WebView JS eval | NONE | Android only. |
| F32 | Other | Android/camera: recycle bitmaps in `camera.snap` to prevent memory leaks | NONE | Android only. |
| F33 | Other | Control UI/logging: avoid eager temp-dir resolution in browser logger imports | POSSIBLE | Could affect Control UI stability on KiloClaw dashboard. |
| F34 | Other | Control UI/chat sessions: show human-readable labels in grouped session dropdown | NONE | UI fix, cosmetic. |
| F35 | Channel | Telegram/replies: ignore malformed non-string reply text/caption fields in context assembly | POSSIBLE | KiloClaw configures Telegram. Prevents crash on malformed replies. |
| F36 | Other | Control UI/dashboard: preserve structured gateway shutdown reasons across restart disconnects | POSSIBLE | Affects Control UI dashboard on KiloClaw. Better restart reason display. |
| F37 | Other | Android/chat: theme thinking dropdown and TLS trust dialogs to match active theme | NONE | Android only. |
| F38 | Other | Node/startup: remove leftover debug `console.log("node host PATH: ...")` | NONE | Debug log removal, no functional impact. |
| F39 | Channel | Slack/startup: harden `@slack/bolt` import interop so monitors don't crash with `App is not a constructor` | CERTAIN | KiloClaw enables Slack via `plugins.entries.slack.enabled=true`. This directly fixes Slack monitor crashes after plugin-sdk bundling changes (B5). |
| F40 | Other | Control UI/model switching: preserve provider prefix when switching from chat dropdown | POSSIBLE | Affects Control UI model selection on KiloClaw dashboard. |
| F41 | Other | Control UI/storage: scope persisted settings keys by gateway base path with migration | NONE | Multi-gateway fix. KiloClaw instances have one gateway each. |
| F42 | Other | Control UI/overview: keep language dropdown aligned with persisted locale on startup | NONE | UI localization fix. |
| F43 | Other | macOS/node service: use `openclaw node start/stop --json` instead of removed `service node` | NONE | macOS only. |
| F44 | Other | ACP/gateway startup: use direct Telegram/Discord helpers; prepend Node bin to service PATH | POSSIBLE | KiloClaw uses Telegram and Discord. ACP startup path changes could affect channel behavior. |
| F45 | Channel | WhatsApp/active-listener: pin registry to `globalThis` singleton across split bundles | NONE | WhatsApp-specific fix. |
| F46 | Gateway | Gateway/probe: honor `--timeout` for local loopback probes; clamp timers to JS-safe bounds | POSSIBLE | KiloClaw runs gateway on loopback. Probe timeouts affect health checks. |
| F47 | Config | Config/startup: keep bundled web-search allowlist on lightweight manifest path | POSSIBLE | Config validation startup change. KiloClaw boots with config validation. |
| F48 | Gateway | Gateway/chat.send: persist uploaded image references across reloads/compaction | NONE | Chat.send image persistence fix, transparent. |
| F49 | Other | Android/canvas: recycle snapshot bitmaps to prevent memory leaks | NONE | Android only. |
| F50 | Other | Android/theme: switch status bar icon contrast with active system theme | NONE | Android only. |
| F51 | Gateway | Gateway/openresponses: preserve assistant commentary in hosted-tool `/v1/responses` turns | NONE | OpenResponses API fix, transparent. |
| F52 | Other | Android/Talk: serialize TalkModeManager player teardown for rapid interrupt/restart | NONE | Android only. |
| F53 | Channel | WhatsApp/reconnect: preserve last inbound timestamp across reconnect attempts | NONE | WhatsApp-specific fix. |
| F54 | Gateway | Gateway/network discovery: guard interface enumeration for WSL2/restricted hosts | NONE | WSL2/restricted host fix. KiloClaw runs on Fly.io Linux VMs. |
| F55 | Gateway | Gateway/bonjour: suppress `@homebridge/ciao` IPv4-loss assertion during interface churn | POSSIBLE | KiloClaw runs gateway which uses Bonjour. Interface churn on Fly VMs could trigger this. |
| F56 | Browser | Browser/launch: stop forcing extra blank tab on managed browser startup | POSSIBLE | KiloClaw configures `browser.enabled=true`. Affects browser tool behavior. |
| F57 | CLI | CLI/onboarding: import static provider definitions directly for onboarding helpers | NONE | Onboarding optimization. |
| F58 | Exec | Agents/exec: return plain-text error output for timeouts/non-success instead of raw JSON | POSSIBLE | KiloClaw uses exec with gateway host. Better error messages. |
| F59 | CLI | CLI/config: make `config set --strict-json` enforce real JSON; prefer `JSON.parse` with JSON5 fallback | NONE | CLI config set fix, not directly used by KiloClaw. |
| F60 | CLI | CLI/Ollama onboarding: keep interactive model picker for explicit `--auth-choice ollama` | NONE | Ollama-specific fix. |
| F61 | CLI | CLI/configure: clarify fresh-setup memory-search warnings; scope model picker to selected provider | NONE | Configure flow fix. |
| F62 | Channel | Mattermost/threading: honor `replyToMode: "off"` for already-threaded inbound posts | NONE | Mattermost-specific fix. |
| F63 | CLI | Onboarding/custom providers: store Azure endpoints with Responses API config shape | NONE | Azure-specific fix. |
| F64 | CLI | CLI/completion: reduce recursive completion-script churn; fix PowerShell nested matching | NONE | CLI completion fix. |
| F65 | Other | macOS/launch at login: stop emitting `KeepAlive` for desktop app launch agent | NONE | macOS only. |
| F66 | Channel | Mattermost/DM send: retry transient direct-channel creation failures with backoff | NONE | Mattermost-specific fix. |
| F67 | Security | Secrets/exec refs: require explicit `--allow-exec` for exec SecretRefs in `secrets apply` | NONE | CLI secrets fix, not used by KiloClaw. |
| F68 | Channel | Signal/runtime API: re-export `SignalAccountConfig` for type-checking | NONE | Signal-specific fix. |
| F69 | Channel | Google Chat/runtime API: thin private barrel onto public SDK surface | NONE | Google Chat-specific fix. |
| F70 | CLI | Onboarding/custom providers: keep Azure AI Foundry endpoints on compatibility path | NONE | Azure-specific fix. |
| F71 | CLI | Make `openclaw update status` explicitly say `up to date` when versions match | NONE | CLI update status fix. KiloClaw disables updates. |
| F72 | Other | Agents/embedded transport: distinguish connection refused/DNS/socket failures from timeouts | NONE | Better error messages, transparent. |
| F73 | Browser | Browser/node proxy: enforce `allowProfiles` across query/body params; block proxy-side profile CRUD | NONE | Browser node proxy fix. KiloClaw uses headless browser, no node proxy. |
| F74 | Security | Security/device pairing: harden `device.token.rotate` deny handling (GHSA-7jrw-x62h-64p8) | POSSIBLE | KiloClaw uses device pairing (AUTO_APPROVE_DEVICES=true). Security hardening affects pairing flow. |
| F75 | Security | Security/exec: remove `jq` from default safe-bin allowlist; fail closed on `jq env` builtin | LIKELY | `jq` is installed in the Docker image. Removing from safe-bins means users need explicit approval. KiloClaw uses `allowlist` + `ask=on-miss` so it prompts rather than blocks. |
| F76 | Security | Security/exec: escape blank Hangul filler code points in approval prompts | NONE | UI-level fix for approval prompts. |
| F77 | Security | Security/exec: unify transparent dispatch-wrapper handling across resolution and allow-always | POSSIBLE | Related to B12. Affects exec allowlist behavior on KiloClaw. |
| F78 | Security | Security/exec: harden macOS allowlist; require fresh approval for inline eval with `strictInlineEval`; wrap Discord guild bodies as untrusted | NONE | macOS-specific allowlist fix. |
| F79 | Security | Security/network: harden explicit-proxy SSRF pinning for HTTPS proxy tunnels | NONE | Proxy SSRF fix. KiloClaw doesn't use explicit proxies. |
| F80 | Security | Security/Synology Chat: require explicit per-account webhook paths; reject duplicates | NONE | Synology Chat fix. |
| F81 | Browser | Browser/remote CDP: honor strict SSRF policy during reachability/discovery; redact cdpUrl tokens | NONE | Remote CDP fix. KiloClaw uses local headless Chromium. |
| F82 | Security | Media/security: bound remote-media error-body snippets with caps and idle timeouts | NONE | Security hardening, transparent. |
| F83 | Gateway | Gateway/auth: ignore spoofed loopback hops; block device approvals requesting scopes above caller | POSSIBLE | KiloClaw uses AUTO_APPROVE_DEVICES=true and gateway auth. Scope blocking could affect auto-approval flow. |
| F84 | Gateway | Gateway/auth: clear self-declared scopes for device-less trusted-proxy Control UI sessions | POSSIBLE | KiloClaw uses REQUIRE_PROXY_TOKEN. Could affect Control UI sessions. |
| F85 | Security | Hardening: refresh stale device pairing requests and pending metadata | NONE | Pairing request cleanup, transparent. |
| F86 | Gateway | Gateway/auth: add regression coverage for device-less proxy sessions off privileged RPCs | NONE | Test-only change. |
| F87 | CLI | CLI: avoid loading provider discovery during startup model normalization | NONE | CLI startup optimization. |
| F88 | Channel | Agents/Telegram: avoid rebuilding full model catalog on ordinary inbound replies | POSSIBLE | KiloClaw configures Telegram. Reduces reply latency. |
| F89 | Other | Agents/models: cache `models.json` readiness by config/auth state to reduce startup work | NONE | Performance optimization, transparent. |
| F90 | Gateway | Gateway/status: tolerate network interface discovery failures in status/onboarding/self-presence | POSSIBLE | KiloClaw runs on Fly.io VMs. Tolerating failures improves resilience. |
| F91 | Gateway | Gateway/Linux: auto-detect nvm-managed Node TLS CA bundle; refresh services missing certs | NONE | nvm-specific fix. KiloClaw installs Node directly. |
| F92 | Other | Google auth/Node 25: patch gaxios for native fetch without injecting `globalThis.window` | NONE | Node 25 compat fix. KiloClaw uses Node 22. |
| F93 | Gateway | Gateway/status: resolve env-backed SecretRefs before probe auth checks | NONE | SecretRef resolution fix. KiloClaw doesn't use SecretRefs in gateway auth. |
| F94 | Gateway | Gateway/plugins: pin runtime webhook routes to startup registry for stability across churn | CERTAIN | KiloClaw configures Telegram, Discord, Slack channel plugins, all using webhooks. Route stability is critical for channel reliability. |
| F95 | Gateway | Gateway/restart: defer externally signaled restarts through idle drain; preserve subagent run remaps | POSSIBLE | KiloClaw's supervisor restarts the gateway. Restart behavior changes could affect supervisor interaction. |
| F96 | Channel | Telegram/setup: seed fresh setups with `requireMention=true` for groups | CERTAIN | KiloClaw runs `openclaw onboard` on first boot, which now seeds Telegram group mention-gating, directly affecting new Telegram-connected instances. |
| F97 | Security | Inbound policy: tighten callback/webhook sender checks across Mattermost/Google Chat/Nextcloud/Twitch | NONE | KiloClaw doesn't use these channels. |
| F98 | Security | Webhooks/runtime: move auth earlier; tighten pre-auth body limits/timeouts across handlers | POSSIBLE | Webhook auth tightening could affect Telegram/Discord/Slack webhook behavior. |
| F99 | Security | Email/webhook wrapping: sanitize sender/subject metadata before external-content wrapping | NONE | Email webhook fix. |
| F100 | Gateway | Gateway/chat: reap orphaned stale chat buffers only after abort controller gone | NONE | Chat buffer cleanup, transparent. |
| F101 | Exec | Tools/apply-patch: revalidate workspace-only delete/directory targets before host mutation | NONE | Apply-patch hardening, transparent. |
| F102 | Gateway | Gateway/config views: strip embedded credentials from URL-based endpoint fields | POSSIBLE | KiloClaw exposes config views via controller. Credential stripping is security improvement. |
| F103 | Security | ACP/approvals: use canonical tool identity; fail closed on conflicting hints | NONE | ACP approval fix, transparent. |
| F104 | Security | ACP: require admin scope for mutating internal actions | POSSIBLE | KiloClaw auto-approves devices. ACP scope requirements could affect admin flows. |
| F105 | Security | Subagents: require controller ownership for `/subagents send` | NONE | Subagent security fix, transparent. |
| F106 | Other | Web search/onboarding: clarify provider labels, key prompts, and missing-key notes | NONE | Onboarding UI fix. |
| F107 | Other | macOS/canvas actions: keep unattended agent actions on trusted in-app surfaces only | NONE | macOS only. |
| F108 | Other | Agents/compaction: extend run deadline during active compaction; abort SDK compaction on timeout | POSSIBLE | Compaction behavior change affects long sessions on KiloClaw. |
| F109 | Gateway | Gateway/Telegram shutdown: abort stalled polling fetches on shutdown; keep watchdog timing | CERTAIN | KiloClaw's supervisor sends SIGTERM. Stalled Telegram polling can prevent clean exit. Directly improves shutdown reliability. |
| F110 | Channel | Telegram/setup: warn when DMs on pairing without allowlist; show account-scoped remediation | POSSIBLE | KiloClaw runs doctor on boot. Warning could appear in logs. |
| F111 | Doctor | Doctor/Telegram: replace empty group-allowlist false positive with first-run guidance | POSSIBLE | KiloClaw runs `openclaw doctor --fix`. Changes doctor output for Telegram. |
| F112 | Doctor | Doctor/extensions: keep Matrix DM repairs on canonical `dm.allowFrom` path | NONE | Matrix-specific doctor fix. |
| F113 | Doctor | Doctor/refactor: centralize channel doctor semantics in static capability registry | POSSIBLE | KiloClaw runs `openclaw doctor --fix`. Refactored semantics could change fix behavior. |
| F114 | Channel | Channels/plugins: fix Slack custom callback routing and repeat-click dedupe | POSSIBLE | KiloClaw configures Slack. Callback routing fix. |
| F115 | Channel | Slack/interactive replies: preserve `channelData.slack.blocks` through DM delivery/edits | POSSIBLE | KiloClaw configures Slack. Block Kit rendering fix. |
| F116 | Channel | Feishu/actions: expand runtime action surface with message read/edit, thread replies, pinning | NONE | Feishu-specific. |
| F117 | Channel | Feishu/topic threads: fetch full thread context including prior bot replies | NONE | Feishu-specific. |
| F118 | Channel | Feishu/media: align native media handling across sends/downloads/threads | NONE | Feishu-specific. |
| F119 | Channel | Feishu/webhooks: harden signed webhook verification with constant-time compare | NONE | Feishu-specific. |
| F120 | Channel | Telegram/message send: forward `--force-document` through sendPayload path | POSSIBLE | KiloClaw configures Telegram. Image upload behavior fix. |
| F121 | Channel | Telegram/message chunking: preserve spaces and word boundaries in HTML rechunking | POSSIBLE | KiloClaw configures Telegram. Message formatting fix. |
| F122 | Model | Z.AI/onboarding: detect working default model for Coding Plan endpoint setup | NONE | Z.AI-specific fix. |
| F123 | Other | CI/onboarding smoke: surface fetch failures; fail on drifted setup prompts | NONE | CI-only fix. |
| F124 | Model | Z.AI/onboarding: add `glm-5-turbo` to default Z.AI provider catalog | NONE | Z.AI-specific addition. |
| F125 | Channel | Zalo Personal/group gating: stop reapplying dmPolicy to already-allowlisted groups | NONE | Zalo-specific fix. |
| F126 | Channel | Zalo/plugin runtime: export `resolveClientIp` from `openclaw/plugin-sdk/zalo` | NONE | Zalo-specific fix. |
| F127 | Other | Docker/live tests: mount CLI auth, derive Codex OAuth from JWT, refresh creds, wait on output | NONE | Test infrastructure fix. |
| F128 | Gateway | Gateway/watch mode: restart on bundled-plugin package/manifest changes; rebuild on extension source | NONE | Dev-mode watch fix. KiloClaw doesn't use watch mode. |
| F129 | Gateway | Gateway/watch mode: recreate plugin metadata after clean/stale dist | NONE | Dev-mode watch fix. |
| F130 | Other | Control UI: scope persisted session selection per gateway; cap stored history | NONE | Multi-gateway UI fix. |
| F131 | Model | Models/OpenAI Codex OAuth: start remote manual-input race for login | NONE | OpenAI Codex OAuth fix. |
| F132 | Other | Group mention gating: reject invalid/unsafe nested-repetition mentionPatterns; cache regex | POSSIBLE | KiloClaw instances could have groups. Mention pattern validation hardening. |
| F133 | Browser | Browser/profiles: drop auto-created `chrome-relay` profile | NONE | Chrome relay cleanup. KiloClaw uses headless browser. |
| F134 | Other | CI/channel test routing: move built-in suites into test:channels; keep out of test:extensions | NONE | CI-only fix. |
| F135 | Gateway | Gateway/config validation: stop treating implicit memory slot as required explicit plugin config | CERTAIN | KiloClaw instances could hit `plugins.slots.memory: plugin not found: memory-core` on startup, preventing gateway from starting. |
| F136 | Channel | Tlon: honor explicit empty allowlists and defer cite expansion | NONE | Tlon-specific fix. |
| F137 | Channel | Tlon/DM auth: defer cited-message expansion until after DM authorization | NONE | Tlon-specific fix. |
| F138 | Gateway | Gateway/agent events: stop broadcasting false end-of-run `seq gap` errors to clients | POSSIBLE | KiloClaw proxies gateway WebSocket events. False errors visible in dashboard. |
| F139 | Other | Nodes/pending actions: re-check queued foreground actions against current node command policy | NONE | Node-specific fix. |
| F140 | Other | Windows/gateway status: accept `schtasks` output alias | NONE | Windows only. |
| F141 | Other | ACP/acpx: resolve bundled plugin root from actual plugin directory | NONE | ACPX plugin path fix, transparent. |
| F142 | Gateway | Gateway/WS handshake: raise default pre-auth timeout to 10s; add `OPENCLAW_HANDSHAKE_TIMEOUT_MS` override | POSSIBLE | KiloClaw proxies WebSocket connections. Higher default timeout improves connection reliability. |
| F143 | Gateway | Gateway/websocket: skip device-pairing enforcement when `gateway.auth.mode=none` | NONE | KiloClaw uses auth with token, not mode=none. |
| F144 | Other | Agents/usage tracking: stop forcing `supportsUsageInStreaming: false` on non-native OpenAI-compat providers | POSSIBLE | KiloClaw uses kilocode provider (OpenAI-compatible). Usage tracking fix could improve cost reporting. |
| F145 | Other | ACP/acpx: keep plugin-local installs under extensions/acpx; avoid package-lock churn | NONE | ACPX install path fix. |
| F146 | Other | Agents/compaction: rerun transcript repair after `session.compact()` for orphaned tool_result blocks | POSSIBLE | Compaction repair prevents Anthropic API errors. Affects KiloClaw sessions. |
| F147 | Other | Agents/compaction: trigger overflow recovery from tool-result guard post-compaction | POSSIBLE | Prevents hard failures in long tool loops on KiloClaw. |
| F148 | Other | macOS/exec approvals: harden HMAC verification with timing-safe compare | NONE | macOS only. |
| F149 | Exec | Gateway/exec approvals: surface requested env override keys in approval prompts | POSSIBLE | KiloClaw uses exec with gateway host. More context in approval prompts. |
| F150 | Channel | Telegram/network: preserve sticky IPv4 fallback across polling restarts for unstable IPv6 | POSSIBLE | KiloClaw configures Telegram. Network stability fix. |
| F151 | Other | Agents/compaction: write minimal boundary summaries for empty preparations | NONE | Compaction edge-case fix. |
| F152 | Model | Models/chat commands: keep `/model ...@YYYYMMDD` version suffixes intact by default | NONE | Model command fix, transparent. |
| F153 | Gateway | Gateway/channels: serialize per-account channel startup to prevent EADDRINUSE crash loops | POSSIBLE | KiloClaw configures multiple channels. Prevents MS Teams-style crash loops. |
| F154 | Channel | Discord: enforce strict DM component allowlist auth | POSSIBLE | KiloClaw configures Discord. DM component auth hardening. |
| F155 | Plugin | Stabilize plugin loader and Docker extension smoke | CERTAIN | KiloClaw loads plugins in Docker. Plugin loader stability is critical for gateway startup. |
| F156 | Channel | Telegram: stabilize pairing/session/forum routing and reply formatting tests | NONE | Test-only change. |
| F157 | Gateway | Gateway: harden OpenResponses file-context escaping | NONE | OpenResponses hardening, transparent. |
| F158 | Channel | LINE: harden Express webhook parsing to verified raw body | NONE | LINE-specific fix. |
| F159 | Exec | Exec: harden host env override handling across gateway and node | POSSIBLE | KiloClaw uses exec with gateway host. Env override hardening. |
| F160 | Other | Voice Call: enforce spoken-output contract; fix stream TTS silence regression | NONE | Voice call fix. KiloClaw doesn't use voice calls directly. |
| F161 | Model | xAI/models: rename Grok 4.20 entries to GA IDs; normalize deprecated beta IDs at runtime | NONE | Model catalog rename. |
| F162 | Other | Agents/bootstrap warnings: move truncation warnings out of system prompt into per-turn body | POSSIBLE | Improves prompt-cache stability. Affects all KiloClaw sessions. |
| F163 | Channel | Telegram/DM topic session keys: route named-account DM topics through per-account base session key | POSSIBLE | KiloClaw configures Telegram. Session routing fix for DM topics. |
| F164 | Other | ACP/configured bindings: reinitialize stuck error-state ACP sessions instead of reusing failed runtime | NONE | ACP session recovery, transparent. |
| F165 | Channel | Telegram/network: unify API/media fetches under sticky IPv4 fallback chain; validate SSRF | POSSIBLE | KiloClaw configures Telegram. Network stability improvement. |
| F166 | Other | Agents/prompt composition: append bootstrap warnings to current-turn prompt; stable system cache | POSSIBLE | Prompt composition change affects all KiloClaw sessions. |
| F167 | Channel | Synology Chat/multi-account: scope DM sessions by account and sender | NONE | Synology Chat-specific fix. |
| F168 | Channel | Telegram/security: add coverage proving pinned fallback host overrides stay Telegram-bound | NONE | Test-only change. |
| F169 | Other | Tools/image generation: add bundled fal image generation support for `fal/*` models | NONE | New image generation support, opt-in. |
| F170 | Gateway | Gateway/hooks: preserve immutable hook ingress provenance across async dispatch | POSSIBLE | KiloClaw uses hooks with gmail preset. Hook routing preservation matters. |
| F171 | Other | Messages/polls: treat zero-valued poll params as unset defaults | NONE | Poll parameter fix, transparent. |
| F172 | Model | xAI/web search: add missing Grok credential metadata for type-checking | NONE | xAI-specific fix. |
| F173 | Other | Agents/session cache: sweep expired embedded-runner session cache entries opportunistically | NONE | Session cache cleanup, transparent. |
| F174 | Channel | WhatsApp: stabilize inbound monitor and setup tests | NONE | Test-only change. |
| F175 | Channel | Matrix: make onboarding status runtime-safe | NONE | Matrix-specific fix. |
| F176 | Channel | Channels: stabilize lane harness and monitor tests | NONE | Test-only change. |
| F177 | Other | Agents/compaction: add opt-in post-compaction JSONL truncation step | NONE | Opt-in compaction feature. |
| F178 | Channel | Telegram/routing: fail loud for unknown non-default Telegram accountId | POSSIBLE | KiloClaw configures Telegram. Fail-loud prevents silent misrouting. |
| F179 | Other | Web search: align onboarding/configure/finalize with plugin-owned provider contracts | NONE | Web search alignment. |
| F180 | Other | Agents/replay: sanitize malformed assistant tool-call replay blocks before provider replay | NONE | Replay fix, transparent. |
| F181 | Channel | Discord/startup logging: report client initialization while connecting, not after | NONE | Logging improvement, cosmetic. |
| F182 | Other | Agents/compaction safeguard: preserve split-turn context in capped retry fallback | NONE | Compaction safeguard fix, transparent. |
| F183 | Other | Agents/memory flush: keep transcript-hash dedup across flush retries | NONE | Memory flush dedup, transparent. |
| F184 | Channel | Discord/ACP: forward worker abort signals into ACP turns for timed-out jobs | POSSIBLE | KiloClaw configures Discord. Abort signal forwarding. |
| F185 | Other | ACP/Codex session replay: preserve hidden assistant thinking in existing sessions | NONE | ACP Codex replay fix, transparent. |
| F186 | Gateway | Gateway/commands: keep `chat.send` UX; require `operator.admin` for exec/phone mutation | POSSIBLE | KiloClaw uses gateway. Admin scope for exec persistence could affect behavior. |
| F187 | Plugin | Plugins/context engines: enforce owner-aware registration on loader and SDK paths | NONE | Plugin security fix, transparent. |
| F188 | Plugin | Plugins/bundler TDZ: fix `RESERVED_COMMANDS` temporal dead zone preventing plugin registration | CERTAIN | TDZ error blocks device-pair, phone-control, talk-voice plugins. KiloClaw uses device-pair (AUTO_APPROVE_DEVICES=true). |
| F189 | Plugin | Plugins/imports: fix stale googlechat runtime-api imports and signal SDK re-exports | NONE | Google Chat/Signal-specific fix. |
| F190 | Plugin | Plugins/install precedence: keep bundled ahead of globals; let explicit installs win ties | CERTAIN | KiloClaw installs streamchat globally via `plugins.load.paths`. Precedence rules determine if streamchat loads correctly. |
| F191 | Plugin | Plugins/scoped ids: preserve scoped plugin ids during install/config keying | POSSIBLE | KiloClaw loads `@wunderchat/openclaw-channel-streamchat` which is scoped. |
| F192 | Other | Docs/Mintlify: fix MDX marker syntax on several docs pages | NONE | Documentation fix. |
| F193 | Plugin | Plugins/runtime barrels: route extension imports through `openclaw/plugin-sdk/*` subpaths | CERTAIN | All bundled extension plugins change import paths. Affects every plugin on KiloClaw. |
| F194 | Other | Docs/security audit: document `allowedOrigins: ["*"]` risk | NONE | Documentation. |
| F195 | Plugin | Plugins/subagents: preserve gateway plugin subagent access across loader cache split | POSSIBLE | Plugin subagent access fix could affect plugin behavior on KiloClaw. |
| F196 | Plugin | Plugins/subagents: forward per-run provider/model overrides through plugin dispatch | NONE | Plugin subagent model fix, transparent. |
| F197 | Other | Tests/OpenAI Codex auth: align login expectations with gpt-5.4 default | NONE | Test-only change. |
| F198 | Plugin | Plugins/Matrix TTS: send auto-TTS as native Matrix voice bubbles | NONE | Matrix-specific fix. |
| F199 | Plugin | Plugins/discovery: distinguish missing entry files from path escape violations | LIKELY | KiloClaw loads plugins from global npm paths. Affects plugin discovery error handling. |
| F200 | Plugin | Plugins/Matrix: accept shared send-tool media aliases and preserve voice intent | NONE | Matrix-specific fix. |
| F201 | Plugin | Plugins/runtime-api: pin export surfaces with guardrail coverage | NONE | Plugin API surface pinning, test coverage. |
| F202 | Plugin | Plugins/WhatsApp: share split-load singleton state for command registration | NONE | WhatsApp-specific fix. |
| F203 | Plugin | Plugins/update: let `openclaw plugins update <npm-spec>` target tracked npm installs | NONE | CLI plugin update fix. |
| F204 | Other | Tests/CLI: reduce command-secret gateway test import pressure | NONE | Test-only change. |
| F205 | Gateway | Gateway/plugins: share interactive callback routing across duplicate module graphs | POSSIBLE | KiloClaw configures channel plugins. Callback routing fix for Telegram/Discord. |
| F206 | Plugin | Plugins/context engines: retry `assemble()` without `prompt` field for older engines | NONE | Backward compat fix. |
| F207 | Plugin | Plugins/runtime state: share plugin-facing singleton state across duplicate module graphs | POSSIBLE | Plugin singleton state sharing affects all KiloClaw plugins. |
| F208 | Channel | Discord/pickers: keep `/codex_resume --browse-projects` callbacks alive across module graphs | POSSIBLE | KiloClaw configures Discord. Picker callback fix. |
| F209 | Channel | Telegram/Mattermost message tool: keep button schemas optional in isolated/cron sessions | POSSIBLE | KiloClaw configures Telegram. Prevents validation failure without active channel. |
| F210 | Other | Release/npm publish: fail when Control UI assets missing from tarball | NONE | Release process fix. |
| F211 | Channel | Slack/embedded delivery: suppress delivery-mirror messages; raise chunk fallback to 4000+ chars | POSSIBLE | KiloClaw configures Slack. Message delivery fix. |

## Duplicate Items (present in release notes but not assigned unique IDs)

The following items appear verbatim twice in the Fixes section. They are listed under their first-occurrence ID above:

| Duplicate Text | First Occurrence |
|---------------|-----------------|
| Media/Windows security: block `file://` URLs/UNC paths | F2 |
| Security/pairing: bind iOS setup codes | F4 |
| Memory/core tools: register independently | F5 |
| Web tools/Exa: align with API | F6 |
| Plugins/Matrix: KeyedAsyncQueue imports | F7 |
| Nostr/security: enforce DM policy before decrypt | F8 |
| Synology Chat/security: bind replies to user_id | F9 |
| Agents/default timeout: raise to 48h | F10 |
| Slack/embedded delivery: suppress delivery-mirror | F211 |
