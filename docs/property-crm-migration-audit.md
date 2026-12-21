# Property CRM Migration Audit — SphereVoice

**Source repository:** `tushhhaarrr/SphereVoice`  
**Audited ref:** `main`  
**Audited commit:** `2a04142b69e22187f8f1461bc6b1983af87b2463`  
**Audit branch:** `property-crm-migration-audit`  
**Scope:** identify reusable components for a multi-tenant Property CRM SaaS; this is a static source review, not a runtime certification.

## Executive decision

Reuse SphereVoice as a **communications/AI subsystem**, not as the Property CRM's complete domain backend. Keep Property CRM's lead, property, project/unit, site-visit, deal, booking, rental and commission domains native to the new product. Integrate voice through a provider-neutral service boundary and copy/refactor only self-contained utilities and adapters.

No production data or existing source files were moved or modified by this audit. The branch contains audit artifacts only. Actual code extraction is gated on identifying the destination repository and passing the listed security/compatibility checks.

## Reusable asset inventory

| Source | Reuse decision | Target capability | Required work |
|---|---|---|---|
| `backend/app/modules/integrations/messaging/whatsapp_client.py` | Adapt | WhatsApp outbound transport | Update Graph API version/config, add typed errors, retry policy, status/webhook handling, media and template validation; remove environment fallback for tenant credentials |
| `backend/app/modules/calls/*` | Adapter only | Call lifecycle and call history | Do not copy ORM models directly; they depend on SphereVoice processing nodes/conduits and its voice orchestrator |
| `backend/app/modules/voice_engine/*` | Keep as separate service / integrate by API | AI voice session, STT/LLM/TTS pipeline | Audit provider licensing, session lifecycle, callback security, tenant context and deployment before exposing |
| `backend/app/modules/integrations/phone_normalizer.py` | Reuse after tests | Indian phone normalization | Add libphonenumber-based validation or strict country-aware rules; current fallback can produce a guessed E.164 number |
| `backend/app/modules/dnc/*` | Adapt | Tenant suppression / do-not-call | Normalize numbers before lookup, add consent/source evidence, expiry and audit; do not treat internal DNC as full TRAI compliance |
| `backend/app/modules/campaigns/rate_limiter.py` | Refactor | Campaign pacing | Current semaphore acquire/increment is not atomic; replace with Redis Lua or another atomic lease implementation and add safe release/expiry |
| `backend/app/modules/integrations/google/oauth.py` | Adapt | Google OAuth foundation | Re-check scopes, state expiry/one-time use, PKCE and token storage; separate Calendar and Ads permissions |
| `backend/app/modules/integrations/google/calendar_client.py` and `google/_http.py` | Reuse after hardening | Site visit/calendar sync | Add lifecycle close for module client, retry-after handling, cancellation tests and tenant-specific OAuth scopes |
| `backend/app/modules/integrations/crm/base_client.py`, `hubspot_client.py`, `salesforce_client.py` | Optional adapter package | Export/sync to external CRM | Not required for native CRM MVP; preserve provider mappings and verify API versions/permissions |
| `backend/app/core/encryption.py` | Reimplement or carefully extract | Encrypt provider credentials | Current key is global settings-based; use KMS/Key Vault envelope encryption, key IDs and rotation |
| `backend/app/core/metrics.py`, `telemetry.py`, `logging.py` | Selective reuse | Observability | Strip product-specific naming and ensure PII/phone/token redaction |
| `backend/app/modules/integrations/models.py` | Schema concept only | Tenant integration registry | Do not transplant table names/foreign keys; build clean Property CRM schema and migrations |
| `backend/app/modules/analytics/*` | Selective patterns | Voice/campaign analytics | Keep property funnel and revenue analytics native to Property CRM |

## Critical blockers before any production migration

### P0 — security / tenant isolation

