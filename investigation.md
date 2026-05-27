# Support Bot Account Context API Investigation

## Bottom Line

It is technically feasible for an external support bot to fetch a large amount of account context using existing endpoints, provided it can authenticate as a valid Kilo user and, for cross-user support access, that user is an admin.

However, the current API surface was built for web/frontend and admin UI use, not a support-bot service account. The existing path is workable for an internal prototype, but it is not an ideal long-term contract because authorization is user-JWT based, broad admin access is all-or-nothing, read-only vs mutating procedures are mixed in the same routers, and there is no dedicated support-bot audit/scoping layer.

Recommended placement: keep the bot application external, but add a small support-read API/adapter in this repository if the bot becomes production-critical. That adapter can reuse the same internal helpers and DB queries while providing scoped service auth, audit logging, and stable response shapes.

## Minimal No-Overhaul Path

Yes: this can be done without a major structural overhaul for an internal/prototype support bot.

The pragmatic path is:

1. Create a dedicated admin bot user in the existing app.
2. Generate/store a normal Kilo API JWT for that admin bot user.
3. In the external bot, call existing `/api/trpc/*` procedures with `Authorization: Bearer <admin-bot-token>`.
4. Put a strict allowlist in the external bot for read-only procedure paths and reject everything else before the LLM can request it.
5. For gaps, add only small read-only admin procedures, not a new subsystem. The main likely gap is `admin.sessionTraces.listByUser({ userId, ... })` for target-user session history.

This avoids changing core auth, routers, DB schema, or KiloClaw services. The tradeoff is operational rather than structural: the bot relies on internal tRPC contracts and a broad admin identity, so it should be treated as a trusted internal tool.

A major support-specific adapter is only needed if this becomes a durable production integration with customer-visible guarantees, fine-grained scopes, formal audit requirements, or third-party/operator access.

## Authentication Model Found

### Web app tRPC/REST

- Entry point: `apps/web/src/app/api/trpc/[trpc]/route.ts`
- Router root: `apps/web/src/routers/root-router.ts`
- Auth context: `apps/web/src/lib/trpc/init.ts`
- Bearer/session auth: `apps/web/src/lib/user.server.ts`
- JWT generation/validation: `apps/web/src/lib/tokens.ts`

Existing web API auth accepts either:

1. Browser NextAuth session cookies.
2. `Authorization: Bearer <jwt>` where the JWT is signed with `NEXTAUTH_SECRET` and has `version = 3`, `kiloUserId`, and usually `apiTokenPepper` matching the user row.

Admin-only procedures use `adminProcedure`, which only checks `ctx.user.is_admin`.

Implications for the support bot:

- A pre-generated admin API token should work against `/api/trpc/*` and REST routes that use `getUserFromAuth`.
- If the bot mints tokens itself, it needs `NEXTAUTH_SECRET` and either the target/admin user's current `api_token_pepper` or a user where the pepper check is not applicable.
- `generateInternalServiceToken(userId)` does not include `apiTokenPepper`; it is appropriate for worker services like session-ingest, but will fail web auth for users with an API token pepper.
- There is no current service-to-service support token that says “support bot acting on behalf of admin X for user Y”.

### tRPC External Calling

Use `/api/trpc/<procedure.path>` with an `Authorization` header. The easiest client-side route is `@trpc/client` against the exported router type, but raw HTTP is also possible using tRPC’s standard JSON protocol.

Examples of procedure paths:

- `admin.users.getKiloClawState`
- `admin.sessionTraces.getMessages`
- `kiloclaw.getBillingStatus`
- `unifiedSessions.list`
- `organizations.subscription.getBillingHistory`

## What Can Be Fetched Today

### Basic User/Profile Context

REST routes:

- `GET /api/user` in `apps/web/src/app/api/user/route.ts`
  - Returns the full authenticated user DB row.
  - User-scoped only; with an admin token this returns the admin user, not an arbitrary target.
- `GET /api/profile` in `apps/web/src/app/api/profile/route.ts`
  - Returns authenticated user id/email/name/image and organizations.
- `GET /api/profile/balance` in `apps/web/src/app/api/profile/balance/route.ts`
  - Returns current balance for personal/org context.
- `GET /api/profile/usage` in `apps/web/src/app/api/profile/usage/route.ts`
  - Query params: `period=week|month|year|all`, `groupByModel=true`, `viewType=personal|all|<orgId>`.
  - Returns dated usage aggregates for authenticated user.

User tRPC:

