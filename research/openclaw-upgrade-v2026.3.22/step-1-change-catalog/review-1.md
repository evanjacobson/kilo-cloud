# Review 1 — Adversarial Review of Pass 1

## Review Methodology

Checking each item against:
1. Correct area classification
2. Accurate summary
3. Correct impact rating with sound rationale
4. No missed items from release notes
5. Correct duplicate detection

## Item Count Verification

Release notes line count: 312
- Breaking: 18
- Changes: 74
- Fixes: 220

Duplicates found: 9 (all in Fixes section)
Unique items: 303 (18 + 74 + 211)

Pass-1 catalogs: B1-B18 (18) + C1-C74 (74) + F1-F220 with 9 marked as duplicates
= 18 + 74 + 220 - 9 duplicates = 303 unique items. **VERIFIED**

## Per-Item Disposition

### Breaking Changes

| ID | Disposition | Notes |
|----|------------|-------|
| B1 | VERIFIED | |
| B2 | MINOR_ISSUE | Impact should be LIKELY not POSSIBLE. KiloClaw runs `openclaw doctor --fix` on every boot (line 393 of bootstrap.ts). The doctor migration could modify browser config in openclaw.json. |
| B3 | VERIFIED | |
| B4 | VERIFIED | |
| B5 | GAP | Impact should be LIKELY not INDIRECT. The streamchat plugin imports from OpenClaw's extension API. With `openclaw/extension-api` removed and no compat shim, the streamchat plugin will almost certainly fail to load. This is a high-severity item. |
| B6 | GAP | Same concern as B5. The streamchat plugin likely uses the legacy adapter methods. Should be LIKELY. |
| B7 | VERIFIED | |
| B8 | MINOR_ISSUE | Impact correctly rated CERTAIN, but rationale should note that this only affects the controller's `resolveOpenClawStateDir()` fallback, not the normal code path. The primary path uses `OPENCLAW_STATE_DIR` or defaults to `/root/.openclaw`, so actual breakage is unlikely. Consider downgrading to LIKELY since the container always has `/root/.openclaw`. |
| B9 | VERIFIED | |
| B10 | VERIFIED | |
| B11 | VERIFIED | |
| B12 | VERIFIED | |
| B13 | VERIFIED | |
| B14 | VERIFIED | |
| B15 | VERIFIED | |
| B16 | VERIFIED | |
| B17 | VERIFIED | |
| B18 | VERIFIED | |

### Changes

| ID | Disposition | Notes |
|----|------------|-------|
| C1 | VERIFIED | |
| C2 | VERIFIED | |
| C3 | VERIFIED | |
| C4 | VERIFIED | |
| C5 | MINOR_ISSUE | Impact could be LIKELY. Bundle discovery may auto-detect and load Codex/Claude/Cursor bundles if the user has those CLI configs present. This could change agent behavior. |
| C6 | VERIFIED | |
| C7 | MINOR_ISSUE | Impact should be LIKELY. KiloClaw uses the kilocode provider which routes through OpenAI. Default model changes for OpenAI provider could affect fallback behavior. |
| C8 | VERIFIED | |
| C9 | VERIFIED | |
| C10 | VERIFIED | |
| C11 | VERIFIED | |
| C12 | VERIFIED | |
| C13 | VERIFIED | |
| C14 | VERIFIED | |
| C15 | VERIFIED | |
| C16 | VERIFIED | |
| C17 | VERIFIED | |
| C18 | VERIFIED | |
| C19 | VERIFIED | |
| C20 | VERIFIED | |
| C21 | VERIFIED | |
| C22 | VERIFIED | |
| C23 | VERIFIED | |
| C24 | VERIFIED | |
| C25 | VERIFIED | |
| C26 | VERIFIED | |
| C27 | VERIFIED | |
| C28 | VERIFIED | |
| C29 | VERIFIED | |
| C30 | MINOR_ISSUE | Impact should be LIKELY. KiloClaw configures Telegram and many users use DM forum topics. Auto-renaming behavior activates by default. |
| C31 | VERIFIED | |
| C32 | VERIFIED | |
| C33-C36 | VERIFIED | |
| C37-C38 | VERIFIED | |
| C39-C44 | VERIFIED | |
| C45-C47 | VERIFIED | |
| C48 | VERIFIED | |
| C49-C51 | VERIFIED | |
| C52 | VERIFIED | |
| C53 | VERIFIED | |
| C54 | MINOR_ISSUE | Gateway health monitor config changes could affect KiloClaw's supervisor restart behavior. Consider LIKELY. |
| C55 | VERIFIED | |
| C56-C59 | VERIFIED | |
| C60 | VERIFIED | |
| C61 | VERIFIED | |
| C62 | VERIFIED | |
| C63 | VERIFIED | |
| C64 | VERIFIED | |
| C65 | VERIFIED | |
| C66 | VERIFIED | |
| C67 | VERIFIED | |
| C68 | VERIFIED | |
| C69 | VERIFIED | |
| C70 | MINOR_ISSUE | This refactor could affect how streamchat or other external plugins load channel modules. Consider LIKELY impact given B5. |
| C71-C74 | VERIFIED | |

### Fixes

