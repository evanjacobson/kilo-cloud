# ACP/ACPX Analysis

Generated: 2026-04-03
Context: 2026.3.28 Fix #14 — "ACP/ACPX agent registry: align OpenClaw's ACPX
built-in agent mirror with the latest `openclaw/acpx` command defaults and built-in
aliases, pin versioned `npx` built-ins to exact versions, and stop unknown ACP agent
ids from falling through to raw `--agent` command execution on the MCP-proxy path."

Concern raised: "If any custom ACP agents are invoked by ID and not registered in the
updated ACPX built-in mirror, they will stop working."

---

## Investigation

Searched the entire KiloClaw codebase for ACP/ACPX references:

```
Patterns: \bACP\b, acpx, acp-, "acp", 'acp', acp_, /acp\b
Locations: kiloclaw/src/, kiloclaw/controller/src/, kiloclaw/packages/,
           kiloclaw/container/, kiloclaw/skills/, src/, kilo-app/, packages/
```

**Zero hits across all locations.**

No ACP or ACPX references anywhere in:
- `kiloclaw/controller/src/config-writer.ts`
- `kiloclaw/controller/src/bootstrap.ts`
- `kiloclaw/src/` (Cloudflare Worker)
- `kiloclaw/container/TOOLS.md`
- `kiloclaw/skills/` (empty directory)
- Broader monorepo (`src/`, `kilo-app/`, `packages/`)

---

## Verdict: NOT AFFECTED

KiloClaw does not configure, invoke, or expose ACP agents anywhere in its
infrastructure. Fix #14's breaking behavior (unknown ACP agent IDs no longer falling
through to raw `--agent` execution on the MCP-proxy path) only affects users who have
manually set up custom ACP agent IDs via their own openclaw config — nothing KiloClaw
writes or manages.
