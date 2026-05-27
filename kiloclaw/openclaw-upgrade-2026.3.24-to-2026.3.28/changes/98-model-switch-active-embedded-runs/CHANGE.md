# Change 98: Apply `/model` changes to active embedded runs at next safe retry boundary

Version: 2026.3.28
Category: Fix
PR/Commit: N/A

## Raw Text
Agents/model switching: apply `/model` changes to active embedded runs at the next safe retry boundary, so overloaded or retrying turns switch to the newly selected model instead of staying pinned to the old provider.