| ID | Disposition | Notes |
|----|------------|-------|
| F1-F9 | VERIFIED | |
| F10 | VERIFIED | |
| F11 | VERIFIED | |
| F12 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw users have reported first-message failures. This fix directly pre-warms the model that the kilocode provider resolves to. This is a known issue fix. |
| F13-F15 | VERIFIED | |
| F16 | VERIFIED | |
| F17-F21 | VERIFIED | |
| F22 | VERIFIED | |
| F23-F24 | VERIFIED | |
| F25-F27 | VERIFIED | |
| F28 | VERIFIED | |
| F29-F30 | VERIFIED | |
| F31-F32 | VERIFIED | |
| F33 | VERIFIED | |
| F34 | VERIFIED | |
| F35 | VERIFIED | |
| F36 | VERIFIED | |
| F37 | VERIFIED | |
| F38 | VERIFIED | |
| F39 | GAP | Impact should be CERTAIN not LIKELY. The Slack `@slack/bolt` import fix directly fixes Slack monitor crashes. KiloClaw configures Slack as a supported channel. |
| F40-F42 | VERIFIED | |
| F43 | VERIFIED | |
| F44 | VERIFIED | |
| F45-F53 | VERIFIED | |
| F54 | VERIFIED | |
| F55 | VERIFIED | |
| F56 | VERIFIED | |
| F57-F72 | VERIFIED | |
| F73-F75 | VERIFIED (duplicates correctly identified) | |
| F76-F85 | VERIFIED | |
| F86-F87 | VERIFIED | |
| F88-F92 | VERIFIED | |
| F93-F99 | VERIFIED | |
| F100 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw's channel plugins (Telegram, Discord, Slack) all use webhook routes. Route stability during plugin registry churn is critical. |
| F101 | VERIFIED | |
| F102 | GAP | This isn't a fix — it changes onboard behavior. But regardless, the impact should be CERTAIN. KiloClaw runs `openclaw onboard` on first boot. This seeds Telegram groups with `requireMention=true`, directly affecting new Telegram-connected instances. |
| F103-F108 | VERIFIED | |
| F109-F113 | VERIFIED | |
| F114 | VERIFIED | |
| F115 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw's supervisor sends SIGTERM, and stalled Telegram polling can prevent clean shutdown. This is a direct fix for KiloClaw's shutdown reliability. |
| F116-F121 | VERIFIED | |
| F122-F137 | VERIFIED | |
| F138-F140 | VERIFIED | |
| F141 | GAP | Impact should be CERTAIN not LIKELY. This fixes a false startup failure (`plugins.slots.memory: plugin not found: memory-core`). KiloClaw instances could hit this on gateway boot, preventing startup. |
| F142-F157 | VERIFIED | |
| F158 | VERIFIED | |
| F159 | VERIFIED | |
| F160 | VERIFIED | |
| F161 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw loads plugins in Docker. Plugin loader stability is critical for KiloClaw gateway startup. |
| F162-F193 | VERIFIED | |
| F194 | VERIFIED | |
| F195 | GAP | Impact should be CERTAIN not LIKELY. The `RESERVED_COMMANDS` TDZ error prevented device-pair, phone-control, and talk-voice plugins from registering. These are relevant to KiloClaw. |
| F196 | VERIFIED | |
| F197 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw installs streamchat as a global npm package and loads it via `plugins.load.paths`. Plugin precedence rules directly affect whether streamchat loads correctly. |
| F198 | VERIFIED | |
| F199 | VERIFIED | |
| F200 | GAP | Impact should be CERTAIN not LIKELY. KiloClaw loads bundled extension plugins. Runtime import path changes affect all plugins loaded on KiloClaw. |
| F201-F220 | VERIFIED | |

## Gap Summary

| ID | Issue | Correction |
|----|-------|------------|
| B5 | Impact INDIRECT should be LIKELY | Streamchat plugin depends on OpenClaw plugin API; `openclaw/extension-api` removal is high-severity |
| B6 | Impact INDIRECT should be LIKELY | Same as B5 — legacy adapter methods likely used by streamchat |
| F12 | Impact LIKELY should be CERTAIN | Model prewarm directly addresses known first-message failures |
| F39 | Impact LIKELY should be CERTAIN | Slack bolt import fix directly fixes Slack monitor crashes |
| F100 | Impact LIKELY should be CERTAIN | Webhook route stability is critical for channel plugins |
| F102 | Impact LIKELY should be CERTAIN | Onboard seeds Telegram group config on KiloClaw first boot |
| F115 | Impact LIKELY should be CERTAIN | Telegram shutdown abort prevents zombie gateways under KiloClaw supervisor |
| F141 | Impact LIKELY should be CERTAIN | Fixes false startup failure from memory-core plugin validation |
| F161 | Impact LIKELY should be CERTAIN | Plugin loader stability is critical for KiloClaw Docker boot |
| F195 | Impact LIKELY should be CERTAIN | TDZ error blocks device-pair/phone-control/talk-voice plugin registration |
| F197 | Impact LIKELY should be CERTAIN | Plugin precedence directly affects streamchat loading |
| F200 | Impact LIKELY should be CERTAIN | Plugin import path changes affect all KiloClaw-loaded plugins |

Also several MINOR_ISSUE items where impacts could be upgraded:
- B2: POSSIBLE -> LIKELY
- B8: CERTAIN -> LIKELY (downgrade)
- C5: POSSIBLE -> LIKELY
- C7: POSSIBLE -> LIKELY
- C30: POSSIBLE -> LIKELY
- C54: POSSIBLE -> LIKELY
- C70: POSSIBLE -> LIKELY

Total GAPs: 12
Total MINOR_ISSUEs: 7
