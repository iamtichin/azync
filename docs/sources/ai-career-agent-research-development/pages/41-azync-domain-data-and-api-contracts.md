**Logical contract specification DC v0.1 · Technology v0.13 · 29/11/2026.** Based on [36 Lean MVP Scope](36-azync-lean-mvp-scope-and-product-requirements.md), [37 Lean IA](37-azync-lean-ia-user-flows-and-screen-inventory.md), [09 System Architecture](09-system-architecture.md), [08 Technical Research](08-technical-research.md), [17 Design Handoff](17-azync-design-handoff-for-coding-agents.md). This is a design-level interface and data ownership specification. Proposed paths, field names, status/error codes and physical schemas below require review and implementation compatibility. No OpenAPI file, migrations or endpoints exist yet. No new feature scope.

**Consolidated document set:** [40 Consolidated Engineering Baseline](40-azync-consolidated-engineering-baseline.md) · [41 Domain Data and API Contracts](41-azync-domain-data-and-api-contracts.md) · [42 Master PoC and Acceptance Register](42-azync-master-poc-and-acceptance-register.md).

# 1. Domain ownership and logical entities

| Owner | Canonical logical records | Access/write rule |
|---|---|---|
| Identity/Consent | Account, Session, ConsentGrant, deletion request | Server-authenticated principal, grant version and scope; auth library owns its tables |
| Career | Profile, CareerGoal, Skill, Project, Experience, Education, Link, Evidence | One active goal; explicit user edits; no silent CV sync |
| Jobs | Job, SourceObservation, JobRevision, source provenance/status | Shared permitted facts; restricted writes via discovery; private user criteria excluded |
| Matching | MatchAnalysis, EvidenceReference, Gap | Account + job revision + profile evidence version; unknown separate; stale explicit |
| Agent | Conversation, Message, Task, Run, Schedule, Occurrence, ExecutionAttempt, ToolExecution, form/checkpoint | Durable lifecycle; only scoped server orchestration writes |
| Documents | CVDraft, CV, CVRevision, TemplateVersion, Kit, Artifact | Private ownership; explicit save, immutable snapshot candidate, shared CV slot quota |
| Tracker | SavedJob, ApplicationRecord, document references | Applied only explicit human confirmation; external date/docs unknown allowed |
| Notifications | Notification, DeviceRegistration, Delivery, Preference | Canonical in-app record, account-binding version; no private push content |
| Controls | Approval, UsageReservation, UsageEvent, IdempotencyRecord | Atomic reserve/reconcile, approved version, dedup; no telemetry sampling |
| Operations | AuditEvent, protected projections | Least privilege masked lookup, domain events not arbitrary writes |

Logical key rules: account-scoped private reads/writes including export and internal lookup; references validated against ownership, shared Job facts not private match analysis. Unique occurrence (account/schedule version/occurrence), unique logical domain effect (task/stage/idempotency key), one active discovery per account proposed, unique notification (account/source event/type), per-installation binding and per-delivery dedup. Capacity checked atomically at commit as well as before AI. Use PostgreSQL transactions; physical DDL/indices/RLS/AEAD fields TBD, controlled migrations; never alter auth/queue internals manually.

# 2. Proposed API surface

All routes below are illustrative v1 contracts, not final endpoint inventory. Auth/session resolved server-side; no trust in client accountId. Use cursor pagination for collections, stable IDs, explicit status and safe localized error mapping. Request validation precedes policy evaluation. Idempotency keys for expensive writes; key reused with different payload rejected. Never auto-retry uncertain mutations without reconcile. Version contracts separately.