- `user.getAuthProviders`
- `user.getBalance`
- `user.getContextBalance`
- `user.getCreditBlocks`
- `user.getAutocompleteMetrics`
- `user.getAutoTopUpPaymentMethod`

Caveat: these are scoped to `ctx.user`, so an external support bot would need to authenticate as the target user or use admin routes / new support routes for arbitrary-user reads.

### Session History And Session Details

User-scoped session listing:

- Router: `apps/web/src/routers/unified-sessions-router.ts`
- Procedures:
  - `unifiedSessions.list`
    - Lists v1 and v2 CLI sessions for `ctx.user.id`.
    - Filters: cursor, limit, platform, organizationId, includeSubSessions, gitUrl, updatedSince, orderBy.
  - `unifiedSessions.search`
    - Searches title/session id for `ctx.user.id`.
  - `unifiedSessions.recentRepositories`
    - Recent git URLs from sessions for `ctx.user.id`.

Admin session detail tools:

- Router section: `admin.sessionTraces` in `apps/web/src/routers/admin-router.ts`
- Procedures:
  - `admin.sessionTraces.resolveCloudAgentSession`
    - Input: `{ cloud_agent_session_id }`
    - Returns matching CLI session id from v1/v2 session tables.
  - `admin.sessionTraces.get`
    - Input: `{ session_id }`
    - Returns v1/v2 session row plus owning user summary.
  - `admin.sessionTraces.getMessages`
    - Input: `{ session_id }`
    - V2: fetches snapshot from session-ingest worker.
    - V1: fetches UI messages from R2 blob URL.
  - `admin.sessionTraces.getApiConversationHistory`
    - Input: `{ session_id }`
    - V1 only; returns API conversation history from R2 blob URL.

Session-ingest worker direct API:

- Worker app: `services/session-ingest/src/app.ts`
- Auth middleware: `services/session-ingest/src/middleware/kilo-jwt-auth.ts`
- Routes: `services/session-ingest/src/routes/api.ts`
- Existing routes:
  - `GET /api/session/:sessionId/export`
    - Bearer Kilo JWT for the owning user.
    - Returns full session snapshot stream.
  - `GET /api/sessions/active`
    - Bearer Kilo JWT for user.
    - Returns active live sessions from `UserConnectionDO`.
  - `POST /api/session/:sessionId/share`
  - `POST /api/session/:sessionId/unshare`
  - `DELETE /api/session/:sessionId`
  - `POST /api/session/:sessionId/ingest`
  - `GET /session/:publicId`
    - Public shared-session endpoint, no auth.
  - `GET /internal/session/:sessionId/export`
    - `X-Internal-Secret` plus `X-Kilo-User-Id`.

Feasibility notes:

- Full session history for an arbitrary target user is not exposed as an admin read endpoint. It is available if the bot can authenticate as that target user and call `unifiedSessions.list`.
- Admin can fetch details/messages once it knows a session id or cloud agent session id.
- A support-focused read API should add an admin/service endpoint like `support.sessions.listByUser(userId, filters)` if support needs history without target-user impersonation.

### Personal Billing, Credits, Usage, Kilo Pass

User-scoped:

- `user.getBalance`
- `user.getContextBalance`
- `user.getCreditBlocks`
- `user.getAutocompleteMetrics`
- `kiloPass.getState`
- `kiloPass.getAverageMonthlyUsageLast3Months`
- `kiloPass.getBillingHistory`
- `kiloPass.getCreditHistory`
- `kiloclaw.getBillingStatus`
- `kiloclaw.getActivePersonalBillingStatus`
- `kiloclaw.getPersonalBillingSummary`
- `kiloclaw.listPersonalSubscriptions`
- `kiloclaw.getSubscriptionDetail`
- `kiloclaw.getBillingHistory`

Admin arbitrary-user reads:

- Router: `admin.users` in `apps/web/src/routers/admin-router.ts`
- Procedures:
  - `admin.users.getKiloPassState`
    - Input: `{ userId }`
    - Returns subscription state, issuance rows, current-period usage, thresholds, acquired/used microdollars.
  - `admin.users.getKiloClawState`
    - Input: `{ userId }`
    - Returns effective subscription, all KiloClaw subscriptions with instance context, earlybird state, active instance id, access reason, support-review flags.
  - `admin.users.getKiloClawSubscriptionChangeLogs`
    - Input: `{ userId, subscriptionId, limit }`
    - Returns subscription audit/change log entries.
  - `admin.users.getInvoices`
    - Input: `{ stripe_customer_id }`
    - Returns Stripe invoices for the given customer id.

