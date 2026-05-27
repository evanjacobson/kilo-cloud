# Investigation: C3 — Add owner-gated /plugins and /plugin chat commands

## Risk Rating: NONE

## Search Queries Run
- `commands\.plugins|/plugins|/plugin` in kiloclaw/ (no results)
- `config.commands` in controller/src/config-writer.ts (no results)

## Files Examined
- `controller/src/config-writer.ts` — no command configuration

## Findings
New `/plugins` and `/plugin` chat commands are added to the gateway. These are gated by `commands.plugins` config, which KiloClaw doesn't set. The default behavior depends on OpenClaw's defaults for this config key. Since KiloClaw doesn't restrict commands, users will have access to these new chat commands.

## Required Actions
None. New user-facing commands, no config impact.
