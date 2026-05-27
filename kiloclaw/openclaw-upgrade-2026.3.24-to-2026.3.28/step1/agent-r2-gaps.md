# Agent R2: Gap Analysis of Agent R1 Changelog Matrix

Generated: 2026-04-03T01:10:00Z

## Methodology
Re-fetched all sources from scratch:
1. npm registry (`https://registry.npmjs.org/openclaw`) — confirmed versions 2026.3.24, 2026.3.28, 2026.3.28-beta.1 only in range; no 2026.3.25/26/27; no 2026.3.28-1 hotfix
2. GitHub release API (`/releases/tags/v2026.3.28`) — parsed raw `body` field
3. GitHub compare (`/compare/v2026.3.24...v2026.3.28`) — 1267 commits
4. GitHub release HTML page for visual cross-check

## Gaps Found

### Gap 1: Misclassification — Item #42 (BlueBubbles/groups)
- **Agent R1 classification**: Change
- **Correct classification**: Fix
- **Reason**: This item appears under the `### Fixes` section in the release notes, not under `### Changes`. While it adds new functionality (enriching group participant names), the release maintainers categorized it as a fix.

### Gap 2: Misclassification — Item #62 (MCP/channels)
- **Agent R1 classification**: Change
- **Correct classification**: Fix
- **Reason**: This item appears under `### Fixes` in the release notes. Agent R1 classified it as "Change" because it adds new MCP bridge functionality, but the release notes explicitly place it under Fixes.

### Gap 3: Misclassification — Item #9 (Plugins/CLI backends)
- **Agent R1 classification**: Breaking
- **Correct classification**: Change
- **Reason**: The release notes place this under `### Changes`, not `### Breaking`. While the CLI flag name changed from `--claude-cli-logs` to `--cli-backend-logs`, the old flag is explicitly kept as a **compatibility alias**. This is not a breaking change since the old flag still works.

### Gap 4: Misclassification — Item #18 (MiniMax model catalog trim)
- **Agent R1 classification**: Breaking
- **Correct classification**: Change
- **Reason**: The release notes place this under `### Changes`, not `### Breaking`. While removing models could be breaking for users who depend on them, the upstream maintainers chose to classify this as a Change. However, **for KiloClaw impact analysis**, this should be flagged as potentially breaking if KiloClaw references any removed MiniMax model ids (M2, M2.1, M2.5, VL-01). Recommend adding a note about this being potentially breaking for downstream.

### Gap 5: Misclassification — Item #101 (Discord/Carbon beta)
- **Agent R1 classification**: Chore
- **Correct classification**: Fix
- **Reason**: This item appears under `### Fixes` in the release notes. The `@buape/carbon` update is a dependency fix, not a chore.

### Gap 6: Missing item count verification
- Agent R1 lists items numbered 1-120, which matches the release notes content (2 Breaking + 21 Changes + 97 Fixes = 120 items).
- Cross-checked against rendered GitHub release page: all items present. **No missing items.**

### Gap 7: PR link accuracy for item #37 (ACP/ACPX)
- Agent R1 links to PR #28321 as a pull request link
- The release notes reference `#28321` but the rendered page links to an **issue** (#28321), not a pull request. Minor inaccuracy but link still resolves.

### Gap 8: Dependency Impact table duplication
- Items D1/D5/D6 in the Dependency Impact table duplicate items already in the main matrix (#101, #63, #107). This is intentional for cross-referencing but should be noted.
- No missing dependency impacts identified. The dependency changes are:
  - `@buape/carbon` (Discord) — constructor change
  - `@pierre/diffs` — runtime staging and theme loading
  - `@matrix-org/matrix-sdk-crypto-nodejs` — ESM binding fix
  - `matrix-js-sdk` — entrypoint crash fix
  - `openclaw/plugin-sdk` — moduleUrl threading
  - Pierre themes — JSON module import removal for newer Node

## Summary
- **5 misclassification gaps** found (items #9, #18, #42, #62, #101)
- **1 minor link type inaccuracy** (item #37 — issue vs pull)
- **0 missing items**
- **0 omitted versions**
- All version scope notes are correct
