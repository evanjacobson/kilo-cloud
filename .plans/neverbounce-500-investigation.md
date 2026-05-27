# NeverBounce 500 Error Investigation

**Date**: 2026-04-04
**Branch**: better-neverbounce-handling
**Related PR**: #1499 (merged 2025-03-25)

## Problem

A real icloud.com email address that NeverBounce marks as `invalid` is hitting the generic 500 error path in `src/app/api/auth/magic-link/route.ts` instead of the intended 400 ("Unable to deliver email to this address").

## Code Flow (happy path)

1. `verifyEmail(email)` calls NeverBounce `/v4.2/single/check`
2. NeverBounce returns `{ status: "success", result: "invalid" }`
3. `BLOCKED_RESULTS.has("invalid")` → `true` → `verifyEmail` returns `false`
4. `send()` returns `{ sent: false, reason: 'neverbounce_rejected' }`
5. Magic-link route returns 400

## What's actually happening

`verifyEmail` must be **failing open** for this specific request. Every error path returns `true` (allow send):

- `!NEVERBOUNCE_API_KEY` → `true` (API key not set)
- `!response.ok` → `true` (HTTP error from NeverBounce)
- `data.status !== 'success'` → `true` (API-level error like `auth_failure`, `throttle_triggered`)
- Any exception (including 5s `AbortSignal.timeout`) → `true`

When `verifyEmail` fails open, the email proceeds to Mailgun. Mailgun then either:
- **Throws an exception** for the invalid address → unhandled all the way up → Next.js generic 500
- Returns falsy (not configured) → `{ sent: false, reason: 'provider_not_configured' }` → explicit 500 on route line 72

## Key files

- `src/lib/email-neverbounce.ts` — NeverBounce verification (fail-open on all errors)
- `src/lib/email.ts` — `send()` function, `SendResult` type
- `src/app/api/auth/magic-link/route.ts` — route handler, lines 61-76
- `src/lib/email-mailgun.ts` — Mailgun send (can throw, no try/catch in `send()`)

## NeverBounce API details

- Endpoint: `GET https://api.neverbounce.com/v4.2/single/check?key=...&email=...`
- Result codes table: https://www.neverbounce.com/help/result-codes
- The API returns **text strings** (`"valid"`, `"invalid"`, `"disposable"`, `"catchall"`, `"unknown"`) in the `result` field — confirmed by testing the current code which works correctly
- Note: The official NeverBounce Node SDK (`neverbounce` npm package) TypeScript types declare `result: number` (enum 0-4), but the actual API returns text. The SDK's `VerificationObject` maps between the two formats. The docs example at https://developers.neverbounce.com/docs/verifying-an-email shows `"result": "valid"` (text), which matches observed behavior.

## `SendResult` reason codes (application-level, not from NeverBounce)

```typescript
export type SendResult =
  | { sent: true }
  | { sent: false; reason: 'neverbounce_rejected' | 'provider_not_configured' };
```

- `neverbounce_rejected` — NeverBounce returned `invalid` or `disposable`
- `provider_not_configured` — Mailgun/CIO credentials missing (sendViaMailgun returned `false`)

## Root cause hypothesis

`verifyEmail` hit one of its fail-open paths (transient NeverBounce failure), allowing the invalid email through to Mailgun. Mailgun then rejected it by throwing an exception. Since `send()` has no try/catch around `sendViaMailgun()`, the exception propagated up through `sendMagicLinkEmail()` to the route handler, which also has no try/catch, resulting in a Next.js generic 500.

## Missing: what triggered fail-open?

The specific fail-open path is unknown. Check Sentry for these messages around the time of the incident:

- `"NeverBounce verification check failed"` → exception/timeout path
- `"NeverBounce API returned non-success status: ..."` → API-level error path
- If neither exists, it was either `!response.ok` (HTTP error, only logged to console.warn) or `!NEVERBOUNCE_API_KEY` (key missing from env)

## Issues to fix

1. **No `SendResult` variant for Mailgun send failures**: `send()` doesn't catch Mailgun exceptions. If Mailgun throws, it's an unhandled exception rather than a `SendResult`. Need either a try/catch in `send()` or a new reason like `'provider_send_failed'`.

2. **Fail-open means invalid emails reach Mailgun**: When NeverBounce is transiently unavailable, known-bad emails get sent to Mailgun which may reject them with an exception. The fail-open design is intentional (don't block legitimate emails if NeverBounce is down), but the downstream error handling doesn't account for it.

3. **Observability gap**: The `!response.ok` path only logs to `console.warn` — no Sentry report. The `!NEVERBOUNCE_API_KEY` path is completely silent. Makes it hard to diagnose which fail-open path was taken.

## Possible fixes

- Wrap `sendViaMailgun()` call in `send()` with try/catch, return a new `SendResult` reason (e.g. `'provider_send_failed'`)
- Have the magic-link route handle `provider_send_failed` with an appropriate user-facing error
- Add Sentry reporting to the `!response.ok` path
- Consider whether `!NEVERBOUNCE_API_KEY` should also report to Sentry (at least once / on first occurrence)
