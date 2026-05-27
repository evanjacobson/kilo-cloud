# KiloClaw Subscription Resurrection: Update-in-Place vs Insert-New-Row

> **Investigation date**: 2026-04-01
> **Question**: When a canceled subscription is reset to a trial, should the existing row be updated in place, or should a new row be inserted?
> **Trigger**: A code reviewer stated: "A cancelled subscription should not be overridden. A new trial subscription should be created."

---

## Part 1: The Two Existing Resurrection Paths

Both resurrection paths are shipped and running in production. Both use update-in-place.

### A. Single-User Admin Trial Reset

**Location**: `src/routers/admin-router.ts:562–696` (`admin.users.updateKiloClawTrialEndAt`)

**Status guard**: Only `trialing` or `canceled` subscriptions are eligible (line 585).

**Operation**: UPDATE in-place on the existing row (lines 599–617).

**WHERE clause**: `user_id = input.userId` (line 618).

**Transaction**: Yes — the update, email log clearing, and audit log insertion all run inside `db.transaction()` (line 596).

**Fields set when resetting a canceled subscription** (lines 601–616):

| Field | Value |
|-------|-------|
| `status` | `'trialing'` |
| `plan` | `'trial'` |
| `trial_started_at` | `new Date().toISOString()` |
| `trial_ends_at` | `input.trial_ends_at` (admin-chosen) |
| `stripe_subscription_id` | `null` |
| `stripe_schedule_id` | `null` |
| `scheduled_plan` | `null` |
| `scheduled_by` | `null` |
| `cancel_at_period_end` | `false` |
| `current_period_start` | `null` |
| `current_period_end` | `null` |
| `commit_ends_at` | `null` |
| `past_due_since` | `null` |
| `suspended_at` | `null` |
| `destruction_deadline` | `null` |

**Post-update actions** (inside the transaction):

1. **Email log clearing** (lines 623–639): Deletes 7 email types (`claw_trial_1d`, `claw_trial_5d`, `claw_suspended_trial`, `claw_suspended_subscription`, `claw_suspended_payment`, `claw_destruction_warning`, `claw_instance_destroyed`) so notifications can fire again for the new trial.
2. **Audit log** (lines 648–666): Creates a `kiloclaw.subscription.reset_trial` entry capturing `previousStatus`, `previousTrialEndsAt`, `isReset: true`, and `newTrialEndsAt`.

**Post-update actions** (outside the transaction, best-effort):

3. **Instance restart** (lines 669–692): Finds the user's active (non-destroyed) instance and calls `client.start()`. Failure is silently caught — the user can start from the dashboard.

### B. Bulk Extend Resurrection

**Location**: `src/routers/admin/extend-claw-trial-router.ts:169–265`

**Status guard**: `canceled` (line 169, checked in the matching phase earlier in the function).

**Operation**: UPDATE in-place (lines 182–212).

**WHERE clause**: `id = subscription.id AND status = 'canceled'` (lines 208–209). This is a stronger guard than Path A — it uses the row's primary key plus an optimistic lock on the status column. If the subscription status changed between match and extend (e.g., user reactivated concurrently), the update returns zero rows and the function reports a retryable error (lines 214–222).

**Transaction**: No. The update is a standalone statement. Email log clearing and audit log creation are wrapped in a best-effort try/catch (lines 228–256) — their failure does not undo the resurrection and must not produce a false failure that triggers a retry.

**Fields set** (lines 184–205):

Same core fields as Path A, with these differences:

| Field | Path A | Path B |
|-------|--------|--------|
| `trial_ends_at` | Admin-chosen date | Computed: `min(now + trialDays * 86400000, 1 year from now)` |
| `payment_source` | Not explicitly set (left as-is) | Not set (intentionally — see comment lines 195–198) |
| `pending_conversion` | Not explicitly set | Not set (intentionally) |

The comment on lines 195–198 explains: `stripe_subscription_id = null` is the real guard against stale Stripe webhook replays, and the billing implications of clearing `payment_source`/`pending_conversion` on a canceled row haven't been fully analyzed for every `payment_source` value.

