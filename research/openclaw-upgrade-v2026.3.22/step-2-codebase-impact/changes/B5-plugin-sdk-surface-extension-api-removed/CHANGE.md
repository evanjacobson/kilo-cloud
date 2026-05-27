# B5: New plugin SDK surface openclaw/plugin-sdk/*; openclaw/extension-api removed with no compat shim

**Area**: Plugin
**Impact**: LIKELY

## Verbatim Release Note

Plugins/SDK: the new public plugin SDK surface is `openclaw/plugin-sdk/*`; `openclaw/extension-api` is removed with no compatibility shim. Bundled plugins must use injected runtime for host-side operations and any remaining direct imports must come from narrow `openclaw/plugin-sdk/*` subpaths instead of the monolithic SDK root.
