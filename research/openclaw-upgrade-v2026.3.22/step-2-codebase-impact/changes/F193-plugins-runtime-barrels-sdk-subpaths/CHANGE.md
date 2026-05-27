# F193: Plugins: route extension imports through plugin-sdk subpaths; block cross-package escapes

**Area**: Plugin
**Impact**: CERTAIN

## Verbatim Release Note

Plugins/runtime barrels: route bundled extension runtime imports through public `openclaw/plugin-sdk/*` subpaths and block relative cross-package escapes so packaged extensions stop depending on monorepo-only relative paths.