**Post-update actions** (best-effort):

1. **Email log clearing** (lines 229–236): Same email types as Path A, using `EMAIL_TYPES_TO_CLEAR` constant.
2. **Audit log** (lines 238–253): Creates a `kiloclaw.subscription.bulk_trial_grant` entry with `source: 'bulk_extend'`, `previousStatus`, `newTrialEndsAt`, and `action: 'restarted'`.
3. **No instance restart** (unlike Path A).

### C. Field-by-Field Comparison

Both paths produce equivalent resulting row state for all core billing fields. The differences are:

| Aspect | Path A (single-user) | Path B (bulk) |
|--------|---------------------|---------------|
| WHERE clause | `user_id` only | `id + status` (optimistic lock) |
| Transaction | Yes (update + email clear + audit) | No (update alone; email/audit best-effort) |
| Trial end date | User-specified | Computed from `trialDays` parameter |
| Instance restart | Yes (best-effort) | No |
| `payment_source` | Not set (left as-is) | Not set (intentionally per comment) |
| `pending_conversion` | Not set (left as-is) | Not set (intentionally per comment) |
| Audit action | `kiloclaw.subscription.reset_trial` | `kiloclaw.subscription.bulk_trial_grant` |

---

## Part 2: What the Admin UI Says

**Location**: `src/app/admin/components/UserAdmin/UserAdminKiloClaw.tsx`

When a subscription has `status === 'canceled'`:

- **Button label**: `"Reset Trial"` (line 213)
- **Dialog title**: `"Reset KiloClaw Trial"` (line 300)
- **Dialog description**: `"Reset this canceled subscription to a new trial. This will restore access, clear suspension state, and attempt to restart the instance."` (lines 303–304)

The UI explicitly describes **resetting the existing subscription** — "Reset this canceled subscription." It does not say "create a new subscription" or "insert a new row." The language is entirely update-in-place.

---

## Part 3: Is Inserting a New Row Viable?

### D. Unique Constraints on `kiloclaw_subscriptions`

**Location**: `packages/db/src/schema.ts:3533–3589`

The table has these uniqueness constraints:

| Constraint | Column(s) | Condition | Effect |
|-----------|-----------|-----------|--------|
| Primary key | `id` (UUID) | Always | Each row has a unique ID |
| `stripe_subscription_id` unique | `stripe_subscription_id` | Always (but column is nullable) | One row per Stripe subscription |
| `UQ_kiloclaw_subscriptions_instance` | `instance_id` | `WHERE instance_id IS NOT NULL` | **One row per instance** |

**Notably absent**: There is no unique constraint on `user_id`. Migration `0061_aromatic_loa.sql` explicitly dropped the original `kiloclaw_subscriptions_user_id_unique` constraint and replaced it with the per-instance unique index.

**Impact on insert-new-row**: If you inserted a new trialing row with the **same `instance_id`** as the canceled row, `UQ_kiloclaw_subscriptions_instance` **would block the insert**. To insert a new row, you would need to either:

