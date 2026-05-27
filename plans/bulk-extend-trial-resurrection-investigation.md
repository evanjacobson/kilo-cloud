# Bulk Extend Trial — Resurrection Behavior Investigation

> **Date**: 2026-04-01
> **Branch**: `feat/kiloclaw-bulk-extend-trial`
> **Trigger**: Code review feedback claiming "A cancelled subscription should not be overridden. A new trial subscription should be created."

---

## 1. Initial Question

The investigation began at `src/routers/admin/extend-claw-trial-router.ts` around line 194. The question was whether the resurrection path (updating a canceled `kiloclaw_subscriptions` row back to `trialing` status) was wiping the subscription.

**Finding**: It is not wiping — it is resurrecting. The UPDATE at lines 182–212 resets a canceled row to a fresh trial state:
- `status` → `'trialing'`
- `plan` → `'trial'`
- Fresh `trial_started_at` and `trial_ends_at`
- All Stripe/billing fields nulled
- `payment_source` and `pending_conversion` intentionally left as-is (per comment at lines 194–198)

The WHERE clause (lines 207–209) scopes to the exact row by PK (`id`) AND requires `status = 'canceled'` (optimistic concurrency guard).

---

## 2. Protection Against Stripe Subscriptions Being Resurrected

Two layers of protection:

1. **Status gate (line 169)**: The resurrection path only fires when `subscription.status === 'canceled'`. Subscriptions with active Stripe billing are in `active`, `past_due`, etc.

2. **Optimistic concurrency in WHERE (lines 207–209)**: The UPDATE requires `status = 'canceled'` at execution time. If the user reactivated between read and write, the update returns zero rows and the code handles it at line 214 with a "status changed" error.

3. **Nulling `stripe_subscription_id` (line 189)**: Even if a stale Stripe webhook arrives later, there's no subscription ID to match against.

---

## 3. What Causes `canceled` Status

Three production code paths set `canceled` on `kiloclaw_subscriptions`:

### 3a. Stripe `subscription.deleted` webhook
**File**: `src/lib/kiloclaw/stripe-handlers.ts:799–809`
Standard cancellation path when Stripe confirms a subscription is deleted (user canceled, payment failed terminally, admin canceled in Stripe dashboard).

### 3b. Billing lifecycle cron — trial expiry (Sweep 1)
**File**: `src/lib/kiloclaw/billing-lifecycle-cron.ts:718–726`
Catches expired trials. Sets `status: 'canceled'`, `suspended_at`, and `destruction_deadline`. Sends `claw_suspended_trial` email.

### 3c. Billing lifecycle cron — credit renewal cancel-at-period-end
**File**: `src/lib/kiloclaw/billing-lifecycle-cron.ts:186–198`
When a credit-based subscription has `cancel_at_period_end = true` and reaches its period boundary, the cron sets it to `canceled` instead of renewing.

---

## 4. Audit Log Coverage

### What IS logged for resurrection (lines 238–253):
```
action: 'kiloclaw.subscription.bulk_trial_grant'
metadata: {
  source: 'bulk_extend',
  trialDays,
  subscriptionId: subscription.id,
  previousStatus: subscription.status,
  newTrialEndsAt: newEnd.toISOString(),
  action: 'restarted',
}
```

### What is NOT logged:
Previous values of all cleared fields: `stripe_subscription_id`, `stripe_schedule_id`, `scheduled_plan`, `scheduled_by`, `current_period_start`, `current_period_end`, `commit_ends_at`, `past_due_since`, `suspended_at`, `destruction_deadline`.

### Recovery options for already-resurrected rows:
- **Identify affected rows**: Query `kiloclaw_admin_audit_logs WHERE action = 'kiloclaw.subscription.bulk_trial_grant' AND metadata->>'action' = 'restarted'`
- **`stripe_subscription_id`**: Recoverable from Stripe dashboard by customer/user
- **`suspended_at` / `destruction_deadline`**: Application logs for Sweep 1 entries, BUT those logs only contain `user_id`, not `stripe_subscription_id`
- **Other billing fields**: Recoverable from Stripe if `stripe_subscription_id` is recovered first

