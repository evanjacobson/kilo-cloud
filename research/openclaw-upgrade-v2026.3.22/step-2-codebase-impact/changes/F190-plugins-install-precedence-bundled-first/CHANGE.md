# F190: Plugins: keep bundled ahead of globals; let explicit installs win ties

**Area**: Plugin
**Impact**: CERTAIN

## Verbatim Release Note

Plugins/install precedence: keep bundled plugins ahead of auto-discovered globals by default, but let an explicitly installed plugin record win its own duplicate-id tie so installed channel plugins load from `~/.openclaw/extensions` after `openclaw plugins install`.