| Group / flow | Proposed endpoints | Contract constraints |
|---|---|---|
| Identity LF-01/02/15 | Better Auth mounted routes; GET /me; PATCH /onboarding; POST /account/deletion-requests | Generic recovery responses, verified access, no guest/Google; deletion fence |
| Profile LF-03 | GET/PATCH /profile; CRUD /profile/skills, /projects, /experiences; PATCH /profile/goal | Explicit save, version conflicts, linked evidence validation |
| Jobs LF-04/05/17 | GET /jobs; GET /jobs/:id; POST /discovery/runs; conditional POST /jobs/url-import | DB feed only; external work accepted task; URL import only if approved |
| Matching LF-06 | GET /jobs/:id/match; POST /jobs/:id/match-refresh | Versioned private match; unknown/stale, no fake percentage |
| Agent LF-07/08/09 | GET/PATCH /agent/settings; PUT /agent/schedule; POST /agent/schedule/pause or resume; GET /agent/runs; GET /agent/runs/:id | Daily + Run Now, review scope/consent, no hidden changes |
| Chat LF-08/11 | GET/POST /conversations; GET /conversations/:id/messages; POST /conversations/:id/turns; DELETE /conversations/:id | Durable task/message references, bounded context, authorized transcript |
| Task/approval LF-09/11 | GET /tasks/:id; POST /tasks/:id/answers; POST /tasks/:id/approve; POST /tasks/:id/cancel | Form and payload versions; explicit authorization and idempotency |
| CV LF-10/11 | GET /cv/templates; GET /cvs; POST /cv/drafts; PATCH /cv/drafts/:id; POST /cv/drafts/:id/save; GET/DELETE /cvs/:id; POST /cv/revisions/:id/pdf; GET /artifacts/:id/content | Slot before generation, explicit overwrite, private immutable revision candidate; preview/export same snapshot |
| Kit LF-12 | GET /kits; POST /jobs/:id/kits; GET /kits/:id; PATCH /kits/:id | Approval before generation/save; 5 deliverables, no send/apply |
| Tracker LF-13 | GET /tracker; PUT/DELETE /saved-jobs/:jobId; POST /applications; GET/PATCH /applications/:id | Saved canonical; explicit actual applied date/documents; correction policy TBD |
| Notification LF-14 | GET /notifications; GET /notifications/unread-count; PATCH /notifications/:id/read; PUT /notifications/preferences; PUT/DELETE /devices/:installationId | Ownership/binding fence, idempotent read, no automatic writes on tap |
| Operations LF-16 | Protected internal CLI/query, no public admin API required | Masked diagnostics, role check and audit |

Response conventions candidate: synchronous CRUD returns authoritative resource/version; expensive action accepts durable task (HTTP 202 candidate with taskId/status), repeat returns existing logical result, GET task returns actual stage/outcome and safe error code. Distinguish empty collection, no matches, partial discovery, failed source and unavailable. Proposed error categories VALIDATION_FAILED, UNAUTHENTICATED, FORBIDDEN/NOT_FOUND, VERSION_CONFLICT, APPROVAL_REQUIRED, QUOTA_EXCEEDED, RATE_LIMITED, PROVIDER_UNAVAILABLE, TASK_TERMINAL, UNSUPPORTED_FORM. Map status/Retry-After safely; no raw exception, private IDs or cross-account existence disclosure. Exact HTTP semantics and schemas must be defined with OpenAPI/Zod and Dart contract tests.

# 3. Durable task lifecycle and concurrency

| State | Allowed next / meaning |
|---|---|
| queued | running; cancelled if authorized |
| running | waiting_input, waiting_approval, succeeded, partial, failed, cancelled; retry via fenced attempt/checkpoint |
| waiting_input | queued/resume after validated answer/version, cancelled |
| waiting_approval | queued/resume after valid action/payload-version approval, cancelled |
| succeeded/partial/failed/cancelled | Terminal; new explicit retry task if policy permits, never silently reopen |

Invariants: durable Task/Run/Attempt records outside model; waiting states release worker slot; idempotent domain effects; worker lease/version fence; reserve quota atomically; check ownership, grants, budget, approval before external call and commit. No DB transaction spans external request. Persist domain outcome and notification intent + pg-boss enqueue atomically via fromDrizzle if P04 passes; single outbox dispatcher fallback only. Queue envelope taskId/stage/attempt/version and safe correlation metadata, not PII. At-least-once execution, logical dedup, bounded jitter/retry-after; unknown external billing/send outcome not zero/success. Stale attempts cannot commit. Revocation stops new authorized work and stale commits; cannot retract already-sent request. Pause future schedule only, logout does not auto-pause; deletion revokes and fences all private work.

Schedule: next_run_at UTC plus IANA timezone and version; unique occurrence; daily and manual, coalesce latest eligible missed occurrence candidate, explicit skipped/missed status, grace window TBD. No automatic catch-up storm. Restart reconcile due schedules and expired leases; one active discovery/account candidate. REST foreground visible task polling only, single-flight/backoff, stop terminal/hidden/background/switch; on resume/push read canonical state. SSE optional typed version/sequence/checkpoint and reconnect via canonical snapshot, no resend prompt; NOTIFY opaque wake-up not durable data. No per-token DB writes, raw provider stream or raw reasoning.

# 4. Bounded Agent tool and form contracts