1. Set the canceled row's `instance_id` to `NULL` first, or
2. Create a brand-new instance (wasteful and confusing — the user's instance may still exist)

### E. Single-Row Queries That Assume One Row Per User

The codebase has at least 6 queries that fetch a single `kiloclaw_subscriptions` row by `user_id` using `.limit(1)` or `findFirst` **without an ORDER BY clause and without filtering by status**. If two rows existed (one canceled, one trialing), Postgres would return one nondeterministically. Each is analyzed below.

#### E1. `requireKiloClawAccess` — Access Gate

**Location**: `src/lib/kiloclaw/access-gate.ts:20–28`

```typescript
const [sub] = await db
  .select({ status, trial_ends_at, suspended_at })
  .from(kiloclaw_subscriptions)
  .where(eq(kiloclaw_subscriptions.user_id, userId))
  .limit(1);
```

- **No ORDER BY**
- **No status filter**
- **Consequence**: If Postgres returns the canceled row, the user is **denied access** despite having a valid trialing row. This gates all KiloClaw operations via `clawAccessProcedure`.
- **Severity**: **Critical** — intermittent access denial for end users.

#### E2. `ensureProvisionAccess` — Instance Provisioning Gate

**Location**: `src/routers/kiloclaw-router.ts:477–486`

```typescript
const [existing] = await db
  .select({ status, trial_ends_at, suspended_at, instance_id })
  .from(kiloclaw_subscriptions)
  .where(eq(kiloclaw_subscriptions.user_id, userId))
  .limit(1);
```

- **No ORDER BY**
- **No status filter**
- **Consequence**: If Postgres returns the canceled row → `hasAccess` evaluates to false → `ensureProvisionAccess` throws FORBIDDEN. Also, if `existing` is the canceled row and the function falls through to the "no subscription" branch, it could attempt to insert a **third** row (which would also fail on the instance unique constraint if the instance already has a row).
- **Severity**: **Critical** — user cannot provision or access their instance.

#### E3. `getKiloClawState` — Admin UI Data

**Location**: `src/routers/admin-router.ts:502–504`

```typescript
db.query.kiloclaw_subscriptions.findFirst({
  where: eq(kiloclaw_subscriptions.user_id, input.userId),
})
```

- **No ORDER BY** (Drizzle `findFirst` without `orderBy` returns an arbitrary row)
- **No status filter**
- **Consequence**: Admin UI could show the canceled subscription instead of the active trial. The "Reset Trial" button would appear even though the user already has a trial. Clicking it would attempt to reset the already-canceled row (which is now a no-op or creates confusion).
- **Severity**: **Medium** — admin confusion, potential double-reset.

#### E4. `updateKiloClawTrialEndAt` — The Reset Procedure Itself

**Location**: `src/routers/admin-router.ts:574–575`

```typescript
const subscription = await db.query.kiloclaw_subscriptions.findFirst({
  where: eq(kiloclaw_subscriptions.user_id, input.userId),
});
```

- **No ORDER BY**
- **No status filter**
- **Consequence**: Future reset or trial-end-date-edit operations might pick the wrong row.
- **Severity**: **Medium** — admin operations on wrong row.

#### E5. `ensureAutoIntroSchedule` Check

**Location**: `src/lib/kiloclaw/stripe-handlers.ts:161–165`

```typescript
const [dbRow] = await db
  .select({ scheduled_by: kiloclaw_subscriptions.scheduled_by })
  .from(kiloclaw_subscriptions)
  .where(eq(kiloclaw_subscriptions.user_id, userId))
  .limit(1);
```

- **No ORDER BY**
- **Consequence**: Could read `scheduled_by` from the canceled row (which has `scheduled_by: null` after reset), when it should be reading from a different row. Could lead to incorrect auto-intro schedule decisions.
- **Severity**: **Low** — the canceled row's `scheduled_by` is null, which is the "safe" default.

#### E6. Stale Schedule Pointer Cleanup

**Location**: `src/lib/kiloclaw/stripe-handlers.ts:251–255`

```typescript
const [existingRow] = await db
  .select({ stripe_schedule_id: kiloclaw_subscriptions.stripe_schedule_id })
  .from(kiloclaw_subscriptions)
  .where(eq(kiloclaw_subscriptions.user_id, userId))
  .limit(1);
```

- **No ORDER BY**
- **Consequence**: Could read `stripe_schedule_id` from the wrong row, either missing a stale pointer that needs cleanup or cleaning up a valid one.
- **Severity**: **Low** — the canceled row's `stripe_schedule_id` is null after reset.

### F. Multi-Row Queries — Would They Malfunction?

The billing lifecycle cron and Stripe webhook handlers use queries that return **all matching rows** (no LIMIT). They filter by status and other conditions. Analysis of each:

| Sweep/Query | Filter | Would it pick up the leftover canceled row? | Impact |
|-------------|--------|---------------------------------------------|--------|
| **Credit Renewal** (line 463–494) | `payment_source = 'credits' AND stripe_subscription_id IS NULL AND status IN ('active', 'past_due')` | No — canceled ≠ active/past_due | None |
| **Interrupted Auto-Resume** (line 513–525) | `payment_source = 'credits' AND status = 'active' AND suspended_at IS NOT NULL` | No — canceled ≠ active | None |
| **Sweep 0a: Trial Warning** (line 544–559) | `status = 'trialing' AND trial_ends_at between now and cutoff AND suspended_at IS NULL` | No — canceled ≠ trialing | None |
| **Sweep 1: Trial Expiry** (line 674–691) | `status = 'trialing' AND trial_ends_at < now AND suspended_at IS NULL` | No — canceled ≠ trialing | None |
| **Sweep 2: Subscription Expiry** (line 760–775) | `status = 'canceled' AND current_period_end < now AND suspended_at IS NULL` | **YES** — if the old row has `current_period_end` in the past and `suspended_at` is null | **Sets `suspended_at` and `destruction_deadline` on the old row → feeds it into Sweep 3** |
| **Sweep 2.5: Destruction Warning** (line 837–851) | `destruction_deadline between now and 2 days AND suspended_at IS NOT NULL` | **YES** — if Sweep 2 already set these | Sends destruction warning email |
| **Sweep 3: Instance Destruction** (line 880–896) | `destruction_deadline < now AND suspended_at IS NOT NULL` | **YES** — after Sweep 2 sets the deadline | **DESTROYS THE INSTANCE via the old row's `instance_id`** |
| **Sweep 4: Past Due Cleanup** (line 973+) | `status = 'past_due' AND past_due_since < threshold` | No — canceled ≠ past_due | None |

**Sweep 0b (Earlybird Warning)** at line 618–626 uses a LEFT JOIN and raw SQL condition: `kiloclaw_subscriptions.status IS NULL OR status NOT IN ('active', 'trialing')`. With a canceled row + trialing row, the LEFT JOIN would produce two joined rows for the user. The `NOT IN ('active', 'trialing')` filter would match the canceled row but not the trialing row. This could result in a spurious earlybird warning for a user who has an active trial. **Severity: Low** — cosmetic email annoyance.

---

## Part 4: Would Canceled Rows Cause Harm If Left Behind?

### G. Sweep 3 — Instance Destruction Risk

**Location**: `src/lib/kiloclaw/billing-lifecycle-cron.ts:879–896`

Sweep 3 selects destruction candidates with:

```typescript
where(
  and(
    lt(kiloclaw_subscriptions.destruction_deadline, now),
    isNotNull(kiloclaw_subscriptions.suspended_at)
  )
)
```

**It does not filter by status.** It matches any row with a past `destruction_deadline` and non-null `suspended_at`.

**The critical scenario**:

1. User's subscription is canceled. The billing cron sets `suspended_at` and `destruction_deadline` (via Sweep 1 or Sweep 2).
2. Admin resets the subscription by **inserting a new trialing row** (hypothetical).
3. The old canceled row still has `suspended_at` and `destruction_deadline` set.
4. Sweep 3 picks up the old canceled row → calls `client.destroy()` on the instance via the old row's `instance_id` → **destroys the user's instance**.
5. The new trialing row still points to the same instance (or the old row holds the `instance_id` and the new row has a different/null `instance_id`). Either way, the user's instance is destroyed while they believe they have an active trial.

**The update-in-place approach avoids this entirely** by setting `destruction_deadline: null` and `suspended_at: null` on the same row, removing it from Sweep 3's scope.

For insert-new-row to be safe, you would need to update the old canceled row to clear `destruction_deadline` and `suspended_at` — which means you're modifying the old row anyway.

**Even Sweep 2 is dangerous**: If the admin resets before Sweep 2 runs (i.e., the canceled row has `suspended_at = NULL` and `current_period_end` in the past), Sweep 2 would later pick up the old canceled row, set `suspended_at` and `destruction_deadline`, and feed it into Sweep 3's pipeline. The old row's `instance_id` would cause instance destruction.

### H. Reporting, Analytics, and Stripe Reconciliation

**Queries examined**:

- `src/app/admin/api/kiloclaw-analytics/hooks.ts`: Queries by `sandboxId` (instance events from ClickHouse/analytics), not subscription status counts. **No impact from dual rows.**
- `src/lib/user.ts:622` (`softDeleteUser`): Deletes ALL `kiloclaw_subscriptions` rows for a user (`DELETE WHERE user_id = ?`). **No impact — handles multiple rows correctly.**
- `src/routers/user-router.ts:193–204`: Resolves Stripe subscription IDs to instance names for billing display. Queries by `stripe_subscription_id` (not by status). The canceled row's `stripe_subscription_id` is null after resurrection. **No impact.**
- `src/lib/user.ts:511–519` (`softDeleteUser` precondition): Checks for live subscriptions using `status IN ('active', 'past_due', 'unpaid', 'trialing')`. With dual rows, this would find the trialing row and block deletion. **Correct behavior — no impact.**

**No status-counting or aggregation queries were found** that would produce incorrect counts from a flipped status or dual rows.

### I. Forensic/Historical Value of the Canceled Row

The `createKiloClawAdminAuditLog` call in both resurrection paths captures:

| Audit field | Value |
|-------------|-------|
| `action` | `'kiloclaw.subscription.reset_trial'` or `'kiloclaw.subscription.bulk_trial_grant'` |
| `metadata.previousStatus` | `subscription.status` (i.e., `'canceled'`) |
| `metadata.previousTrialEndsAt` | The old `trial_ends_at` value |
| `metadata.isReset` | `true` |
| `metadata.newTrialEndsAt` | The new trial end date |
| `message` | Human-readable description of the action |

The audit log preserves the pre-resurrection state. The canceled row itself does not contain information beyond what the audit log captures — the `created_at`, `updated_at`, and status transitions are all derivable from the audit log history.

Additionally, the canceled row's most interesting fields (`stripe_subscription_id`, `stripe_schedule_id`, `scheduled_plan`, `current_period_start`, `current_period_end`, `commit_ends_at`) are all set to null by the resurrection. The row would be a skeleton even if preserved via insert-new-row — it wouldn't contain the original billing details.

---

## Part 5: Summary of Findings

### Evidence FOR Update-in-Place

| # | Evidence | Location |
|---|----------|----------|
| 1 | Both existing production resurrection paths use update-in-place | `admin-router.ts:599–618`, `extend-claw-trial-router.ts:182–212` |
| 2 | The admin UI explicitly says "Reset this canceled subscription" | `UserAdminKiloClaw.tsx:303–304` |
| 3 | 6+ queries use `.limit(1)`/`findFirst` by `user_id` without ORDER BY or status filter — they assume one row per user | `access-gate.ts:20–28`, `kiloclaw-router.ts:477–486`, `admin-router.ts:503–504`, `admin-router.ts:574–575`, `stripe-handlers.ts:161–165`, `stripe-handlers.ts:251–255` |
| 4 | The unique constraint `UQ_kiloclaw_subscriptions_instance` blocks inserting a new row with the same `instance_id` | `schema.ts:3580–3582` |
| 5 | Clearing `destruction_deadline` and `suspended_at` removes the row from the Sweep 3 destruction pipeline | `admin-router.ts:615–616` |
| 6 | The Stripe webhook handler uses `instance_id` as the conflict target for upserts — the data model is instance-scoped | `stripe-handlers.ts:496–535` |
| 7 | The audit log captures the full pre-resurrection state, preserving forensic history | `admin-router.ts:648–666`, `extend-claw-trial-router.ts:238–253` |
| 8 | Zero code paths in the entire codebase insert a new row for resurrection | (exhaustive search) |

### Evidence FOR Insert-New-Row

| # | Evidence | Location |
|---|----------|----------|
| 1 | Conceptual purity: a canceled subscription and a new trial are semantically different lifecycle events | (design argument, no code evidence) |
| 2 | The `user_id` unique constraint was dropped in migration 0061, so the schema technically allows multiple rows per user | `migrations/0061_aromatic_loa.sql` |

No code, comment, spec, or test in the codebase supports insert-new-row for resurrection.

### Risks of Update-in-Place

| Risk | Severity | Mitigation |
|------|----------|------------|
| Loss of canceled row data (original trial dates, cancellation timestamps) | Low | Audit log captures pre-resurrection state; the canceled row's billing fields are nullified by resurrection anyway |
| Overwriting `payment_source` and `pending_conversion` | Low | Both paths intentionally leave these as-is (Path B has an explicit comment explaining why) |

### Risks of Insert-New-Row

| Risk | Severity | Mitigation Required |
|------|----------|-------------------|
| **Sweep 3 destroys the instance** via the old canceled row's `destruction_deadline`/`suspended_at` | **Critical** | Must clear `destruction_deadline` and `suspended_at` on the old row |
| **Sweep 2 re-processes the old canceled row**, setting `suspended_at` and `destruction_deadline`, feeding it back into Sweep 3 | **Critical** | Must also clear `current_period_end` or change Sweep 2's query |
| **`requireKiloClawAccess` returns the canceled row** → user denied access | **Critical** | Must add ORDER BY or status filter to query |
| **`ensureProvisionAccess` returns the canceled row** → user can't provision | **Critical** | Must add ORDER BY or status filter to query |
| **`UQ_kiloclaw_subscriptions_instance` blocks the insert** | **Blocking** | Must set old row's `instance_id` to NULL first |
| **`getKiloClawState` shows the canceled row** in admin UI | **Medium** | Must add ORDER BY or status filter to query |
| **`updateKiloClawTrialEndAt` picks the wrong row** for future edits | **Medium** | Must add ORDER BY or status filter to query |
| **`ensureAutoIntroSchedule` reads from wrong row** | **Low** | Must add ORDER BY or status filter to query |
| **Stale schedule cleanup reads from wrong row** | **Low** | Must add ORDER BY or status filter to query |
| **Earlybird warning LEFT JOIN produces spurious emails** | **Low** | Must adjust join/filter logic |

### Assessment

**The reviewer's feedback is incorrect.** Update-in-place is the correct approach for this codebase.

The entire data model is built around one subscription row per instance (`UQ_kiloclaw_subscriptions_instance`) and, in practice, one row per user (6+ queries rely on this assumption). Both existing resurrection paths — shipped and in production — use update-in-place. The admin UI describes the operation as "Reset this canceled subscription." The audit log preserves the pre-resurrection history.

Inserting a new row without simultaneously fixing at least 6 query sites, the Sweep 2/3 destruction pipeline, and the instance unique constraint would introduce:

- Nondeterministic access denial for end users
- Potential instance destruction via the old row
- Admin UI confusion
- Database constraint violations

To make insert-new-row safe, you would need to:

1. Clear `destruction_deadline` and `suspended_at` on the old row (to prevent Sweep 3 destruction)
2. Clear or filter `current_period_end` on the old row (to prevent Sweep 2 re-processing)
3. Set `instance_id = NULL` on the old row (to avoid unique constraint violation)
4. Add `ORDER BY` + status-preference logic to all 6+ single-row queries across `access-gate.ts`, `kiloclaw-router.ts`, `admin-router.ts`, and `stripe-handlers.ts`
5. Adjust the earlybird warning LEFT JOIN logic
6. Verify all Stripe webhook handlers handle the multi-row case correctly
7. Update the admin UI language

This would be a large, cross-cutting refactor that solves no concrete problem the update-in-place approach doesn't already handle safely. The "conceptual purity" argument does not outweigh the engineering reality.
