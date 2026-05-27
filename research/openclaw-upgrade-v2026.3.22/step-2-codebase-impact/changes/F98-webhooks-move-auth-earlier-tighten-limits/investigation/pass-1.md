# Investigation: F98 — Webhooks/runtime: move auth earlier; tighten pre-auth body limits/timeouts

## Risk Rating: NONE

## Search Queries Run
- `webhook.*auth|pre.*auth` in kiloclaw/ (no results)

## Findings
Security hardening for webhook handlers. Auth is moved earlier in the request pipeline with tighter body limits and timeouts. Affects Telegram/Discord/Slack webhook endpoints within OpenClaw's gateway. Beneficial security improvement, transparent to KiloClaw.

## Required Actions
None.
