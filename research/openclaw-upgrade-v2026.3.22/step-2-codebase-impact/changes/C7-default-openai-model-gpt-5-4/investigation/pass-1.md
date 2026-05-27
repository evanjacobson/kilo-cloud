# Investigation: C7 — Switch default OpenAI setup model to gpt-5.4

## Risk Rating: NONE

## Search Queries Run
- `gpt-5.4|openai.*default|setup.*model` in kiloclaw/ (no results)
- `KILOCODE_DEFAULT_MODEL` in kiloclaw/ (config-writer.ts:184, env.ts:165)
- `agents.defaults.model` in controller/src/config-writer.ts (lines 185-189)

## Files Examined
- `controller/src/config-writer.ts` — sets primary model from `KILOCODE_DEFAULT_MODEL`
- `src/gateway/env.ts` — passes `KILOCODE_DEFAULT_MODEL` to container

## Findings

KiloClaw routes model requests through the `kilocode` provider, not directly through OpenAI. The default model is set explicitly via `KILOCODE_DEFAULT_MODEL` env var. When not set, the user's choice (persisted in openclaw.json) takes effect.

The change to make `gpt-5.4` the default OpenAI setup model only affects `openclaw onboard` and `openclaw configure` flows — specifically when a user selects OpenAI as their provider during initial setup. KiloClaw instances use the kilocode provider, not OpenAI directly, so the onboard default doesn't apply.

## Impact
No impact. KiloClaw uses kilocode provider with explicit model configuration.

## Required Actions
None.
