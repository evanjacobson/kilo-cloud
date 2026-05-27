# Investigation: B1 — openclaw plugins install now prefers ClawHub over npm

## Risk Rating: NONE

## Search Queries Run
- `openclaw plugins install` in kiloclaw/ (no results)
- `npm install -g` in Dockerfile (streamchat installed from GitHub, not via `openclaw plugins install`)

## Files Examined
- `kiloclaw/Dockerfile` — streamchat installed via `npm install -g github:Kilo-Org/...`

## Findings
KiloClaw installs the streamchat plugin directly via `npm install -g` from a GitHub repo, NOT via `openclaw plugins install`. User-initiated plugin installs via the `openclaw plugins` CLI would be affected, but KiloClaw doesn't use that path for any pre-installed plugins.

## Required Actions
None.
