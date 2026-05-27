# Research Index: openclaw 2026.3.24 → 2026.3.28

Generated: 2026-04-03T22:30:55-06:00

All investigations conducted during the upgrade review session. Files are numbered
in the order the questions were raised.

---

| File | Topic | Verdict |
|---|---|---|
| `01-active-bugs-triage.md` | All 8 open GitHub issues confirmed/reproduced on 2026.3.28 | 7 NOT AFFECTED; 1 separate KiloClaw bug found (cloud-bcv) |
| `02-xai-auth-log-analysis.md` | `[xai-auth] bootstrap config fallback: no config-backed key found` log message | NOT A CONCERN — informational, new in 2026.3.28 by design |
| `03-kilocode-models-discovery-timeout.md` | `[kilocode-models] Discovery failed: TimeoutError` log message | NOT A CONCERN — pre-existing, not a 2026.3.28 regression |
| `04-acp-acpx-analysis.md` | ACP/ACPX agent registry change (Fix #14) | NOT AFFECTED — zero ACP references in KiloClaw |
| `05-integration-taxonomy.md` | Full taxonomy of settings-page integrations by delivery path | Category A (standard) vs Category B (unique); manual verification targets identified |
| `06-fix-102-inbound-claim-proof.md` | Fix #102: `inbound_claim` attachment backwards compatibility | PROVED — legacy fields preserved; new array fields added; code comment written |
| `07-fix-13-no-reply-verification.md` | Fix #13: `{"action":"NO_REPLY"}` envelope suppression | NOT AFFECTED — KiloClaw never generates these envelopes; assertion documented |
| `08-gmail-integration-risk-assessment.md` | Gmail integration 4-part risk assessment (all subsystems) | NOT AFFECTED across all four parts |
| `09-google-setup-local-dev.md` | google-setup Docker image local dev workflow + session JWT retrieval | Reference doc — JWT comes from Settings UI |

---

## Related Files in This Run Directory

| File | Description |
|---|---|
| `BRAVE_SEARCH_NOTE.md` | Full investigation of Brave Search config-writer gap (cloud-bcv) |
| `CHANGELOG_MATRIX.md` | All 120 changelog entries for 2026.3.24 → 2026.3.28 |
| `IMPACT_REPORT.md` | Per-changelog-entry and per-touchpoint KiloClaw impact analysis |

---

## Actions Taken

| Action | Location |
|---|---|
| Comment added: Fix #102 attachment legacy fields | `kiloclaw/src/stream-chat/client.ts` (sendMessage JSDoc) |
| Comment added: Fix #13 NO_REPLY invariant assertion | `kiloclaw/src/routes/platform.ts` (send-chat-message route) |
| Bead filed: Brave Search config-writer gap | cloud-bcv (P2, kiloclaw-bug) |
| Epic created: OpenClaw version upgrades | cloud-ol7 (P2, kiloclaw) |

---

## Integrations Requiring Manual Verification After Each Upgrade

1. **Stream Chat** — send test webhook; confirm agent responds in KiloClaw chat UI
2. **Gmail** — trigger Gmail push; confirm agent session fires
3. **Telegram / Discord / Slack** — spot-check round-trip per configured channel
