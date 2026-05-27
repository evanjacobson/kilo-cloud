# Impact Report — OpenClaw v2026.3.13 to v2026.3.22 Upgrade

## Executive Summary

Of 100 items investigated (10 CERTAIN, 14 LIKELY, 76 POSSIBLE), the codebase impact analysis found:

- **3 HIGH risk items** — all related to the streamchat plugin SDK migration
- **5 MEDIUM risk items** — requiring verification or documentation
- **6 LOW risk items** — beneficial changes with minor considerations
- **86 NONE risk items** — no KiloClaw code changes needed

**The single biggest risk** is the plugin SDK migration (B5 + B6 + C70 + F193), which could break the streamchat plugin if it hasn't been updated for `openclaw/plugin-sdk/*` imports. This is a **potential BLOCKING issue** that requires external dependency verification before upgrading.

---

## Summary Table

| ID | Area | Risk | Action Required | Summary |
|----|------|------|----------------|---------|
| **B5** | Plugin | **HIGH** | **YES** | Plugin SDK migration — streamchat must use `openclaw/plugin-sdk/*` |
| **B6** | Plugin | **HIGH** | **YES** | Message tool discovery — streamchat must implement `describeMessageTool()` |
| **C70** | Plugin | **HIGH** | **YES** | Legacy channel shims removed — streamchat import paths must be updated |
| **F193** | Plugin | **HIGH** | **YES** | Runtime barrels route through SDK subpaths — streamchat compatibility |
| **F190** | Plugin | **HIGH** | **YES** | Plugin install precedence — verify streamchat loads via `plugins.load.paths` |
| F96 | Telegram | MEDIUM | OPTIONAL | New instances seed `requireMention=true` for groups |
| F135 | Gateway | MEDIUM | VERIFY | Config validation memory-core fix — verify gateway starts cleanly |
| F188 | Plugin | MEDIUM | VERIFY | TDZ fix for RESERVED_COMMANDS — verify device pairing works |
| B10 | Exec | MEDIUM | DOCUMENT | JVM/GLIBC/.NET env vars blocked in exec |
| F75 | Exec | MEDIUM | DOCUMENT | `jq` removed from safe-bin allowlist |
| B8 | Config | LOW | CLEANUP | Dead `CLAWDBOT_STATE_DIR` fallback in pairing-cache.ts |
| F12 | Gateway | LOW | None | Prewarm primary model — beneficial |
| F39 | Slack | LOW | None | Slack bolt import fix — beneficial |
| F94 | Gateway | LOW | None | Pin webhook routes — beneficial |
| F109 | Gateway | LOW | None | Telegram shutdown abort — beneficial |
| F155 | Plugin | LOW | None | Plugin loader stability — beneficial |
| F95 | Gateway | LOW | None | Idle drain restarts — beneficial |
| F191 | Plugin | LOW | None | Scoped plugin ID preservation — beneficial |
| B2 | Browser | NONE | None | Chrome extension relay — not used |
| B1 | Plugin | NONE | None | ClawHub preference — not used |
| B11 | Discord | NONE | None | Carbon reconcile — transparent |
| B12 | Exec | NONE | None | Time wrapper — improvement |
| B16 | Channel | NONE | None | Media format — transparent |
| B18 | Gateway | NONE | None | Usage data — improvement |
| C3 | CLI | NONE | None | New commands — opt-in |
| C5 | Plugin | NONE | None | Bundle discovery — low risk |
| C6 | CLI | NONE | None | Hook install routing — not used |
| C7 | Model | NONE | None | Default model — not relevant |
| C8 | Model | NONE | None | Per-agent defaults — not relevant |
| C13 | Plugin | NONE | None | Bundle MCP — not relevant |
| C14 | Plugin | NONE | None | Provider plugins — transparent |
| C29 | Telegram | NONE | None | Custom API endpoint — opt-in |
| C30 | Telegram | NONE | None | Auto-rename topics — beneficial |
| C48 | CLI | NONE | None | Config set — not used |
| C54 | Gateway | NONE | None | Health monitor — transparent |
| C55 | Plugin | NONE | None | Plugin API expansion — opt-in |
| C61 | Hooks | NONE | None | Workspace hooks — not affected |
| C65 | Security | NONE | None | SecretRef hardening — not used |
| C66 | Build | NONE | None | Stable memory CLI — transparent |
| C69 | Doctor | NONE | None | Doctor refactor — transparent |
| F3 | Gateway | NONE | None | Bonjour fail-closed — not relevant |
| F10 | Agent | NONE | None | 48h timeout — beneficial |
| F11 | Gateway | NONE | None | Compiled extensions — beneficial |
| F16 | Gateway | NONE | None | Discord lazy load — transparent |
| F22 | UI | NONE | None | Session routing — beneficial |
| F23 | Telegram | NONE | None | Allow sending w/o reply — beneficial |
| F24 | Telegram | NONE | None | Hard timeout polling — beneficial |
| F33 | UI | NONE | None | Temp-dir resolution — transparent |
| F35 | Telegram | NONE | None | Malformed fields — defensive |
| F36 | UI | NONE | None | Shutdown reasons — beneficial |
| F40 | UI | NONE | None | Provider prefix — beneficial |
| F44 | Gateway | NONE | None | ACP helpers — transparent |
| F46 | Gateway | NONE | None | Probe timeout — transparent |
| F47 | Config | NONE | None | Web-search manifest — transparent |
| F55 | Gateway | NONE | None | Bonjour assertion — beneficial |
| F56 | Browser | NONE | None | No blank tab — beneficial |
| F58 | Exec | NONE | None | Plain-text errors — beneficial |
| F74 | Security | NONE | None | Token rotate — not relevant |
| F77 | Exec | NONE | None | Wrapper handling — transparent |
| F83 | Gateway | NONE | None | Loopback hops — transparent |
| F84 | Gateway | NONE | None | Proxy scopes — transparent |
| F88 | Telegram | NONE | None | Catalog rebuild — beneficial |
| F90 | Gateway | NONE | None | Interface failures — beneficial |
| F98 | Security | NONE | None | Webhook auth — beneficial |
| F102 | Gateway | NONE | None | Credential stripping — beneficial |
| F104 | ACP | NONE | None | Admin scope — transparent |
| F108 | Agent | NONE | None | Compaction deadline — beneficial |
| F110 | Telegram | NONE | None | Pairing warning — informational |
| F111 | Doctor | NONE | None | False positive fix — beneficial |
| F113 | Doctor | NONE | None | Capability registry — transparent |
| F114 | Slack | NONE | None | Callback routing — beneficial |
| F115 | Slack | NONE | None | Block Kit fix — beneficial |
| F120 | Telegram | NONE | None | Force document — beneficial |
| F121 | Telegram | NONE | None | HTML rechunking — beneficial |
| F132 | Security | NONE | None | Mention regex — beneficial |
| F138 | Gateway | NONE | None | Seq gap errors — beneficial |
| F142 | Gateway | NONE | None | WS timeout — no conflict |
| F144 | Agent | NONE | None | Usage tracking — beneficial |
| F146 | Agent | NONE | None | Transcript repair — beneficial |
| F147 | Agent | NONE | None | Overflow recovery — beneficial |
| F149 | Exec | NONE | None | Env override keys — beneficial |
| F150 | Telegram | NONE | None | IPv4 fallback — beneficial |
| F153 | Gateway | NONE | None | Channel serialization — beneficial |
| F154 | Discord | NONE | None | DM allowlist — beneficial |
| F159 | Exec | NONE | None | Env override hardening — beneficial |
| F162 | Agent | NONE | None | Bootstrap warnings — beneficial |
| F163 | Telegram | NONE | None | DM topic keys — beneficial |
| F165 | Telegram | NONE | None | IPv4 unification — beneficial |
| F166 | Agent | NONE | None | Prompt warnings — beneficial |
| F170 | Gateway | NONE | None | Hook provenance — beneficial |
| F178 | Telegram | NONE | None | Fail loud — beneficial |
| F184 | Discord | NONE | None | Abort signals — beneficial |
| F186 | Gateway | NONE | None | Admin exec — transparent |
| F191 | Plugin | LOW | None | Scoped IDs — beneficial |
| F195 | Plugin | NONE | None | Subagent access — transparent |
| F199 | Plugin | NONE | None | Discovery errors — beneficial |
| F205 | Gateway | NONE | None | Callback routing — transparent |
| F207 | Plugin | NONE | None | Singleton state — transparent |
| F208 | Discord | NONE | None | Picker callbacks — transparent |
| F209 | Telegram | NONE | None | Button schemas — beneficial |
| F211 | Slack | NONE | None | Mirror suppress — beneficial |