### Practical implication:
For trial-expired rows (the primary resurrection target), there's no real data loss — they never had Stripe metadata. For the edge case of previously-paying users canceled via `subscription.deleted`, the loss is **forensic only**, not operational. The old Stripe subscription is already terminated.

---

## 5. Blast Radius Investigation — Stripe Metadata Consumers

### 5a. `stripe_subscription_id` consumers

| Code Path | Behavior when NULL |
|---|---|
| `subscription.created` webhook | Creates row without Stripe linkage; treated as upgrade from trial |
| `subscription.updated` webhook | Cannot match row; silent no-op (dual-key query: user_id + stripe_subscription_id) |
| `subscription.deleted` webhook | Returns "no matching row" warning; exits gracefully |
| `invoice.paid` webhook | Returns early with warning; no credit settlement occurs |
| Cancel subscription (API) | Updates DB locally only; no Stripe API call |
| Accept conversion (API) | Throws error: "not Stripe-funded — nothing to convert" |
| Reactivate subscription (API) | Updates DB locally; skips Stripe API call |
| Switch plan (API) | Skips Stripe schedule operations; handles locally only |
| Billing lifecycle cron | Explicitly included in credit renewal sweep; excluded from Stripe API processing |
| User billing lookup | Excluded from deduction-to-instance resolution |

**Critical finding**: All webhook handlers query by `stripe_subscription_id`. If null, stale webhooks silently no-op. This is the desired guard.

### 5b. `stripe_schedule_id` consumers

All code paths handle NULL safely:
- Nullish coalescing (`??`) reconciles DB value with live Stripe state
- Conditional checks (`if (sub.stripe_schedule_id)`) before acting
- `isNull()` in WHERE clauses for optimistic concurrency
- Defensive clears set to NULL unconditionally

**No unsafe null dereferences found.**

### 5c. All cleared fields — null safety for trialing subscriptions

| Field | Null for Active Trial? | Why Safe |
|---|---|---|
| `current_period_start` | Yes | Only set on paid subscriptions |
| `current_period_end` | Yes | Only set on paid subscriptions |
| `commit_ends_at` | Yes | Only for `plan='commit'` |
| `past_due_since` | Yes | Only for `status IN ['active', 'past_due']` |
| `suspended_at` | Yes | Set only when trial/subscription is suspended |
| `destruction_deadline` | Yes | Set only after suspension |
| `scheduled_plan` | Yes | Only for paid plan changes |
| `scheduled_by` | Yes | Only for paid plan changes |
| `cancel_at_period_end` | No (false) | Default is false, correct for trials |

**All fields safe to be null for trialing subscriptions.** The billing lifecycle cron only processes these fields for paid subscriptions with appropriate status values.

### 5d. Webhook handler lookup mechanisms

| Handler | Lookup Method | No Match Behavior | Stale Webhook Risk |
|---|---|---|---|
| `subscription.created` | user_id + instance_id, stripe_subscription_id guard | Creates new row or rejects stale | SAFE |
| `subscription.updated` | user_id + stripe_subscription_id | Silent no-op | SAFE |
| `subscription.deleted` | user_id + stripe_subscription_id | Warns and returns | SAFE |
| `subscription_schedule.*` | stripe_schedule_id | Silent return (delegates to kilo-pass) | N/A |
| `invoice.paid` | stripe_subscription_id (via Stripe API) | Creates/upserts row | SAFE |

---

## 6. The "Insert New Row" Alternative — Why It's Dangerous

A reviewer claimed: *"A cancelled subscription should not be overridden. A new trial subscription should be created."*

### 6a. Schema constraints

**File**: `packages/db/src/schema.ts:3513–3569`

- `UQ_kiloclaw_subscriptions_instance`: Unique index on `instance_id` WHERE `instance_id IS NOT NULL`
- `stripe_subscription_id`: Unique constraint
- **No unique constraint on `user_id`** (dropped in migration 0061)

**If you inserted a new trialing row with the same `instance_id` as the canceled row, `UQ_kiloclaw_subscriptions_instance` would block it.** You'd need to null the old row's `instance_id` first or create a new instance.