Important caveat: `admin.users` also includes mutating operations such as reset API key, sign out browser sessions, update block status, reset login providers, recompute balances, cancel/refund Kilo Pass, etc. A bot integration should allowlist read-only procedure names rather than exposing the whole admin router.

### Organization Billing, Seats, Usage

Main router: `apps/web/src/routers/organizations/organization-router.ts`

Access helpers: `apps/web/src/routers/organizations/utils.ts`

- Admin users bypass org membership in `ensureOrganizationAccess`, effectively becoming owner for reads guarded by organization member/billing procedures.

Organization context endpoints:

- `organizations.list`
  - Authenticated user’s organizations.
- `organizations.withMembers`
  - Organization record and members.
- `organizations.usageStats`
  - 30-day aggregate cost/request/token stats.
- `organizations.creditTransactions`
  - Organization credit transactions.
- `organizations.getCreditBlocks`
  - Organization credit block ledger view.
- `organizations.seats`
  - Used and total seats.
- `organizations.seatPurchases`
  - Admin-only; returns seat purchase records.
- `organizations.invoices`
  - Billing-role required; admin bypasses. Returns Stripe invoices for the organization customer.

Organization subscription router: `apps/web/src/routers/organizations/organization-subscription-router.ts`

Read procedures:

- `organizations.subscription.get`
  - Input: `{ organizationId }`
  - Returns latest Stripe subscription, seats used, total seats, paid seat item id.
- `organizations.subscription.getResubscribeDefaults`
  - Input: `{ organizationId }`
  - Returns default seat count and billing cycle.
- `organizations.subscription.getByStripeSessionId`
  - Checks paid status for a checkout session.
- `organizations.subscription.getBillingHistory`
  - Input: `{ organizationId, cursor? }`
  - Returns Stripe invoice billing history for latest seat subscription.

Organization usage details router: `apps/web/src/routers/organizations/organization-usage-details-router.ts`

- `organizations.usageDetails.getTimeSeries`
  - Input includes organizationId, startDate, endDate.
  - Returns hourly/daily usage aggregates by user/model/provider/project.
- `organizations.usageDetails.get`
  - Period/user/model grouped daily usage details.
- `organizations.usageDetails.getAutocomplete`
  - Aggregate autocomplete usage.

### KiloClaw Instance Details

User-facing KiloClaw router: `apps/web/src/routers/kiloclaw-router.ts`

Read-oriented procedures include:

- `kiloclaw.getChangelog`
- `kiloclaw.serviceDegraded`
- `kiloclaw.latestVersion`
- `kiloclaw.listAllInstances`
  - Active personal + org instances for current user, plus live worker status.
- `kiloclaw.getStatus`
  - Active personal instance status, worker URL, instance id when available, inbound email state.
- `kiloclaw.getDiskUsage`
- `kiloclaw.getActiveInstanceId`
- `kiloclaw.getStreamChatCredentials`
- `kiloclaw.getConfig`
- `kiloclaw.getChannelCatalog`
- `kiloclaw.getSecretCatalog`
- `kiloclaw.getBillingStatus`
- `kiloclaw.getPersonalBillingSummary`
- `kiloclaw.listPersonalSubscriptions`
- `kiloclaw.getSubscriptionDetail`
- `kiloclaw.getBillingHistory`

Admin KiloClaw instance router: `apps/web/src/routers/admin-kiloclaw-instances-router.ts`

Read-oriented procedures include:

- `admin.kiloclawInstances.get`
  - Input: `{ id }`
  - DB instance fields, owner email, subscription status, pin, inbound email address, live worker debug status.
- `admin.kiloclawInstances.list`
  - Pagination/search/status/image filters; returns instance summaries.
- `admin.kiloclawInstances.stats`
  - Aggregate KiloClaw instance counts/time series.
- `admin.kiloclawInstances.registryEntries`
  - Worker registry entries by user/org.
- `admin.kiloclawInstances.volumeSnapshots`
  - Volume snapshots for a user/instance.
- `admin.kiloclawInstances.controllerVersion`
  - Controller/openclaw/gateway version/state.
- `admin.kiloclawInstances.gatewayStatus`
  - Gateway process status.
- `admin.kiloclawInstances.listKiloCliRuns`
  - CLI runs for a user/instance.
- `admin.kiloclawInstances.listAllCliRuns`
  - Global CLI run listing with filters.
