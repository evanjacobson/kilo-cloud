# Fix #102: inbound_claim Attachment Backwards Compatibility Proof

Generated: 2026-04-03
Changelog entry: "Plugins/inbound claims: pass full inbound attachment arrays through
`inbound_claim` hook metadata while keeping the legacy singular media attachment fields
for compatibility." (PR #55452)

---

## What Changed

PR #55452 body (fetched from GitHub REST API):

> I updated the inbound hook mapper so plugins receive the full staged attachment arrays
> instead of only the first attachment.
>
> - I preserved the existing singular `mediaPath` / `mediaType` metadata for compatibility.
> - I now also pass `mediaPaths` / `mediaTypes` through `inbound_claim` metadata.
> - I added a regression test that proves the mapper still derives the first attachment
>   for legacy consumers while exposing the full array for multi-attachment-aware plugins.
>
> This unblocks the multiple-attachment path for the Codex App Server plugin work in
> pwrdrvr/openclaw-codex-app-server#60.

**Version:** NEW IN 2026.3.28. Did not exist in 2026.3.24.

---

## Field Reference

### Before (2026.3.24 and earlier)
`inbound_claim` hook `metadata` included:
- `metadata.mediaPath` — singular string path to the first attachment
- `metadata.mediaType` — MIME type of the first attachment

### After (2026.3.28+)
`inbound_claim` hook `metadata` includes ALL of:
- `metadata.mediaPath` — **PRESERVED** (legacy, first attachment only)
- `metadata.mediaType` — **PRESERVED** (legacy, first attachment only)
- `metadata.mediaPaths` — **NEW** array of all attachment paths
- `metadata.mediaTypes` — **NEW** array of all attachment MIME types

PR #55452 explicitly adds a regression test proving legacy fields still resolve
correctly for single-attachment cases.

---

## `PluginHookInboundClaimEvent` Type (2026.3.28)

From `plugin-sdk/src/plugins/types.d.ts`:

```ts
export type PluginHookInboundClaimEvent = {
  content: string;
  body?: string;
  bodyForAgent?: string;
  transcript?: string;
  timestamp?: number;
  channel: string;
  accountId?: string;
  conversationId?: string;
  parentConversationId?: string;
  senderId?: string;
  senderName?: string;
  senderUsername?: string;
  threadId?: string | number;
  messageId?: string;
  isGroup: boolean;
  commandAuthorized?: boolean;
  wasMentioned?: boolean;
  metadata?: Record<string, unknown>;   // ← attachment fields live here
};
```

The attachment fields are in `metadata` (untyped `Record<string, unknown>`), not
as first-class typed properties on the event.

---

## KiloClaw Exposure

Searched entire KiloClaw codebase (`kiloclaw/src/`, `kiloclaw/controller/src/`,
`kiloclaw/packages/`, `cloudflare-webhook-agent-ingest/src/`,
`cloudflare-gmail-push/src/`) for: `inbound_claim`, `inboundClaim`, `inbound-claim`.

**Zero hits.** KiloClaw does not implement any `inbound_claim` hook handlers.

The relevant surface is `sendMessage` in `kiloclaw/src/stream-chat/client.ts`, which
currently sends text-only messages (no attachments). A JSDoc comment was added there
documenting the legacy vs. new field distinction and future guidance.

---

## Code Change Made

`kiloclaw/src/stream-chat/client.ts` — added to `sendMessage` JSDoc:

```
Attachment note (openclaw ≥ 2026.3.28, PR #55452):
When openclaw fires the `inbound_claim` plugin hook for a message that carries
media, it now passes both:
  - `metadata.mediaPath` / `metadata.mediaType`  — legacy singular fields (PRESERVED)
  - `metadata.mediaPaths` / `metadata.mediaTypes` — new array fields (prefer these)
This function currently sends text-only messages. If attachment support is ever
added here, populate Stream Chat's `attachments` array and prefer the new array
fields in any `inbound_claim` handler. The singular fields are legacy and may be
removed in a future openclaw release.
See: https://github.com/openclaw/openclaw/pull/55452
```

---

## Verdict: NOT AFFECTED (backwards compatible, future guidance documented)

The fix is fully backwards compatible — legacy fields are preserved by PR regression
test. KiloClaw has no `inbound_claim` handlers. The code comment ensures future
developers know to use array fields if attachment support is ever added.
