# Correction 1 — Addressing Review 1 GAPs

## GAP Corrections

### B5: Plugin SDK migration — INDIRECT -> LIKELY
**Was:** INDIRECT — affects external streamchat plugin
**Now:** LIKELY — The streamchat plugin (`openclaw-channel-streamchat`) is a critical dependency installed globally in the Dockerfile. It's an external plugin that imports from OpenClaw's plugin API surface. With `openclaw/extension-api` fully removed and no compat shim, the plugin will fail to load unless it has already been migrated to `openclaw/plugin-sdk/*`. This needs investigation of the streamchat plugin source to confirm.

### B6: Message tool discovery migration — INDIRECT -> LIKELY
**Was:** INDIRECT — affects external streamchat plugin
**Now:** LIKELY — The streamchat plugin implements channel message handling and likely uses the legacy `listActions`/`getCapabilities`/`getToolSchema` adapter methods. With these removed, message tool discovery for StreamChat would break. StreamChat is the primary web UI channel for KiloClaw.

### F12: Gateway model prewarm — LIKELY -> CERTAIN
**Was:** LIKELY — prewarm benefits KiloClaw
**Now:** CERTAIN — KiloClaw configures a primary model via `agents.defaults.model.primary` from `KILOCODE_DEFAULT_MODEL`. The gateway prewarm ensures this model is ready before channel startup, directly fixing first-message failures that KiloClaw users experience after boot.

### F39: Slack bolt import fix — LIKELY -> CERTAIN
**Was:** LIKELY — Slack monitor fix
**Now:** CERTAIN — KiloClaw enables Slack via `plugins.entries.slack.enabled=true` when `SLACK_BOT_TOKEN` and `SLACK_APP_TOKEN` are provided. The `@slack/bolt` import interop fix directly prevents Slack from crashing with `App is not a constructor` after the plugin-sdk bundling changes in B5.

### F100: Gateway webhook route pinning — LIKELY -> CERTAIN
**Was:** LIKELY — webhook route stability
**Now:** CERTAIN — KiloClaw configures Telegram, Discord, and Slack channel plugins, all of which use webhook routes. Route stability during plugin-registry churn is critical for channel reliability on KiloClaw instances.

### F102: Telegram group mention-gating on fresh install — LIKELY -> CERTAIN
**Was:** LIKELY — Telegram setup change
**Now:** CERTAIN — KiloClaw runs `openclaw onboard` on first boot (when no config exists). This change seeds `channels.telegram.groups["*"].requireMention=true` during onboard, directly changing the default Telegram group behavior for new KiloClaw instances.

### F115: Telegram shutdown abort — LIKELY -> CERTAIN
**Was:** LIKELY — shutdown fix
**Now:** CERTAIN — KiloClaw's supervisor sends SIGTERM to the gateway on shutdown. Stalled Telegram polling fetches can prevent clean exit, leaving zombie gateway processes that consume resources until forcibly killed. This fix directly improves KiloClaw shutdown reliability.

### F141: Memory-core plugin validation fix — LIKELY -> CERTAIN
**Was:** LIKELY — startup validation fix
**Now:** CERTAIN — KiloClaw instances start the gateway on every boot. The false `plugins.slots.memory: plugin not found: memory-core` startup failure would prevent gateway from starting, making the entire KiloClaw instance non-functional.

### F161: Plugin loader stabilization — LIKELY -> CERTAIN
**Was:** LIKELY — plugin loader stability
**Now:** CERTAIN — KiloClaw runs the gateway in Docker and loads bundled channel plugins. Plugin loader instability directly prevents gateway startup, which is KiloClaw's core functionality.

### F195: RESERVED_COMMANDS TDZ fix — LIKELY -> CERTAIN
**Was:** LIKELY — TDZ error blocks plugin registration
**Now:** CERTAIN — The `RESERVED_COMMANDS` temporal dead zone error prevents device-pair, phone-control, and talk-voice plugins from registering when the bundler places the commands module after call sites. KiloClaw uses the device-pair plugin (AUTO_APPROVE_DEVICES=true) which is critical for the pairing flow.

### F197: Plugin install precedence — LIKELY -> CERTAIN
**Was:** LIKELY — affects streamchat loading
**Now:** CERTAIN — KiloClaw installs streamchat globally (`npm install -g github:Kilo-Org/openclaw-channel-streamchat`) and loads it via `plugins.load.paths` pointing to `/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat`. The plugin precedence rules determine whether this explicitly loaded external plugin takes priority over any bundled duplicate.

### F200: Plugin runtime barrel imports — LIKELY -> CERTAIN
**Was:** LIKELY — import path changes
**Now:** CERTAIN — All bundled extension plugins route through `openclaw/plugin-sdk/*` instead of monorepo-relative paths. This affects every plugin loaded on KiloClaw instances including Telegram, Discord, Slack, and streamchat.

## MINOR_ISSUE Corrections

### B2: Browser extension relay removal — POSSIBLE -> LIKELY
KiloClaw runs `openclaw doctor --fix` on every subsequent boot. The doctor migration for browser config could modify the `browser` section in `openclaw.json`, potentially conflicting with KiloClaw's own browser config patching.

### B8: CLAWDBOT_* env removal — CERTAIN -> LIKELY
The controller's `resolveOpenClawStateDir()` in `pairing-cache.ts` checks `CLAWDBOT_STATE_DIR` as a fallback, but the container always has `/root/.openclaw` and the env var is never set in KiloClaw's environment. The code is dead path that should be cleaned up but won't cause breakage.

### C5: Bundle discovery — POSSIBLE -> LIKELY
Codex, Claude, and Cursor bundle discovery may auto-activate on KiloClaw instances if users have those CLI configs present in the workspace. This could inject unexpected skills or settings.

### C7: Default OpenAI model change — POSSIBLE -> LIKELY
KiloClaw routes through the kilocode provider, which may fall back to OpenAI defaults in certain scenarios. The model change from the previous default to `gpt-5.4` could affect user experience.

### C30: Telegram auto-rename DM topics — POSSIBLE -> LIKELY
Auto-rename of DM forum topics activates by default for Telegram-connected instances. This is a visible behavior change for KiloClaw users.

### C54: Gateway health monitor config — POSSIBLE -> LIKELY
KiloClaw's supervisor monitors the gateway process. Changes to health monitor thresholds and restart limits could affect how the gateway self-reports health and triggers restarts.

### C70: Legacy channel shim removal — POSSIBLE -> LIKELY
This refactor removes channel shim directories that plugins may have imported from. Combined with B5's plugin-sdk migration, this increases the risk of import resolution failures for external plugins like streamchat.

## Updated Impact Summary (post-correction)

| Impact | Count |
|--------|-------|
| CERTAIN | 13 |
| LIKELY | 17 |
| POSSIBLE | 45 |
| INDIRECT | 0 |
| NONE | 228 |
| **Total unique** | **303** |
