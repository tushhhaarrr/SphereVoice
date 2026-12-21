# Property CRM Extraction Manifest

**Source:** `tushhhaarrr/SphereVoice`  
**Audit branch:** `property-crm-migration-audit`  
**Status:** Proposed extraction inventory; no application code copied yet.

## Extraction packages

### 1. `property_crm_common`

Candidate source:
- `backend/app/modules/integrations/phone_normalizer.py`

Target:
- `packages/property_crm_common/phone/`

Required changes:
- Replace permissive E.164 fallback with validation.
- Add explicit default country and country code handling.
- Preserve raw input alongside normalized value.
- Add tests for +91, 0-prefix, 10-digit Indian mobile, landline, international and invalid numbers.
- Use normalized E.164 as canonical key; do not use variants as canonical stored values.

### 2. `property_crm_communications`

Candidate source:
- `backend/app/modules/integrations/messaging/whatsapp_client.py`
- Selected HTTP/error handling patterns from `backend/app/modules/integrations/google/_http.py`

Target:
- `backend/app/modules/communications/providers/whatsapp/`

Required new components:
- Inbound webhook verification and event parser.
- Message/conversation persistence in Property CRM database.
- Idempotent webhook event store.
- Delivery/read/failed status updates.
- Media storage adapter.
- Template registry and service-window policy.
- Per-tenant WABA and phone-number configuration.
- Rate limiting, retries and dead-letter handling.

### 3. `property_crm_telephony`

Candidate source:
- Voice engine capability via service boundary, not copied ORM code.
- Call API schemas only as reference.
- Telemetry/summary concepts from call models.

Target:
- `packages/property_crm_telephony/` (contracts + provider adapters)

Required contract:
- `initiate_call(tenant_ref, agent_ref, lead_ref, to, from, context)`
- `get_call(call_ref)`
- `handle_provider_event(event)`
- `request_recording(call_ref)`
- `normalize_call_event(payload)`

Required events:
- `call.queued`
- `call.ringing`
- `call.answered`
- `call.completed`
- `call.failed`
- `call.transcript_ready`
- `call.summary_ready`

Security:
- Signed callbacks.
- Per-tenant provider configuration.
- Opaque lead references.
- Explicit consent/notice and recording policy.
- No provider secrets or recording URLs exposed to unauthorized users.

### 4. `property_crm_google`

Candidate source:
- `backend/app/modules/integrations/google/oauth.py`
- `backend/app/modules/integrations/google/calendar_client.py`
- `backend/app/modules/integrations/google/_http.py`

Target:
- `backend/app/modules/integrations/google_calendar/`

Required changes:
- OAuth state expiry and one-time use.
- PKCE where applicable.
- Strict redirect URI allowlist.
- Least-privilege scopes.
- Key rotation and tenant ownership checks.
- Shared HTTP client lifecycle management.
- Calendar event idempotency and sync cursor.

Google Ads lead ingestion is a separate adapter and must not reuse Calendar OAuth scopes.

### 5. `property_crm_campaigns`

Candidate source:
- `backend/app/modules/campaigns/rate_limiter.py`
- `backend/app/modules/dnc/service.py` and models/schemas

Target:
- `backend/app/modules/outreach/controls/`

Required changes:
- Atomic Redis semaphore/lease with token ownership and TTL.
- Enforced business hours and jurisdiction-aware restrictions.
- Consent, opt-out and DNC checks before every attempt.
- Tenant-level and campaign-level spend/rate caps.
- Audit trail and suppression reason.
- No bulk calling enabled by default.

## Do not copy

- SphereVoice `VoiceEngine` and `SynchronisationTelemetry` ORM models: foreign keys point to SphereVoice processing-node and ingress-conduit tables.
- SphereVoice `ManifoldGovernor` orchestration internals: tightly coupled to its voice-engine runtime.
- Existing auth/tenant dependencies and RLS policies: re-design for Property CRM's organization membership and scoped roles.
- Existing `tenant_integrations` migrations as-is: table naming, policy behavior and tenant semantics need a clean target schema.
- Existing README bootstrap credentials or deployment configuration.

## Proposed package dependency direction

```text
property_crm_domain
   └── depends on communications contracts only

property_crm_communications
   ├── whatsapp adapter
   ├── telephony contracts/adapters
   └── webhook/event processing

property_crm_integrations
   └── google calendar / portal / meta adapters

property_crm_common
   └── validated phone, IDs, time, errors

SphereVoice remains separately deployable and implements telephony provider contract.
```

## Completion definition

Extraction is complete only when the destination repository has:
- The selected code copied/refactored into the target paths.
- Dependencies and licences reviewed.
- Tests migrated and passing.
- Tenant isolation and secrets handling verified.
- A working integration test against mocked providers.
- A documented migration path and rollback.
- No direct coupling to SphereVoice internal table names or tenant policies.