---

## Detailed Findings by Risk Level

### HIGH Risk Items

#### B5 + B6 + C70 + F193 — Plugin SDK Migration (COMBINED)

**What changed**: OpenClaw v2026.3.22 removes `openclaw/extension-api` with no compatibility shim and routes all extension imports through `openclaw/plugin-sdk/*` subpaths. Legacy channel shim directories are removed. Message discovery now requires `describeMessageTool()`.

**Impact on KiloClaw**: The streamchat plugin (`@wunderchat/openclaw-channel-streamchat`, installed from `github:Kilo-Org/openclaw-channel-streamchat#catrielmuller/attach-support`) is a critical external dependency that imports from OpenClaw's plugin API surface. If the plugin uses `openclaw/extension-api` or legacy adapter methods, it will fail to load.

**Evidence trail**:
- `kiloclaw/Dockerfile` line 58: `RUN npm install -g github:Kilo-Org/openclaw-channel-streamchat#catrielmuller/attach-support`
- `kiloclaw/controller/src/config-writer.ts` line 296: `const pluginPath = '/usr/local/lib/node_modules/@wunderchat/openclaw-channel-streamchat'`
- Plugin is loaded via `plugins.load.paths`, not `plugins.entries`

**Required actions**:
1. **BLOCKING**: Check `openclaw-channel-streamchat` repo (branch `catrielmuller/attach-support`) for `openclaw/extension-api` imports
2. If incompatible: update plugin to use `openclaw/plugin-sdk/*` before upgrading OpenClaw
3. If plugin uses runtime injection (no direct imports): safe to proceed