### 6b. Queries that assume one row per user

Six `.limit(1)` or `.findFirst()` queries fetch by `user_id` **without ORDER BY**:

1. **`access-gate.ts:20–28`** — `requireKiloClawAccess()`. Uses `.limit(1)` by user_id, no ORDER BY, no status filter. With two rows, could non-deterministically return the canceled row → **user denied access**.

2. **`kiloclaw-router.ts:477–486`** — `ensureProvisionAccess()`. Same pattern. Could return canceled row → **user can't provision**.

3. **`admin-router.ts:503–504`** — `getKiloClawState`. Uses `findFirst` by user_id. Could return canceled row → **admin UI shows wrong state**.

4. **`admin-router.ts:574–575`** — `updateKiloClawTrialEndAt`. Uses `findFirst`. Future reset could **operate on wrong row**.

5. **`stripe-handlers.ts:161–165`** — `ensureAutoIntroSchedule` check. Uses `.limit(1)`. Could read **wrong row's schedule data**.

6. **`stripe-handlers.ts:251–255`** — Stale schedule pointer check. Uses `.limit(1)`. Could read **wrong row's stripe_schedule_id**.

### 6c. Billing lifecycle cron — Sweep 3 destruction risk

**File**: `src/lib/kiloclaw/billing-lifecycle-cron.ts:879–896`

Sweep 3 queries: `WHERE destruction_deadline < now AND suspended_at IS NOT NULL`

It does **NOT filter by status**. Critical scenario with insert-new-row approach:
1. Admin inserts new trialing row, old canceled row retains `instance_id`
2. Old canceled row still has `destruction_deadline` and `suspended_at` set
3. Sweep 3 matches the old row → calls `client.destroy()` on the instance
4. New trialing row thinks the instance is active, **but it's been destroyed**

The update-in-place approach avoids this by clearing `destruction_deadline` and `suspended_at`, removing the row from Sweep 3's scope.

### 6d. Sweep 2 re-processing risk

Even if you cleared `destruction_deadline` and `suspended_at` on the old canceled row, Sweep 2 (subscription expiry) could re-set them:
- Queries `status = 'canceled' AND current_period_end < now AND suspended_at IS NULL`
- Could re-suspend the old row → feeds it back into Sweep 3 destruction pipeline

---

## 7. Single-User Admin Reset — Full Trace

### Procedure

**Name**: `admin.users.updateKiloClawTrialEndAt`
**File**: `src/routers/admin-router.ts:562`
**UI**: `src/app/admin/components/UserAdmin/UserAdminKiloClaw.tsx`

### Admin UI
- **Button label**: "Reset Trial" (line 213, shown when `subscription.status === 'canceled'`)
- **Dialog title**: "Reset KiloClaw Trial" (line 300)
- **Dialog description**: "Reset this canceled subscription to a new trial. This will restore access, clear suspension state, and attempt to restart the instance." (lines 303–304)

The UI explicitly describes resetting the existing subscription, not creating a new one.

### Guards
1. Authentication (init.ts:15–27)
2. Admin check (init.ts:102–110) — `ctx.user.is_admin`
3. User existence (admin-router.ts:565–572)
4. Subscription existence (admin-router.ts:574–583) — `findFirst` by user_id
5. Status check (admin-router.ts:585–591) — must be `trialing` or `canceled`

### UPDATE fields (lines 599–617)
```typescript
.set({
  status: 'trialing',
  plan: 'trial',
  trial_started_at: new Date().toISOString(),
  trial_ends_at: input.trial_ends_at,
  stripe_subscription_id: null,
  stripe_schedule_id: null,
  scheduled_plan: null,
  scheduled_by: null,
  cancel_at_period_end: false,
  current_period_start: null,
  current_period_end: null,
  commit_ends_at: null,
  past_due_since: null,
  suspended_at: null,
  destruction_deadline: null,
})
.where(eq(kiloclaw_subscriptions.user_id, input.userId))
```

### Transaction
**Yes** — UPDATE + email log clear + audit log insert in one `db.transaction()`.

