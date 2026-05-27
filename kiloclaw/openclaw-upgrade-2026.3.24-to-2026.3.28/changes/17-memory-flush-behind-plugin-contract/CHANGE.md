# Change 17: Move pre-compaction memory flush behind memory plugin contract

Version: 2026.3.28
Category: Change
PR/Commit: N/A

## Raw Text
Memory/plugins: move the pre-compaction memory flush plan behind the active memory plugin contract so `memory-core` owns flush prompts and target-path policy instead of hardcoded core logic.