#### F190 — Plugin Install Precedence

**What changed**: Bundled plugins load before globals; explicit installs win ties.

**Impact on KiloClaw**: StreamChat is a globally installed plugin loaded via `plugins.load.paths`. If OpenClaw v2026.3.22 introduces a bundled plugin with an overlapping name, the bundled version would take precedence.

**Required actions**:
1. **VERIFY**: Check v2026.3.22 for any bundled "streamchat" plugin
2. Confirm `plugins.load.paths` is treated as "explicit install" for precedence

### MEDIUM Risk Items

#### F96 — Telegram requireMention for Groups

**What changed**: Fresh `openclaw onboard` now seeds `requireMention=true` for Telegram groups.

**Impact**: New KiloClaw instances with Telegram will require @mention in groups. Existing instances unaffected.

**Action**: OPTIONAL — document behavioral change.

#### F135 — Gateway Config Validation Memory-Core Fix

**What changed**: Stops treating implicit memory slot as requiring explicit plugin config.

**Impact**: Without this fix, gateway could fail to start. The fix resolves the issue.

**Action**: VERIFY gateway starts cleanly after upgrade.

#### F188 — Plugin Bundler TDZ Fix

**What changed**: Fixes temporal dead zone preventing device-pair plugin registration.

**Impact**: Auto-approve devices could fail without this fix. The fix resolves it.

**Action**: VERIFY device pairing works after upgrade.

#### B10 — JVM/GLIBC/.NET Env Var Blocking

