# Fix #13: NO_REPLY Envelope Suppression Verification

Generated: 2026-04-03
Changelog entry: "Auto-reply: suppress JSON-wrapped `{"action":"NO_REPLY"}` control
envelopes before channel delivery with a strict single-key detector; preserves media
when text is only a silent envelope." (PR #56612)

---

## What the Fix Does

Before 2026.3.28: if an agent returned a message whose text content was exactly
`{"action":"NO_REPLY"}` (or similar JSON control envelope), openclaw would deliver
that raw JSON string to the channel (Telegram, Discord, Stream Chat, etc.), causing
visible garbage in the chat.

After 2026.3.28: openclaw detects single-key JSON objects with `action: "NO_REPLY"`
and suppresses them before channel delivery. Media attachments in the same turn are
preserved.

---

## KiloClaw Exposure Check

Question: does KiloClaw's webhook/trigger infrastructure ever produce messages that
contain `{"action":"NO_REPLY"}` control envelopes?

### Search results

Searched the following for `NO_REPLY`, `no.reply`, `action.*NO_REPLY`, `NO_REPLY.*action`:

- `kiloclaw/src/` — **0 hits**
- `kiloclaw/controller/src/` — **0 hits**
- `cloudflare-webhook-agent-ingest/src/` — **0 hits**
- `cloudflare-gmail-push/src/` — **0 hits**

### Prompt template analysis

The webhook trigger prompt templates (configured by users in `WebhookIntegrationSection`)
use plain text interpolation only:

Default webhook prompt:
```
You received a webhook event. Here is the payload:\n\n{{bodyJson}}
```

Default scheduled prompt:
```
Run your scheduled task. Triggered at {{scheduledTime}}.
```

Available variables: `{{body}}`, `{{bodyJson}}`, `{{method}}`, `{{headers}}`,
`{{path}}`, `{{query}}`, `{{timestamp}}`, `{{scheduledTime}}`.

The `renderPromptTemplate` function in `cloudflare-webhook-agent-ingest/src/util/prompt-template.ts`
performs simple string substitution. No mechanism exists by which template rendering
could produce a `{"action":"NO_REPLY"}` envelope.

---

## Code Change Made

`kiloclaw/src/routes/platform.ts` — added comment at the `send-chat-message` route:

```
// NO_REPLY note: openclaw 2026.3.28 (fix #13) suppresses JSON control envelopes of
// the form {"action":"NO_REPLY"} before they reach Stream Chat delivery. KiloClaw
// never generates these envelopes — prompt templates in cloudflare-webhook-agent-ingest
// produce plain text only. This assertion must hold: if prompt templates are ever
// changed to emit structured JSON responses, verify no NO_REPLY envelopes can leak
// into the message field passed here.
```

---

## Verdict: NOT AFFECTED — fix is a positive safety net

KiloClaw never generates `{"action":"NO_REPLY"}` envelopes. The fix provides a safety
net at the openclaw layer in case the agent ever produces one (e.g., from an LLM
producing JSON-structured responses when it shouldn't). The fix improves reliability
without requiring any KiloClaw code change.

The comment in `platform.ts` encodes the invariant so future maintainers know the
assumption and what to verify if prompt templates change.