- `admin.kiloclawInstances.getCliRunOutput`
  - Output for a stored CLI run.
- `admin.kiloclawInstances.fileTree`
  - Reads file tree from instance.
- `admin.kiloclawInstances.readFile`
  - Reads arbitrary file content from instance path accepted by the worker.
- `admin.kiloclawInstances.adminAuditLogs`
  - KiloClaw admin audit logs.
- `admin.kiloclawInstances.candidateVolumes`
  - Candidate volumes for recovery.

High-risk note: this router also contains many mutating operations: gateway start/stop/restart, runDoctor, start/cancel CLI run, restore/write files, machine start/stop/restart, destroy/reassociate/resize/restore, early access changes, etc. It should not be wholesale exposed to an autonomous bot without a strict read-only allowlist.

Other KiloClaw admin routers:

- `admin.kiloclawVersions` in `apps/web/src/routers/admin-kiloclaw-versions-router.ts`
  - Read: `listVersions`, `listPins`, `getUserPin`, plus mutating pin/status operations.
- `admin.kiloclawProviders` in `apps/web/src/routers/admin-kiloclaw-providers-router.ts`
  - Read: `getRollout`, plus mutating rollout update.
- `admin.kiloclawRegions` exists in the admin router; inspect before use if needed.

Controller endpoints from spec/code:

- Spec: `.specs/kiloclaw-controller.md`
- Controller routes are bearer-token/proxy-token protected except `/health` and `/_kilo/health`.
- Useful read endpoints: `/_kilo/health`, `/_kilo/version`, `/_kilo/gateway/status`, `/_kilo/config/read`, pairing state endpoints.
- The web admin KiloClaw router already proxies many of these through `KiloClawInternalClient`, so an external bot should prefer web admin tRPC unless it intentionally manages per-instance controller tokens.

### Support/Bot Request Records

Router: `apps/web/src/routers/admin-bot-requests-router.ts`

Admin read procedures:

- `admin.botRequests.weeklyActiveUsers`
- `admin.botRequests.newUsersPerDay`
- `admin.botRequests.dailyUsage`
- `admin.botRequests.list`
- `admin.botRequests.getById`

These are useful for support-bot analytics and prior bot request context.

### Gastown / Cloud-Agent Related Admin Reads

Router: `apps/web/src/routers/admin/gastown-router.ts`

Admin read procedures include:

- `admin.gastown.getUserTowns`
- `admin.gastown.getUserRigs`
- `admin.gastown.getTownHealth`
- `admin.gastown.getCloudflareLinks`
- `admin.gastown.listBeads`
- `admin.gastown.getBead`
- `admin.gastown.getBeadEvents`
- `admin.gastown.listAgents`
- `admin.gastown.getTownConfig`
- `admin.gastown.getConvoyStatus`

Several event-listing methods are currently placeholders returning `[]` until worker support exists.

## Current Customer JWT Options

There is no general public/admin endpoint that says “mint a JWT for arbitrary customer X” for support use.

What exists today:

- `generateApiToken(user, ...)` in `apps/web/src/lib/tokens.ts` can mint a valid customer JWT if server-side code already has the target `User` row and `NEXTAUTH_SECRET`.
- Multiple internal code paths already do this for the current user or known owner user, for example KiloClaw admin restart flows in `apps/web/src/routers/admin-kiloclaw-instances-router.ts`, Slack/Discord bot auth helpers, Kilo Chat token minting, and customer-info page helpers.
- `POST /api/kilo-chat/token` mints a short-lived token only for the authenticated current user.
- `POST /api/organizations/[id]/user-tokens` mints an org-scoped token only for the authenticated org member.
- `generateInternalServiceToken(userId)` can mint a token from just a user id, but it omits `apiTokenPepper`. It works for services like `session-ingest` that only verify signature/user existence, not for normal web app auth when the user has `api_token_pepper` set.
- Admin routes can reset a user's API key pepper (`admin.users.resetAPIKey`) but do not return a fresh customer JWT.

So the practical answer is:

- If the support bot runs outside this repo and only has an admin JWT, it cannot currently ask the app for an arbitrary customer's JWT.
- If the support bot also has direct DB access plus `NEXTAUTH_SECRET`, it could technically mint one by recreating `generateApiToken`, but that is effectively customer impersonation and is a sensitive pattern.
- The minimal safe repo change would be a tiny admin-only read/mint endpoint such as `admin.users.createShortLivedCustomerToken({ userId, reason })`, returning a 5-15 minute token with `tokenSource: 'support-bot'` / `internalApiUse: true` and audit logging. This is small, not a structural overhaul, but it should be treated as high-risk and carefully allowlisted.

