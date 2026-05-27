# Change 79: Reconcile `sessions.json.compactionCount` after late embedded auto-compaction

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/45493

## Raw Text
Agents/compaction: reconcile `sessions.json.compactionCount` after a late embedded auto-compaction success so persisted session counts catch up once the handler reports completion.
