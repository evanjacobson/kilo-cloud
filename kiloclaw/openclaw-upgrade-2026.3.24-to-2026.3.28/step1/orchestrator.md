# Step 1 Sub-Orchestrator Summary

Generated: 2026-04-03T01:15:00Z

## Process

### Round 1: Agent R1 (Changelog Collection)
- Fetched npm registry: confirmed only version 2026.3.28 in scope (no 2026.3.25/26/27, no 2026.3.28-1 hotfix)
- Fetched GitHub release notes for v2026.3.28 via API (`/releases/tags/v2026.3.28`)
- Fetched GitHub compare diff (`/compare/v2026.3.24...v2026.3.28`) — 1267 commits
- Checked for hotfix 2026.3.28-1: confirmed 404 on both npm and GitHub
- Produced initial changelog matrix with 120 items
- Output: `step1/agent-r1.md`

### Round 2: Agent R2 (Gap-Finding)
- Re-fetched all sources independently (npm, GitHub API, GitHub HTML page)
- Cross-verified all 120 items against rendered release page
- Found **5 misclassification gaps**:
  - Item #9 (CLI backends): Breaking → Change (alias preserved, not breaking)
  - Item #18 (MiniMax trim): Breaking → Change (upstream classified as Change; flagged as potentially breaking for downstream)
  - Item #42 (BlueBubbles groups): Change → Fix (was in Fixes section)
  - Item #62 (MCP/channels): Change → Fix (was in Fixes section)
  - Item #101 (Carbon beta): Chore → Fix (was in Fixes section)