1. **RLS enforcement silently degrades.** In `backend/app/core/dependencies.py`, failure to execute `SET LOCAL ROLE` is caught and ignored. A production app must fail closed if the application role cannot be assumed.
2. **Role claim is trusted from JWT.** Tenant and role are read from token claims; the request dependency does not re-check current membership, active status, tenant suspension or permission grants against authoritative records. Add membership/session validation and short-lived access tokens.
3. **Global admin bypass is too broad.** Policies use `app.user_role = 'admin'` as an all-tenant bypass. Split platform support access from tenant-admin access; require explicit audited support impersonation with tenant scope and expiry.
4. **RLS policy coverage is uneven.** Several migrations create policies without `FORCE ROW LEVEL SECURITY`; some policies were later amended to add broad admin bypasses. Inventory every tenant-owned table, validate policies, grants, table ownership and connection role. Test both SELECT and INSERT/UPDATE/DELETE.
5. **Background sessions do not inherit request RLS context.** `CallBridgeOrchestrator._poll_call_terminal_state` creates a fresh session from `async_session_factory` and queries by call UUID without applying the request tenant context. Background jobs must set a validated tenant context and use a non-bypass application DB role.
6. **Call list relies on implicit RLS.** `calls/router.py` does not pass tenant_id to `VoiceEngineService.list_calls`; explicit tenant scoping should be added even when RLS is also enabled.
7. **Bootstrap credentials are documented in README.** Remove bootstrap credentials from docs/history where possible, rotate the credential and any exposed secrets, and provision one-time credentials through a secure flow. Never reuse the published bootstrap credential.

### P1 — reliability / integration

1. `.github/workflows/ci.yml` marks lint and test steps `continue-on-error: true`, so CI can report success despite failures.
2. The frontend CI invokes `pnpm run test`, while the inspected `frontend/package.json` does not define a `test` script.
3. Latest audited commit has no status checks returned by GitHub; that is not proof of a passing test suite.
4. `deploy-dev.yml` triggers on `dev`, while repository branch search returned only `main`. Its configured frontend API URL is localhost. Deployment path needs correction before being reused.
5. `CallBridgeOrchestrator` polls every two seconds for up to 420 seconds. Replace long-lived polling with provider callbacks/events and an idempotent event consumer.
6. `WhatsAppClient` is outbound send/template functionality; it is not a complete inbox. Inbound webhook verification, persistence, media, delivery/read statuses, dedupe and assignment are separate work.
7. `CampaignRateLimiter` reads and increments a Redis semaphore in separate operations; concurrent workers can exceed the configured maximum. Use an atomic Lua lease with expiry and owner token.
8. Phone normalization has a permissive fallback that prepends `+` to ambiguous digits. Validate country/number and store normalization confidence/errors; never silently guess for dialling.
9. Provider client code must be rechecked against current Meta/Google/telephony API versions and each provider's current approval requirements.

## Recommended target architecture

```text
Property CRM SaaS
  ├── Native Property CRM API (FastAPI)
  │    ├── tenants, memberships, RBAC, branches, teams
  │    ├── leads, assignment, pipeline, activities
  │    ├── properties, projects, units, owners
  │    ├── site visits, deals, bookings, commissions
  │    └── rental, partner portal, billing, analytics
  │
  ├── Communications boundary
  │    ├── WhatsApp adapter (Meta Cloud API)
  │    ├── Telephony adapter (SphereVoice / Exotel / other)
  │    ├── conversation + call timeline
  │    └── webhook inbox, outbox, idempotency
  │
  └── SphereVoice AI service (separate deployable)
       ├── voice agents and STT/LLM/TTS
       ├── call session orchestration
       ├── transcripts and summaries
       └── signed callbacks to Property CRM
```

Use one canonical tenant UUID mapping. Property CRM owns customer/lead records and access control. SphereVoice receives only the minimum call context required and returns normalized call events against an opaque CRM lead reference. Do not share SphereVoice's database tables with the Property CRM.

## Extraction order

1. Extract pure phone normalization with tests and country-aware validation.
2. Build a clean provider-neutral telephony interface; connect SphereVoice by signed API/webhook, not by importing its ORM.
3. Extract WhatsApp outbound client; add inbound webhook, inbox and delivery status components as new Property CRM modules.
4. Extract Google HTTP/OAuth/Calendar components after OAuth hardening.
5. Extract DNC suppression and campaign pacing only after compliance and atomic Redis lease changes.
6. Add CRM export connectors only if customers require HubSpot/Salesforce sync.

## Validation gates

- Run backend unit/integration suite against a disposable PostgreSQL database.
- Add cross-tenant tests for every extracted table, API and worker path.
- Run lint, mypy and frontend type-check as hard CI gates.
- Test duplicate/replayed webhooks and provider outage recovery.
- Verify phone normalization using Indian mobile, landline, international and malformed cases.
- Load-test campaign concurrency and webhook ingestion.
- Rotate keys and test encryption key rotation.
- Confirm no customer PII, phone numbers, transcripts or recordings leak into logs.

## Audit limitations

This audit inspected repository metadata, README, selected modules, migrations, tests and CI/deployment configuration on the audited ref. It did not clone or execute the repository, run pytest, run migrations, call live provider APIs, inspect production secrets, or certify legal compliance. Treat all reuse decisions as engineering recommendations pending those checks.
