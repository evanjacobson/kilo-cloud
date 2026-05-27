# Change 118: Load `@matrix-org/matrix-sdk-crypto-nodejs` through `createRequire` for E2EE in ESM

Version: 2026.3.28
Category: Fix
PR/Commit: https://github.com/openclaw/openclaw/pull/54566

## Raw Text
Plugins/Matrix: load bundled `@matrix-org/matrix-sdk-crypto-nodejs` through `createRequire(...)` so E2EE media send and receive keep the package-local native binding lookup working in packaged ESM builds.
