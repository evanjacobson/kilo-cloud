# Version String Search: 2026.3.24

Searched: kiloclaw/ (all files)
Date: 2026-04-02T19:08:11-06:00

## Matches

### Match 1: Dockerfile:45
- **Context**:
  ```
  # Install OpenClaw
  # Pin to specific version for reproducible builds
  RUN npm install -g openclaw@2026.3.24 \
      && openclaw --version
  ```
- **Classification**: NEEDS_UPDATE
- **Reason**: This is the pinned install version for the Docker image. Must be updated to `2026.3.28` for the upgrade.

### Match 2: .dev.vars.example:57
- **Context**:
  ```
  # enabling per-user version tracking. Without this, version tracking fields
  # will be null and instances fall back to FLY_IMAGE_TAG directly.
  OPENCLAW_VERSION=2026.3.24
  ```
- **Classification**: NEEDS_UPDATE
- **Reason**: Example environment variable showing the current openclaw version. Should be updated to `2026.3.28` so new dev setups use the correct version.

### Match 3: e2e/docker-image-testing.md:144
- **Context**:
  ```
  # Check versions
  docker run --rm kiloclaw:test node --version        # v22.13.1
  docker run --rm kiloclaw:test openclaw --version    # 2026.3.24
  ```
- **Classification**: NEEDS_UPDATE
- **Reason**: Documentation comment showing expected `openclaw --version` output. Should reflect the new version `2026.3.28`.

### Match 4: openclaw-upgrade-2026.3.24-to-2026.3.28/TASK.md:1
- **Context**:
  ```
  # Task: Upgrade OpenClaw 2026.3.24 -> 2026.3.28
  ```
- **Classification**: INTENTIONAL
- **Reason**: Upgrade task metadata file describing the upgrade itself. Historical reference.

### Match 5: openclaw-upgrade-2026.3.24-to-2026.3.28/TASK.md:3
- **Context**:
  ```
  **Current version**: 2026.3.24
  ```
- **Classification**: INTENTIONAL
- **Reason**: Upgrade task metadata documenting the source version of the upgrade.

### Match 6: openclaw-upgrade-2026.3.24-to-2026.3.28/TASK.md:5
- **Context**:
  ```
  **Run dir**: `kiloclaw/openclaw-upgrade-2026.3.24-to-2026.3.28/`
  ```
- **Classification**: INTENTIONAL
- **Reason**: Directory name reference in upgrade task metadata.

### Match 7: openclaw-upgrade-2026.3.24-to-2026.3.28/TASK.md:11
- **Context**:
  ```
  (No hotfix patches found between 2026.3.24 and 2026.3.28)
  ```
- **Classification**: INTENTIONAL
- **Reason**: Upgrade task metadata noting version range. Historical reference.

### Match 8: openclaw-upgrade-2026.3.24-to-2026.3.28/LOG.md:1
- **Context**:
  ```
  # Upgrade Log: openclaw 2026.3.24 -> 2026.3.28
  ```
- **Classification**: INTENTIONAL
- **Reason**: Upgrade log title documenting the upgrade. Historical reference.

## Summary
- Total matches: 8
- NEEDS_UPDATE: 3
- INTENTIONAL: 5