- Found 1 minor link type inaccuracy (item #37 links to issue, not PR)
- Found 0 missing items, 0 omitted versions
- Output: `step1/agent-r2.md`, `step1/agent-r2-gaps.md`

### Reconciliation
- All 5 misclassifications corrected in consolidated matrix
- No disputes requiring Agent R3 — all gaps were clear-cut section placement corrections from release notes
- Produced consolidated matrix with corrected totals: **2 Breaking, 20 Change, 97 Fix, 1 Docs = 120 total**

## Rounds Run
- **2 rounds** (Agent R1 + Agent R2 gap-finding)
- No Agent R3 needed — gaps were unambiguous

## Gaps Found Per Round
| Round | Gaps Found | Type |
|-------|-----------|------|
| R1 → R2 | 5 | Misclassification (category) |
| R1 → R2 | 1 | Minor link type inaccuracy |

## Resolution
All gaps resolved by correcting category assignments to match the upstream release notes section placement. Item #18 (MiniMax model removal) additionally flagged as potentially breaking for downstream despite upstream classification as Change.

## Final Totals
| Category | Count |
|----------|-------|
| Breaking | 2 |
| Change | 20 |
| Fix | 97 |
| Docs | 1 |
| **Total** | **120** |

## Files Produced
- `step1/agent-r1.md` — Round 1 changelog matrix
- `step1/agent-r2.md` — Round 2 verified changelog matrix
- `step1/agent-r2-gaps.md` — Gap analysis
- `step1/consolidated.md` — Final reconciled matrix
- `CHANGELOG_MATRIX.md` — Copy of consolidated matrix (root of run dir)

## Change Directories Created (120)

| # | Directory |
|---|-----------|
| 1 | `changes/1-remove-qwen-portal-auth-oauth/` |
| 2 | `changes/2-drop-old-config-migrations/` |
| 3 | `changes/3-xai-responses-api-x-search/` |
| 4 | `changes/4-grok-x-search-onboard-setup/` |
| 5 | `changes/5-minimax-image-gen-provider/` |
| 6 | `changes/6-require-approval-before-tool-call/` |
| 7 | `changes/7-acp-current-conversation-binds/` |
| 8 | `changes/8-enable-apply-patch-openai-codex/` |
| 9 | `changes/9-gemini-cli-backend-cli-logs-rename/` |
| 10 | `changes/10-auto-load-bundled-plugins/` |
| 11 | `changes/11-simplify-podman-container-setup/` |
| 12 | `changes/12-slack-upload-file-action/` |
| 13 | `changes/13-unify-upload-file-teams-gchat/` |
| 14 | `changes/14-matrix-tts-native-voice-bubbles/` |
| 15 | `changes/15-openclaw-config-schema-command/` |
| 16 | `changes/16-auto-migrate-legacy-speech-config/` |
| 17 | `changes/17-memory-flush-behind-plugin-contract/` |
| 18 | `changes/18-minimax-trim-legacy-models/` |
| 19 | `changes/19-expose-run-heartbeat-once/` |
| 20 | `changes/20-preserve-agents-refresh-compaction/` |
| 21 | `changes/21-compaction-cancel-reasons-skipped/` |
| 22 | `changes/22-docs-check-links-anchors/` |
| 23 | `changes/23-tavily-x-client-source-header/` |
| 24 | `changes/24-anthropic-sensitive-stop-reason/` |
| 25 | `changes/25-gemini-31-model-resolution/` |
| 26 | `changes/26-codex-media-understanding-register/` |
| 27 | `changes/27-restore-image-runtime-fallback/` |
| 28 | `changes/28-whatsapp-echo-loop-self-chat/` |
| 29 | `changes/29-telegram-word-boundary-splitting/` |
| 30 | `changes/30-telegram-skip-empty-text-replies/` |
| 31 | `changes/31-telegram-validate-reply-message-id/` |
| 32 | `changes/32-mistral-normalize-request-flags/` |
| 33 | `changes/33-control-ui-hide-sensitive-config/` |
| 34 | `changes/34-zsh-defer-compdef-registration/` |
| 35 | `changes/35-bluebubbles-debounce-null-guard/` |
| 36 | `changes/36-suppress-no-reply-control-envelopes/` |
| 37 | `changes/37-acpx-agent-registry-align-defaults/` |
| 38 | `changes/38-extend-web-search-key-audit/` |
| 39 | `changes/39-remove-broken-xfinity-ssl-links/` |
| 40 | `changes/40-telegram-forum-verbose-summaries/` |
| 41 | `changes/41-bluebubbles-cli-image-refs/` |
| 42 | `changes/42-bluebubbles-group-contacts-enrich/` |
| 43 | `changes/43-discord-drain-stale-gateway-sockets/` |
| 44 | `changes/44-imessage-stop-leaking-reply-tags/` |
| 45 | `changes/45-cli-bundled-channel-snapshot/` |
| 46 | `changes/46-cli-message-send-transcript/` |
| 47 | `changes/47-kimi-code-api-key-moonshot-menu/` |
| 48 | `changes/48-anthropic-46-context-window-status/` |
| 49 | `changes/49-openai-ws-reasoning-replay-metadata/` |
| 50 | `changes/50-openai-ws-restore-reasoning-blocks/` |
| 51 | `changes/51-surface-provider-quota-reset-details/` |
| 52 | `changes/52-claude-cli-stream-json-output/` |
| 53 | `changes/53-claude-cli-strict-mcp-config/` |
| 54 | `changes/54-surface-429-overload-embedded-runs/` |
| 55 | `changes/55-chat-send-button-ghost-theme/` |
| 56 | `changes/56-whatsapp-allowfrom-policy-error/` |
| 57 | `changes/57-per-model-rate-limit-cooldowns/` |
| 58 | `changes/58-distinguish-network-vs-timeout/` |
| 59 | `changes/59-telegram-ignore-self-dm-updates/` |
| 60 | `changes/60-mattermost-secretref-config-path/` |
| 61 | `changes/61-teams-config-strict-validation/` |
| 62 | `changes/62-gateway-channel-mcp-bridge/` |
| 63 | `changes/63-plugin-sdk-module-url-threading/` |
| 64 | `changes/64-allow-max-response-bytes-config/` |
| 65 | `changes/65-buttons-schema-optional-tool-defs/` |
| 66 | `changes/66-deduplicate-openai-tool-call-ids/` |
| 67 | `changes/67-omit-strict-non-native-providers/` |
| 68 | `changes/68-retry-legacy-assemble-no-prompt/` |
| 69 | `changes/69-cli-update-up-to-date-message/` |
| 70 | `changes/70-linux-false-duplicate-gateway/` |
| 71 | `changes/71-feishu-close-websocket-monitor/` |
| 72 | `changes/72-feishu-original-create-time/` |
| 73 | `changes/73-control-ui-skill-dialog-modal/` |
| 74 | `changes/74-matrix-poll-reply-context/` |
| 75 | `changes/75-matrix-sdk-entrypoint-crash/` |
| 76 | `changes/76-sandbox-also-allow-honor/` |
| 77 | `changes/77-sandbox-glob-aware-redact-hints/` |
| 78 | `changes/78-timeout-recovery-compaction/` |
| 79 | `changes/79-compaction-count-reconcile/` |
| 80 | `changes/80-codex-auth-error-fallback/` |
| 81 | `changes/81-compatible-plugin-registries/` |
| 82 | `changes/82-macos-tts-voice-failure-replay/` |
| 83 | `changes/83-discord-carbon-reconnect-suppress/` |
| 84 | `changes/84-discord-shutdown-clean-reconnect/` |
| 85 | `changes/85-discord-pre-teardown-suppress/` |
| 86 | `changes/86-copilot-auth-timer-clamp/` |
| 87 | `changes/87-session-status-persisted-model/` |
| 88 | `changes/88-heartbeat-timer-rearm/` |
| 89 | `changes/89-doctor-rewrite-stale-plugin-paths/` |
| 90 | `changes/90-whatsapp-quoted-mention-gating/` |
| 91 | `changes/91-matrix-2person-dm-routing/` |
| 92 | `changes/92-ollama-non-2xx-model-fallback/` |
| 93 | `changes/93-feishu-synthetic-agent-id-guard/` |
| 94 | `changes/94-gemini-strip-empty-required/` |
| 95 | `changes/95-onboarding-gateway-port-auth/` |
| 96 | `changes/96-tui-system-message-boundaries/` |
| 97 | `changes/97-tui-activation-validate-args/` |
| 98 | `changes/98-model-switch-active-embedded-runs/` |
| 99 | `changes/99-codex-server-error-failover/` |
| 100 | `changes/100-memory-embedding-share-registrations/` |
| 101 | `changes/101-update-buape-carbon-beta/` |
| 102 | `changes/102-inbound-claim-attachment-arrays/` |
| 103 | `changes/103-matrix-preserve-sender-filenames/` |
| 104 | `changes/104-matrix-display-name-mentions/` |
| 105 | `changes/105-ollama-thinking-off-think-false/` |
| 106 | `changes/106-stage-pierre-diffs-dependencies/` |
| 107 | `changes/107-pierre-themes-no-json-imports/` |
| 108 | `changes/108-uninstall-remove-channel-config/` |
| 109 | `changes/109-matrix-prefer-explicit-dm-signals/` |
| 110 | `changes/110-matrix-secretref-env-resolution/` |
| 111 | `changes/111-teams-freshest-dm-conversation/` |
| 112 | `changes/112-gateway-session-workspace-reuse/` |
| 113 | `changes/113-brave-normalize-country-filter/` |
| 114 | `changes/114-discord-preserve-reply-indentation/` |
| 115 | `changes/115-daemon-status-close-reasons/` |
| 116 | `changes/116-http-410-retryable-timeout/` |
| 117 | `changes/117-subagent-completion-announce/` |
| 118 | `changes/118-matrix-crypto-create-require/` |
| 119 | `changes/119-matrix-e2ee-thumbnail-encrypt/` |
| 120 | `changes/120-telegram-forum-topic-routing/` |

Each directory contains:
- `CHANGE.md` — structured change description
- `investigation/` — empty directory (Step 2 will populate)

## Reference
- `version-string-search.md` — to be generated by parallel agent (not part of Step 1 core scope)
