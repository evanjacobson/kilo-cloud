# Investigation: B10 — Block build-tool JVM injection in exec environment

## Risk Rating: MEDIUM

## Search Queries Run
- `MAVEN_OPTS|SBT_OPTS|GLIBC_TUNABLES|GRADLE` in kiloclaw/ (no results)
- `exec\.host|exec\.security|exec\.ask` in controller/src/config-writer.ts (lines 211-214)
- `tools.exec` in kiloclaw/ (config-writer.ts, config-writer.test.ts)

## Files Examined
- `controller/src/config-writer.ts` — exec config: host=gateway, security=allowlist, ask=on-miss
- `src/gateway/env.ts` — passes KILOCLAW_EXEC_SECURITY and KILOCLAW_EXEC_ASK

## Findings

KiloClaw configures exec as:
- `tools.exec.host = 'gateway'` (exec runs on the gateway host, no Docker sandbox)
- `tools.exec.security = env.KILOCLAW_EXEC_SECURITY || 'allowlist'` (default: allowlist)
- `tools.exec.ask = env.KILOCLAW_EXEC_ASK || 'on-miss'` (default: ask on miss)

The change blocks `MAVEN_OPTS`, `SBT_OPTS`, `GLIBC_TUNABLES`, `.NET` hijack, and Gradle init redirect from being injected into the exec environment. This is a security hardening that restricts environment variable passthrough during command execution.

**Impact on KiloClaw users**: Users who work on JVM/Maven/Gradle/.NET projects and rely on these env vars being available in exec sessions will find them blocked. Since KiloClaw's exec mode is `gateway` (no sandbox), all commands run directly on the container. The env var blocking happens at the OpenClaw exec layer before the command is spawned.

This is a security improvement but could cause confusion for users working on JVM projects who set these env vars expecting them to be available.

## Impact
- Users working with JVM build tools (Maven, SBT, Gradle) may find their environment variables blocked during exec
- Security improvement — prevents potential injection attacks via build tool configuration
- Only affects users who explicitly set these env vars

## Required Actions
- **DOCUMENT**: Note in upgrade release notes that JVM build tool env vars are now blocked in exec sessions
- No code changes needed — this is a security hardening