Prefer adding targeted admin read endpoints over minting customer JWTs when possible. Customer JWT minting is useful as an escape hatch for user-scoped APIs, but it blurs auditability unless every mint is logged with target user, actor, reason/ticket, expiry, and token source.

## Major Gaps / Risks

1. No dedicated support service auth
   - Current model is “real user JWT” or browser session.
   - Admin support access is indistinguishable from the admin user directly calling the UI, unless the bot uses a dedicated admin bot user.

2. No read-only boundary
   - Read procedures and destructive/mutating procedures live side-by-side under `admin`, `kiloclaw`, and `organizations`.
   - A support bot should use an explicit allowlist and ideally only call `query` procedures.

3. Arbitrary target-user reads are inconsistent
   - Billing/KiloClaw have some admin target-user reads.
   - Session history listing is only user-scoped; admin can fetch details/messages once a session id is known.
   - Basic user profile route returns current authenticated user only.

4. Impersonating target users is technically possible but not ideal
   - It would make user-scoped endpoints work, but it bypasses normal support audit semantics.
   - It requires sensitive signing material and target pepper access.

5. API stability
   - tRPC procedures are internal app contracts and can change with frontend needs.
   - A support bot relying directly on broad app routers will be brittle.

6. Sensitive data exposure
   - Existing admin KiloClaw/session endpoints can expose full session messages, API histories, instance configs, file contents, emails, Stripe invoice data, and operational metadata.
   - Some endpoints may include PII or customer-sensitive code/secrets-adjacent data.

## Recommended Implementation Plan

### Phase 1: No-Code Prototype Using Existing APIs

- Create/use a dedicated admin bot user with `is_admin = true`.
- Generate/store an API JWT for that user using existing token semantics.
- In the external bot, build a small tRPC client for `/api/trpc` with `Authorization: Bearer <admin-token>`.
- Do not expose arbitrary procedure calls to the LLM. Create a hardcoded allowlist of read-only procedures.
- Start with these safe-ish admin reads:
  - `admin.users.getKiloPassState`
  - `admin.users.getKiloClawState`
  - `admin.users.getKiloClawSubscriptionChangeLogs`
  - `admin.kiloclawInstances.get`
  - `admin.kiloclawInstances.list`
  - `admin.kiloclawInstances.gatewayStatus`
  - `admin.kiloclawInstances.controllerVersion`
  - `admin.kiloclawInstances.listKiloCliRuns`
  - `admin.kiloclawInstances.getCliRunOutput`
  - `admin.sessionTraces.get`
  - `admin.sessionTraces.getMessages`
  - `admin.sessionTraces.getApiConversationHistory`
  - `organizations.subscription.get`
  - `organizations.subscription.getBillingHistory`
  - `organizations.usageDetails.get`
  - `organizations.usageDetails.getTimeSeries`
- Avoid initially:
  - KiloClaw file read APIs, config reads, secret/config endpoints, and all mutations.

### Phase 2: Add Missing Read Coverage

If support needs complete session history for a target user without impersonation, add one of:

- `admin.sessionTraces.listByUser({ userId, filters })`, or
- a new support-specific router such as `support.accountContext.getSessions({ userId, ... })`.

If support needs a consolidated account snapshot, add:

- `support.accountContext.get({ userId, include: [...] })`
  - Internally composes existing helpers for user, orgs, sessions, usage, Kilo Pass, KiloClaw, and billing.
  - Returns redacted/stable support-focused data.

### Phase 3: Productionize Auth And Audit

- Add a dedicated service auth mechanism rather than relying on an admin user JWT.
- Include bot identity, requested target user/org, reason/ticket id, and scopes.
- Audit every support context read, especially sessions, billing, KiloClaw files/config, and invoice data.
- Separate read-only support procedures from existing mutating admin procedures.
- Rate limit and log denials.

## Answer To “External Or In This Repo?”

Keep the conversational support bot external so it can evolve independently from the product monorepo. But keep the data-access adapter inside this repo once it moves past prototype, because this repo owns the auth model, DB schema, tRPC routers, KiloClaw specs, billing invariants, and privacy/GDPR responsibilities.

A good long-term split is:

- External bot service: conversation orchestration, tool selection, ticket system integration, LLM prompts.
- This repo: support-read API/router, service auth, audit logging, redaction, stable account-context DTOs.