**What changed**: `MAVEN_OPTS`, `SBT_OPTS`, `GLIBC_TUNABLES`, `.NET` hijack blocked in exec.

**Impact**: Users working with JVM build tools may find env vars blocked. Security improvement.

**Action**: DOCUMENT in upgrade notes.

#### F75 — jq Removed from Safe-Bin Allowlist

**What changed**: `jq` no longer in default safe-bin allowlist.

**Impact**: First `jq` usage prompts for approval (with `ask=on-miss`). Not a hard block.

**Action**: DOCUMENT in upgrade notes. Optionally pre-approve `jq`.

---

## Action Items

### BLOCKING (must complete before upgrade)

1. **Verify streamchat plugin compatibility** with `openclaw/plugin-sdk/*`
   - Owner: Engineering
   - Check: `github:Kilo-Org/openclaw-channel-streamchat#catrielmuller/attach-support`
   - Look for: imports from `openclaw/extension-api`, legacy `listActions`/`getCapabilities`/`getToolSchema`, channel shim directory imports
   - If incompatible: update plugin first

### PRE-UPGRADE (should complete before upgrade)

2. **Clean up CLAWDBOT_STATE_DIR fallback** in `controller/src/pairing-cache.ts`
   - Owner: Engineering
   - Effort: 5 minutes — remove line 103 and associated comment

### POST-UPGRADE VERIFICATION

3. **Verify gateway startup** — no `memory-core` validation errors
4. **Verify device pairing** — auto-approve flow works
5. **Verify streamchat plugin loads** — web UI chat functional
6. **Verify Slack plugin** — no `App is not a constructor` errors
7. **Monitor `jq` approval prompts** — assess user friction

### DOCUMENTATION

8. **Upgrade notes**: JVM env var blocking (B10), jq approval (F75), Telegram group mention requirement for new instances (F96)

---

## External Dependency Compatibility Matrix

| Dependency | Current Version | Compat with v2026.3.22 | Status |
|-----------|----------------|----------------------|--------|
| openclaw-channel-streamchat | `catrielmuller/attach-support` branch | **UNKNOWN — MUST VERIFY** | BLOCKING |
| mcporter | 0.7.3 | Likely compatible (CLI tool, no OpenClaw imports) | OK |
| @kilocode/cli | 7.0.46 | Likely compatible (uses API key, no OpenClaw imports) | OK |
| clawhub | latest | Likely compatible (CLI tool) | OK |
| Node.js | 22.22.1 | Compatible (OpenClaw supports Node 22) | OK |
| Chromium | apt package | Compatible (browser config unchanged) | OK |

---

## Convergence Review

### Round 1: Search Comprehensiveness

Verified search queries covered:
- All OpenClaw-related imports and references in kiloclaw/
- Config generation paths (config-writer.ts, bootstrap.ts)
- Gateway supervision (supervisor.ts, index.ts)
- Plugin loading (plugins.load.paths, plugins.entries)
- Exec configuration (tools.exec.host, security, ask)
- Channel configuration (Telegram, Discord, Slack, StreamChat)
- Pairing mechanisms (pairing-cache.ts, device approval)
- Environment variables (env.ts, types.ts)
- Legacy compatibility (CLAWDBOT, MOLTBOT)

### Round 2: False Negative Check

Potential false negatives reviewed:
- **MCP config**: TODO comment in config-writer.ts line 379 mentions `config.mcp.servers` for OpenClaw >= 2026.3.14. This is a migration opportunity but not a risk — the mcporter approach continues to work.
- **Hooks configuration**: Gmail hooks use presets, not hook-packs. Hook routing changes (C6, C61) don't affect preset-based hooks.
- **Browser config**: KiloClaw's config-writer overwrites browser settings on every boot, so doctor-applied browser migrations are harmless.

### Conclusion

The investigation is comprehensive. The primary risk is concentrated in the plugin SDK migration (B5/B6/C70/F193) and its impact on the external streamchat plugin. All other changes are either beneficial fixes, transparent internal changes, or require only documentation updates.