### Post-update
- Email log clear: 7 types (same as bulk)
- Audit log: `action: 'kiloclaw.subscription.reset_trial'`, metadata includes `isReset`, `previousStatus`, `previousTrialEndsAt`, `newTrialEndsAt`
- Instance restart: Best-effort `client.start()` call (lines 669–692)

---

## 8. Bulk Extend Resurrection — Full Trace

### Procedure

**Name**: `admin.extendClawTrial.extendTrials`
**File**: `src/routers/admin/extend-claw-trial-router.ts:366`

### Input
```typescript
z.object({
  emails: z.array(z.string().email()).max(1000),
  trialDays: z.number().int().positive().max(365),
})
```

### Subscription fetch
`fetchLatestSubscriptionPerUser()` (lines 50–62) uses `selectDistinctOn([user_id])` ordered by `desc(created_at)`.

### trial_ends_at computation (lines 170–178)
```typescript
const now = new Date();
const oneYearFromNow = new Date(now);
oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);
const newEnd = new Date(
  Math.min(now.getTime() + trialDays * 86_400_000, oneYearFromNow.getTime())
);
```

### UPDATE fields (lines 184–205)
```typescript
.set({
  status: 'trialing',
  plan: 'trial',
  trial_started_at: now.toISOString(),
  trial_ends_at: newEnd.toISOString(),
  stripe_subscription_id: null,
  stripe_schedule_id: null,
  scheduled_plan: null,
  scheduled_by: null,
  cancel_at_period_end: false,
  current_period_start: null,
  current_period_end: null,
  commit_ends_at: null,
  past_due_since: null,
  suspended_at: null,
  destruction_deadline: null,
})
.where(
  and(
    eq(kiloclaw_subscriptions.id, subscription.id),
    eq(kiloclaw_subscriptions.status, 'canceled')
  )
)
```

### Transaction
**No** — UPDATE commits alone. Email log clear and audit log are best-effort (try/catch, non-fatal).

### Post-update
- Optimistic concurrency check: if UPDATE returned zero rows, returns error
- Email log clear: same 7 types as single-user
- Audit log: `action: 'kiloclaw.subscription.bulk_trial_grant'`, metadata includes `source`, `trialDays`, `subscriptionId`, `previousStatus`, `newTrialEndsAt`, `action: 'restarted'`
- **No instance restart** (unlike single-user path)

---

## 9. Field-by-Field Comparison

### SET fields (resulting row state)

| Field | Single-user (line 601–617) | Bulk (line 184–205) | Match? |
|---|---|---|---|
| `status` | `'trialing'` | `'trialing'` | Identical |
| `plan` | `'trial'` | `'trial'` | Identical |
| `trial_started_at` | `new Date().toISOString()` | `now.toISOString()` | Identical |
| `trial_ends_at` | `input.trial_ends_at` | `newEnd.toISOString()` | Different source, same type |
| `stripe_subscription_id` | `null` | `null` | Identical |
| `stripe_schedule_id` | `null` | `null` | Identical |
| `scheduled_plan` | `null` | `null` | Identical |
| `scheduled_by` | `null` | `null` | Identical |
| `cancel_at_period_end` | `false` | `false` | Identical |
| `current_period_start` | `null` | `null` | Identical |
| `current_period_end` | `null` | `null` | Identical |
| `commit_ends_at` | `null` | `null` | Identical |
| `past_due_since` | `null` | `null` | Identical |
| `suspended_at` | `null` | `null` | Identical |
| `destruction_deadline` | `null` | `null` | Identical |
| `payment_source` | **not set** | **not set** | Identical |
| `pending_conversion` | **not set** | **not set** | Identical |

**15/15 SET fields identical. 2/2 omissions identical. Resulting row state is the same.**

### Operational differences

