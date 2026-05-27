# Active Bug Triage: openclaw 2026.3.28

Generated: 2026-04-03
Source: openclaw/openclaw GitHub open issues filtered to those confirmed/reproduced on 2026.3.28

---

## Methodology

Fetched `https://api.github.com/repos/openclaw/openclaw/issues?state=open&labels=bug&per_page=100`
then filtered for issues whose body mentioned version "2026.3.28" as observed, reproduced-on,
or last-known-good. Retrieved individual issue + comments for each match.

---

## Issue List

### #60474 — `sessions_spawn` result never returns to parent after `sessions_yield`
- **Labels:** regression
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28 AND 2026.3.31 (reproduced before and after update)
- **Reproduction:** 4/4 times, across gateway restart and full machine reboot
- **Credibility:** UNCONFIRMED / PLAUSIBLE — no external signals but reproduced reliably
- **KiloClaw verdict:** NOT AFFECTED (infra does not call sessions_spawn). User-built
  subagent workflows are affected. Bump does NOT make this worse — bug exists in both
  2026.3.28 and 2026.3.31, no known clean version identified.
- **Action:** Track upstream fix. No KiloClaw code change needed.

### #60466 — Live session model switch state lost on gateway restart
- **Labels:** bug
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28
- **Credibility:** PLAUSIBLE — detailed logs from 2 sessions, 307 model switch events
  in a single day, coherent root cause (state only in memory, not persisted)
- **KiloClaw verdict:** NOT AFFECTED — requires `agents.defaults.model.fallbacks` to
  be populated. KiloClaw only writes `agents.defaults.model.primary`; no fallback
  array is configured. No state to lose.

### #60261 — Xiaomi/MiMo models output to `reasoning_content` instead of `content`
- **Labels:** bug:crash (mislabeled — no crash)
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28
- **Credibility:** QUESTIONABLE — behavior may be upstream API design, not openclaw bug.
  Reporter suggests openclaw should fall back to `reasoning_content`.
- **KiloClaw verdict:** NOT AFFECTED — MiMo models are `status: 'disabled'` in KiloClaw
  and route through OpenRouter when enabled (which normalizes responses). No direct
  Xiaomi API exposure.

### #60194 — Brave Search always falls back to DuckDuckGo
- **Labels:** bug:crash (mislabeled)
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28
- **Credibility:** QUESTIONABLE upstream — thin reproduction steps, likely misconfiguration.
  However, a SEPARATE KiloClaw-side bug was discovered during investigation.
- **KiloClaw verdict:** SEPARATE KILOCLAW BUG — `config-writer.ts` never writes
  `skills.entries.brave-search.apiKey` into `openclaw.json` regardless of the upstream
  issue. Filed as bead `cloud-bcv`. See BRAVE_SEARCH_NOTE.md for full details.

### #60189 — EPERM on `auth-profiles.json` in dev runtime
- **Labels:** bug
- **Reactions:** 0
- **Comments:** 1 (contributor `@martingarramon` traced root cause and proposed fixes)
- **Versions observed:** 2026.3.28
- **Credibility:** CONFIRMED — contributor identified exact root cause: Codex CLI
  credential sync triggers write-back to read-only sandbox mount. Three fix options
  proposed with specific code locations.
- **KiloClaw verdict:** NOT AFFECTED — requires Codex CLI + macOS Keychain + read-only
  sandbox mount simultaneously. KiloClaw uses `kilocode` provider on Linux with a
  writable Fly Volume. None of the three trigger conditions are met.

### #59957 — Tool output broken after forced update from 2026.3.28 to 2026.4.2
- **Labels:** (none relevant)
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28 cited as LAST KNOWN GOOD; actual bug is in 2026.4.2
- **Credibility:** UNFOUNDED for 2026.3.28 — reporter is frustrated about auto-update
  behavior (known feature); actual breakage is in 2026.4.2.
- **KiloClaw verdict:** NOT AFFECTED — `update.checkOnStart: false` set unconditionally
  in `config-writer.ts:245`, tested to override existing `true` value. Dockerfile pins
  version at build time. Auto-updates cannot occur inside the container.

### #59777 — `400 No connected db` error with custom OpenAI-compatible provider via LiteLLM
- **Labels:** bug
- **Reactions:** 2 👍
- **Comments:** 0
- **Versions observed:** 2026.3.28
- **Credibility:** CORROBORATED — 2 upvotes; reporter confirmed direct API calls work,
  ruling out endpoint misconfiguration.
- **KiloClaw verdict:** NOT AFFECTED — KiloClaw is `kilocode`-only. Custom provider
  `baseUrl` is not in `ALLOWED_CONFIG_PATH_PATTERNS`; users cannot configure a custom
  LiteLLM/Ollama endpoint.

### #59686 — Google `image_generate` fails with `fetch failed` behind proxy
- **Labels:** bug
- **Reactions:** 0
- **Comments:** 0
- **Versions observed:** 2026.3.28 and 2026.4.1
- **Credibility:** CONFIRMED — reporter identified root cause (`pinDns` not forwarded in
  `postJsonRequest`), provided exact code-level fix, confirmed fix restores functionality.
- **KiloClaw verdict:** NOT AFFECTED — bug only triggers when `HTTP_PROXY`/`HTTPS_PROXY`
  are set on the gateway process. KiloClaw never injects proxy env vars; Fly machines
  use WireGuard routing, not HTTP proxies.

---

## Summary Table

| Issue | Credibility | KiloClaw Verdict | Action |
|---|---|---|---|
| #60474 sessions_spawn/yield | Plausible | Not affected (infra); user-level exposure | Track upstream fix |
| #60466 model state lost | Plausible | Not affected (no fallbacks configured) | None |
| #60261 MiMo reasoning_content | Questionable | Not affected (models disabled) | None |
| #60194 Brave Search ignored | Questionable upstream | KiloClaw-side bug found independently | cloud-bcv filed |
| #60189 EPERM auth-profiles | Confirmed | Not affected (wrong OS/provider/mount) | None |
| #59957 forced update/tool broken | Unfounded for 2026.3.28 | Not affected (update.checkOnStart=false) | None |
| #59777 LiteLLM 400 no-db | Corroborated | Not affected (kilocode-only) | None |
| #59686 Google image proxy | Confirmed | Not affected (no HTTP proxy on Fly) | None |