| Workflow | Allowed capabilities | Forbidden or gated |
|---|---|---|
| Discovery | Plan search criteria, permitted search/ATS/guarded read, normalize/dedup via domain service, matching, durable outcome | No full Profile to search, no login/CAPTCHA bypass/arbitrary URLs, no direct push |
| Matching | Authorized JD and minimal profile/evidence, rubric and skill gap | Unknown != gap; no fake score or invented evidence |
| Adaptive CV | Read safe profile and target JD if chosen; ask typed questions; generate candidate; manual fill/edit | No arbitrary UI, no silent Profile writes; save/overwrite only explicit approval and capacity |
| Kit | Same CV builder plus cover letter/email/checklist/gap | Approval before generation/save, human sends/applies |
| Chat/settings | Route authorized workflow, propose edits/criteria/schedule | Explicit approval where required; no external submit/send or arbitrary shell/SQL |

Proposed schema requirements: tool name allowlist per workflow, typed args/results, server-validated account/task context, capability/policy version, budget and reason codes. Model is proposer only. Dynamic form has schemaVersion, formId, formRevision, stable fieldId, supported registered field type, prompt/label/options, constraints, optional/skippable flag, answer state; supported type list to be finalized by F04/P03. Unknown type rejected and manual fallback preserves valid answers; no executable code/URLs; no repeated known fields; user can correct/skip/stop; server revalidates submissions and version. Profile facts not silently changed. Do not store raw chain of thought. Test malformed model output, injection in JD and tool results and revoked consent.

# 5. Data and artifact lifecycles

CV: choose fixed template → capacity/reserve check → minimal authorized context → adaptive meaningful gaps → candidate content → manual review/edit → explicit save new/overwrite confirmation → immutable internal revision candidate → enqueue isolated render → private PDF artifact with revision/template/version/checksum → authorized streaming preview/export same snapshot. Render failure keeps content, no false ready; stale preview invalidated; reconcile object/DB crash window and deletion fences. Shared CV slot across standalone and Kit (5 proposed), drafts/retention/version limits TBD. Profile changes do not mutate saved CV. Two fixed templates, font/license/visual review pending. Tracker references actual applied documents; correction/retention decision unresolved.

Discovery: authorized schedule/manual → permitted source criteria (no raw Profile) → search candidate URLs → permission gate → API/JSON-LD/HTTP/isolated JS only when allowed → actual evidence extraction and provenance → normalization/dedup high-confidence only → shared Job facts/observations → private match keyed by evidence revision → durable actual outcome. Snippet is not JD; blocked/inaccessible is explicit; no bypass, no invented data. Source permissions and permitted retention needed first. Stale or expired status preserved.

Notification: canonical record created from actual domain outcome before external delivery; unique account/event/type; generic notification+data opaque ID and allowlisted intent, provider-neutral installation binding/version; check current account/grant/preference before send, no dual FID/token send; push accepted not delivered, no guaranteed order; read/unread via API; no new sends on known revoked binding, in-flight may remain. Permission denied still in-app. TTL/binding lifetime and FID compatibility TBD.

# 6. Security and operational contract

Identity/authorization: TLS, Better Auth candidate DB bearer sessions, secure mobile storage, account epoch fence, scope ownership on every access, server-controlled policies, request/rate/budget limits. Least privilege DB roles, RLS and standard AEAD/envelope encryption conditional PoC. Private storage and backup credentials distinct. Browser network isolation enforced, no shared renderer runtime. Agent-safe projections, strict schema validation, no model-generated executable UI, explicit approval/grant version. Sensitive logs/trace fields allowlisted; no raw prompts/CVs/tokens/secrets/device IDs. Usage event per provider attempt with reported/estimated/unknown, pricing version and separate reservation reconciliation. Audit atomic with sensitive domain change where feasible; telemetry failure not domain failure; mandatory ledger/audit failure blocks or reconciles. Account deletion pending denies private access, revokes sessions/grants/bindings, fences running jobs, purges private records/files and verifies processors; justified retained audit/usage and backup expiry policy TBD; restore reconciliation before access. No claims about already exported files. Nghimmo synthetic only; external real-data rights/legal review before actual data.

# 7. Contract verification and implementation boundaries

Required mapping: LF/LV and LP IDs preserved, source PRD/design constraints override examples. Generate actual OpenAPI and schema fixtures only after contract review; one authoritative source per schema, drift check in CI; separate versioned tool/form/FCM/queue/CV/SSE schemas. Test authorization, idempotency, concurrency, stale version, transitions, malformed input, cross-account isolation, mixed API/mobile versions, fallback and cancellation. Physical schema, indexes, DTO types, routes, template IDs, pricing, quotas, retention, error/status enums, exact fields and Step07 packages not locked. Coding agents must request decision for changes outside accepted scope. See Technical Research for original PoC criteria and Master PoC Register for execution order.
