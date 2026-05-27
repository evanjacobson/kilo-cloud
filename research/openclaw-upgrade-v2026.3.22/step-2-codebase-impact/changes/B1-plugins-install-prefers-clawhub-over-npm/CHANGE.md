# B1: openclaw plugins install now prefers ClawHub over npm for npm-safe names

**Area**: Plugin
**Impact**: POSSIBLE

## Verbatim Release Note

Plugins/install: bare `openclaw plugins install <package>` now prefers ClawHub before npm for npm-safe names, and only falls back to npm when ClawHub does not have that package or version.
