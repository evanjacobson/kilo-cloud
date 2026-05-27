# Change 34: Defer zsh `compdef` registration until `compinit` is available

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/56555

## Raw Text
CLI/zsh: defer `compdef` registration until `compinit` is available so zsh completion loads cleanly with plugin managers and manual setups.