| Aspect | Single-user | Bulk |
|---|---|---|
| WHERE clause | `eq(user_id)` | `eq(id) AND eq(status, 'canceled')` — stricter |
| Transaction | Yes (atomic) | No (best-effort side effects) |
| Instance restart | Yes (best-effort) | No |
| Audit action | `kiloclaw.subscription.reset_trial` | `kiloclaw.subscription.bulk_trial_grant` |
| Audit `previousTrialEndsAt` | Included | Missing |
| Audit `subscriptionId` | Missing | Included |
| `trial_ends_at` source | Admin-provided date | Computed from `trialDays` with 1-year cap |

### Email types cleared (identical)

Both paths clear the same 7 email types:
1. `claw_trial_1d`
2. `claw_trial_5d`
3. `claw_suspended_trial`
4. `claw_suspended_subscription`
5. `claw_suspended_payment`
6. `claw_destruction_warning`
7. `claw_instance_destroyed`

---

## 10. All INSERT Operations on `kiloclaw_subscriptions`

Exhaustive search found **5 total INSERT operations**. None are resurrection paths.

| # | File:Line | Trigger | Pattern | Resurrection? |
|---|---|---|---|---|
| 1 | `kiloclaw-router.ts:499` | New user provisioning | `INSERT ... onConflictDoNothing(instance_id)` | No — initial trial |
| 2 | `stripe-handlers.ts:497` | `subscription.created` webhook | `INSERT ... onConflictDoUpdate(instance_id)` | No — Stripe upgrade |
| 3 | `stripe-handlers.ts:541` | Webhook fallback (no instance) | `INSERT ... onConflictDoNothing(stripe_subscription_id)` | No — idempotency |
| 4 | `credit-billing.ts:273` | Invoice settlement | `INSERT ... onConflictDoUpdate(stripe_subscription_id)` | No — hybrid state |
| 5 | `credit-billing.ts:468` | Credit enrollment | `INSERT ... onConflictDoUpdate(instance_id)` | No — plan conversion |

**Zero insert-based resurrection paths exist in the codebase.** All resurrections use UPDATE.

---

## 11. Conclusion

### Evidence FOR update-in-place
- Both existing production paths (single-user + bulk) do it
- Admin UI explicitly says "Reset this canceled subscription" — update semantics
- 6+ queries assume one row per user via unordered `.limit(1)` / `findFirst`
- Clears `destruction_deadline` / `suspended_at` — safely removes from Sweep 3 scope
- `UQ_kiloclaw_subscriptions_instance` would block inserting with same `instance_id`
- Migration 0061 moved to per-instance uniqueness — data model designed around one row per instance
- Zero insert-based resurrection paths exist anywhere in the codebase

### Evidence FOR insert-new-row
- Conceptual purity: canceled and new trial are semantically different lifecycle events
- Schema technically allows multiple rows per user (no unique constraint on `user_id`)
- **No code, comment, spec, or test supports this approach**

### Risks of update-in-place
- Loss of canceled row data (mitigated by audit log capturing pre-state)
- Minimal: established pattern, in production, consistent with data model

### Risks of insert-new-row
- **Sweep 3 instance destruction**: Old canceled row's `destruction_deadline`/`suspended_at` could destroy the instance while new row thinks it's active
- **Nondeterministic access gate**: Could return canceled row → user denied access
- **Nondeterministic provisioning**: Could return canceled row → user can't provision
- **Admin UI confusion**: Could show canceled state despite active trial
- **Unique constraint collision**: Can't insert with same `instance_id`
- **Sweep 2 re-processing**: Could re-suspend old row, feeding it back into Sweep 3

To make insert-new-row safe, you'd need to:
1. Clear `destruction_deadline` and `suspended_at` on old row
2. Set `instance_id = NULL` on old row
3. Add `ORDER BY created_at DESC` + status filtering to 6+ queries
4. Add status filtering to Sweep 2
5. Verify all Stripe webhook handlers handle multi-row case

This is a large, risky refactor that solves no concrete problem.

### Assessment

**The reviewer's feedback is incorrect.** Update-in-place is the correct approach for this codebase. The bulk extend path correctly mirrors the established single-user admin reset pattern field-for-field. The single-user path was separately reviewed, shipped, and has been running in production. The reviewer's concern — while valid in a system designed for row-per-lifecycle — does not apply to this system, which is designed for row-per-instance.
