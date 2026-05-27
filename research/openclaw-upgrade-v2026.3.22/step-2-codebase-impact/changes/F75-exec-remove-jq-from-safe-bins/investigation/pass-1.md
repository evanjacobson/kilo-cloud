# Investigation: F75 — Security/exec: remove jq from default safe-bin allowlist

## Risk Rating: MEDIUM

## Search Queries Run
- `jq` in kiloclaw/Dockerfile (line 7: `jq` installed via apt-get)
- `jq` in kiloclaw/controller/ (no exec-related jq references)
- `tools.exec.security|allowlist` in controller/src/config-writer.ts (lines 211-214)
- `safe.*bin|allowlist` in kiloclaw/ (no custom allowlist config)

## Files Examined
- `kiloclaw/Dockerfile` — installs `jq` system-wide
- `controller/src/config-writer.ts` — exec config: security=allowlist, ask=on-miss
- `controller/src/bootstrap.ts` — no exec allowlist customization

## Findings

KiloClaw installs `jq` in the Docker image (Dockerfile line 7) and configures exec with `security=allowlist` and `ask=on-miss`. With `jq` removed from the default safe-bin allowlist, the first time an agent tries to use `jq`, the user will be prompted to approve it (because `ask=on-miss`).

**Impact analysis**:
- `jq` is commonly used by agents for JSON parsing in shell commands
- With `ask=on-miss`, the user gets a prompt asking to approve `jq` — not a hard block
- Once approved, it stays approved (added to the allowlist)
- Users with `exec.security=full` or `exec.ask=off` won't be affected at all

The security rationale is that `jq env` can dump the entire process environment, which could leak secrets. This is a valid concern in KiloClaw where `KILOCODE_API_KEY` and other secrets are in the environment.

## Impact
- Users will get one-time approval prompt for `jq` usage
- Not a hard failure — just a prompt with the default `ask=on-miss` setting
- Security improvement: prevents accidental secret leakage via `jq env`

## Required Actions
- **OPTIONAL**: Consider pre-adding `jq` to the exec allowlist in config-writer if agents frequently use it
- **DOCUMENT**: Note that `jq` now requires approval in upgrade notes
