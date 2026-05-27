# F33: Control UI: avoid eager temp-dir resolution in browser logger imports

**Area**: Other
**Impact**: POSSIBLE

## Verbatim Release Note

Control UI/logging: make browser-safe logger imports avoid eager temp-dir resolution so the bundled Control UI no longer crashes to a blank screen when logging reaches `tmp-openclaw-dir`.
