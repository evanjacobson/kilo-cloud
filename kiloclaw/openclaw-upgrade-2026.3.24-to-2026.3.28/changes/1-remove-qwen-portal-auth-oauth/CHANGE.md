# Change 1: Remove deprecated `qwen-portal-auth` OAuth for `portal.qwen.ai`; must migrate to Model Studio API key

Version: 2026.3.28
Category: Breaking
PR/Commit: https://github.com/openclaw/openclaw/pull/52709

## Raw Text
Providers/Qwen: remove the deprecated `qwen-portal-auth` OAuth integration for `portal.qwen.ai`; migrate to Model Studio with `openclaw onboard --auth-choice modelstudio-api-key`.
