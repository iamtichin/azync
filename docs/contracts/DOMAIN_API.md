# Domain Data and API Contracts

> **Authority & Status:** Synchronized with Space Page `41` (`DC v0.1`), `OPEN_DECISIONS.md` (`S00-21` + `LOCAL-AI-JAN18` `2026-12-28` approvals), [2026-12-28-local-ai-layer-and-jan18-roadmap-design.md](../superpowers/specs/2026-12-28-local-ai-layer-and-jan18-roadmap-design.md), and implemented workspace contracts in `packages/contracts/src/` and `packages/database/src/schema.ts`. Implemented Sprint 00 and Sprint 01 (`PR #60` `e3a9853`) routes/tables are marked `[IMPLEMENTED]`; Sprint 02–06 routes/tables are marked `[PROPOSED Sprint 02–06]` and require contract review and tests before implementation.

---

## 1. Domain Ownership & Canonical Entities

| Domain Owner | Logical Entities (Page 41) | Implemented Concrete Tables (`packages/database/src/schema.ts`) | Access / Write Rule |
|---|---|---|---|
| **Identity / Consent** | `Account`, `Session`, `ConsentGrant`, `DeletionRequest`, `OnboardingState` | `[IMPLEMENTED]` `accounts`, `auth_user`, `auth_session`, `auth_account`, `auth_verification`, `account_encrypted_payloads`, `deletion_ledger`, `account_onboarding_states` (`S01-01`) | Server-authenticated `AuthPrincipal` + `account_epoch` + `deletion_ledger` fence; Better Auth owns `auth_*` library tables. |
| **Career** | `Profile`, `CareerGoal`, `Skill`, `Project`, `Experience`, `Education`, `Link`, `Evidence` | `[PROPOSED Sprint 02]` `career_profiles` (incl. `profile_version`, single active goal, basics/education/links JSON/columns), `profile_skills`, `profile_projects`, `profile_experiences` (seeded optionally from `account_onboarding_states` on first explicit initialization) | One active goal; explicit user edits only; increments `profile_version` & marks `match_analyses` `is_stale = true` (`LV-16`); no silent Agent or CV sync. |
| **Jobs** | `Job`, `SourceObservation`, `JobRevision`, provenance/status | `[IMPLEMENTED]` `job_sources`, `discovery_runs`, `job_postings`, `job_observations` (`'public_ats_json'` + curated VN IT demo feed added in `Sprint 03`) | Shared permitted facts (`job_postings`); account-scoped `discovery_runs` & `job_observations`; private user criteria excluded. |
| **Matching** | `MatchAnalysis`, `EvidenceReference`, `Gap` | `[PROPOSED Sprint 03]` `match_analyses` (`account_id`, `job_posting_id`, `content_hash`, `profile_version`, `match_tier`, `summary_vi`, `matched_evidence`, `missing_skills`, `unknown_requirements`, `is_stale`) | Account + job content hash + profile version; `High/Medium/Low` or explicit `unknown`/`stale`; PII-stripped LLM input + deterministic `evidenceId` verification; never fake mismatch `%`. |
| **Agent** | `Conversation`, `Message`, `Task`, `Run`, `Schedule`, `Occurrence`, `ExecutionAttempt`, `ToolExecution`, form/checkpoint | `[IMPLEMENTED]` `job_runs`, `job_checkpoints`, `schedule_definitions`, `schedule_occurrences`, `agent_form_checkpoints`, `agent_tool_executions` (`Conversation`/`Message` `[PROPOSED Sprint 04]`) | Durable lifecycle; only scoped server orchestration writes; waiting states release worker slots. |
| **Documents** | `CVDraft`, `CV`, `CVRevision`, `TemplateVersion`, `Kit`, `Artifact` | `[IMPLEMENTED]` `cv_drafts`, `cv_revisions`, `document_kits`, `cv_artifacts` | Private ownership; explicit save; immutable revision snapshots; shared `5`-slot CV quota (`O-06`); same-snapshot preview/export (`Sprint 05–06`). |
| **Tracker** | `SavedJob`, `ApplicationRecord`, document references | `[PROPOSED Sprint 02]` `saved_jobs` (`PUT/DELETE /saved-jobs/:jobId`); `[PROPOSED Sprint 06]` `application_records` | `Applied` only via explicit human confirmation; external date/docs `unknown` allowed. |
| **Notifications** | `Notification`, `DeviceRegistration`, `Delivery`, `Preference` | `[IMPLEMENTED]` `notifications`, `device_bindings`, `device_push_claims`, `notification_deliveries` | Canonical in-app record before push; per-installation binding-version + `account_epoch` fence; no private push content. |
| **Controls** | `Approval`, `UsageReservation`, `UsageEvent`, `IdempotencyRecord` | `[IMPLEMENTED]` `usage_reservations`, `usage_events`, `rate_limit_buckets` (`Approval` tracked on `job_runs`/`cv_revisions`) | Atomic reserve/reconcile; `reported`/`estimated`/`unknown` (unknown never `0`); key reuse with different payload rejected. |
| **Operations** | `AuditEvent`, protected masked projections | `[IMPLEMENTED]` `audit_events` (+ `azync_global_observability_summary` `SECURITY DEFINER` view function) | Least-privilege masked lookup (`OperatorRoleGuard`); domain mutations atomic with audit where feasible. |

### Logical Key & Database Invariants
- **Tenant isolation:** `22` tenant-scoped tables on `main` (`PR #60` `e3a9853`) enforce `FORCE ROW LEVEL SECURITY` using transaction-scoped `app.account_id` (`withAccountRls`) under `NOBYPASSRLS` roles (`api_runtime`, `worker_runtime`). Every new private table added in Sprints `02–06` (`career_profiles`, `profile_*`, `saved_jobs`, `match_analyses`, `conversations`, `application_records`) MUST register in `RLS_ENABLED_TABLES` and `AccountDeletionService`.
- **Unique logical effects:** Unique `(schedule_id, occurrence_key)` on `schedule_occurrences`; unique `(account_id, idempotency_key)` on `job_runs`, `agent_tool_executions`, `cv_artifacts`; unique `(account_id, dedup_key)` on `notifications` and `notification_deliveries`; unique `(account_id, device_id)` on `device_bindings` + SHA-256 `device_push_claims` ownership fence.
- **Transaction boundary:** No DB transaction spans external network/LLM/storage calls. Capacity (`5` shared CV slots, `1` daily + `3` manual `Run Now`/day) is checked atomically at reserve and commit.
- **Controlled migrations:** All DDL flows through Drizzle migrations owned by `migrator`; never alter Better Auth or `pg-boss` internals manually.

---

## 2. REST API Surface (Implemented vs Proposed)

All routes resolve identity server-side via `AuthSessionGuard` (never trust client `accountId`). Request Zod validation precedes policy evaluation.

| Area / Flow | Endpoint | Status | Contract & Constraints |
|---|---|---|---|
| **Identity** (`LF-01/02/15`) | `ALL /api/auth/*splat` | `[IMPLEMENTED]` (`S00-11`) | Better Auth mounted handler (`emailAndPassword`, `requireEmailVerification: true`, `bearer()` plugin, generic recovery responses). |
| | `GET /me` | `[IMPLEMENTED]` (`S00-11`, expanded `S01-01`) | Returns `MeProfileResponse` (`userId`, `accountId`, `accountEpoch`, `email`, `emailVerified`, `displayName`, `role`, `onboarding`). |
| | `PATCH /me` | `[IMPLEMENTED]` (`S00-11`) | Updates `displayName` with mandatory `audit_events` write. |
| | `PATCH /onboarding` | `[IMPLEMENTED]` (`S01-01`) | `PatchOnboardingInputSchema` (`nextStep`, `markSkippedStep`, `careerGoal`, `careerContext`, `agentDraft`, `notificationChoice`, `expectedVersion` -> `VERSION_CONFLICT`, idempotent no-op, zero auto-AI). |
| | `POST /account/deletion-requests` (alias `POST /me/delete`) | `[IMPLEMENTED]` (`S00-15`, alias `S01-01`) | Hard-deletes/scrubs private DB rows, revokes Better Auth sessions/bindings, fences `job_runs`, purges artifacts/processors, writes `deletion_ledger` + tombstone journal. |
| **Profile** (`LF-03`) | `GET/PATCH /profile`, CRUD `/profile/skills`, `/profile/projects`, `/profile/experiences`, `PATCH /profile/goal` | `[PROPOSED Sprint 02]` | Explicit save, `expectedVersion` -> `VERSION_CONFLICT`, completeness checklist projection, linked evidence validation, marks existing `match_analyses` `stale` (`LV-16`). |
| **Jobs** (`LF-04/05/17`) | `GET /jobs`, `GET /jobs/:id`, `PUT/DELETE /saved-jobs/:jobId` | `[PROPOSED Sprint 02]` | DB-only feed & detail (`O-05` pull-to-refresh never triggers external discovery) + canonical `SavedJob` bookmark toggle (`LV-02`). |
| | `POST /discovery/runs`, conditional `POST /jobs/url-import` | `[PROPOSED Sprint 03]` (`url-import` deferred `LF-17`) | Authorized manual discovery scan (`202` durable run / dev runner; Two-Tier `public_ats_json` + VN IT demo feed + top-`N` `Qwen3-4B` matching; `3` manual runs/day cap `O-06`). |
| **Home & Matching** (`LF-06/14`) | `GET /home`, `GET /jobs/:id/match`, `POST /jobs/:id/match-refresh` | `[PROPOSED Sprint 03]` | `GET /home` (`LS-H01` DB-only overview: active goal & profile completeness, latest discovery status, top matched/recent job cards with `matchTier` & `summaryVi`); versioned private match (`unknown`/`stale` explicit, no fake `%`). |
| **Agent** (`LF-07/09`) | `GET/PATCH /agent/settings`, `PUT /agent/schedule`, `POST /agent/schedule/pause`, `POST /agent/schedule/resume`, `GET /agent/runs`, `GET /agent/runs/:id` | `[PROPOSED Sprint 04]` | Daily (`1/day`) + manual `Run Now` (`3/day`), `120s` timeout, `12h` grace (`O-06`); no hidden profile changes. |
| **Chat** (`LF-08/11`) | `GET/POST /conversations`, `GET /conversations/:id/messages`, `POST /conversations/:id/turns`, `DELETE /conversations/:id` | `[PROPOSED Sprint 04]` | Durable task/message references, bounded `8192`-token context, `2–3` workflow-scoped tools (`maxSteps: 3`). |
| **Tasks & Approval** (`LF-09/11`) | `GET /tasks/:id`, `POST /tasks/:id/answers`, `POST /tasks/:id/approve`, `POST /tasks/:id/cancel` | `[PROPOSED Sprint 04–05]` | Form & payload versions; explicit authorization and idempotency. |
| **CV** (`LF-10/11`) | `GET /cv/templates`, `GET /cvs`, `POST /cv/drafts`, `PATCH /cv/drafts/:id`, `POST /cv/drafts/:id/save`, `GET/DELETE /cvs/:id`, `POST /cv/revisions/:id/pdf`, `GET /artifacts/:id/content` | `[PROPOSED Sprint 05]` | Shared `5`-slot check before generation, explicit overwrite, private immutable `cv_revisions`, same-snapshot PDF streaming. |
| **Kit** (`LF-12`) | `GET /kits`, `POST /jobs/:id/kits`, `GET /kits/:id`, `PATCH /kits/:id` | `[PROPOSED Sprint 06]` | Approval before generation/save; 5 sequential micro-prompt deliverables (`assembleDocumentKit`); human-only send/apply. |
| **Tracker** (`LF-13`) | `GET /tracker`, `POST /applications`, `GET/PATCH /applications/:id` (`PUT/DELETE /saved-jobs/:jobId` in `Sprint 02`) | `[PROPOSED Sprint 06]` | `SavedJob` canonical; explicit human-confirmed applied date/documents (`unknown` allowed). |
| **Notifications** (`LF-14`) | `POST /notifications/bindings`, `POST /notifications/bindings/:deviceId/revoke`, `GET /notifications/bindings`, `GET /notifications/bindings/:deviceId`, `GET /notifications/recovery` | `[IMPLEMENTED]` (`S00-13`) | Device binding lifecycle + SHA-256 push claim fence + REST recovery delta (`afterRevision`, `limit`, `pollIntervalSec: 15`). |
| | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PUT /notifications/preferences`, `PUT/DELETE /devices/:installationId` | `[IMPLEMENTED]` (`S01-01` / `PR #60`; `LS-N01` mobile UI in `Sprint 04`) | Full inbox pagination, read/unread state, preference updates, and installation-ID route alignment under `FORCE RLS`. |
| **Operations** (`LF-16`) | `GET /health/live`, `GET /health/ready` | `[IMPLEMENTED]` (`S00-16`) | Terminus-compatible liveness/readiness (`503` `PROVIDER_UNAVAILABLE` if DB down/unconfigured in prod). |
| | `GET /metrics`, `GET /ops/diagnostics` | `[IMPLEMENTED]` (`S00-16`) | `OperatorRoleGuard` + `AuthSessionGuard` protected; blocked at Caddy edge (`403`); writes mandatory `audit_events`. |

### Error Envelope & Canonical Codes (`packages/contracts/src/errors.ts`)
- **Envelope (`SafeBoundaryErrorResponseSchema`):** `{ errorCode, message, statusCode, retryable, requestId?, traceId? }` — zero raw stack traces, private IDs, or cross-account existence leaks.
- **Canonical codes (`CANONICAL_ERROR_CODES`):** `VALIDATION_FAILED`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VERSION_CONFLICT`, `APPROVAL_REQUIRED`, `QUOTA_EXCEEDED`, `RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, `TASK_TERMINAL`, `UNSUPPORTED_FORM`.
- **Pagination & Idempotency:** Cursor pagination for collections; expensive writes require `idempotencyKey` + `payloadHash` (mismatch rejected); `202` accepted durable task responses return `taskId`/`status`.

---

## 3. Durable Task Lifecycle, Scheduling & Recovery

- **States (`ORCHESTRATION_TASK_STATES`):** `queued` -> `running` -> (`waiting_input` | `waiting_approval` | `succeeded` | `partial` | `failed` | `cancelled`).
- **Transitions & Fencing:** Waiting states release the worker slot; validated answer/approval enqueues continuation with version check. Terminal states (`succeeded`, `partial`, `failed`, `cancelled`) are never silently reopened. Stale worker leases (`lease_token` / `lease_expires_at`) cannot commit.
- **Queue Enqueue (`pg-boss`):** Queue payloads carry only `taskId`, `stage`, `attempt`, `version`, and safe correlation metadata — never PII or raw CVs. Atomic domain state + notification intent + `pg-boss` enqueue (`fromDrizzle` where compatible, or single outbox dispatcher).
- **Schedule Invariants (`O-06`):** `next_run_at` UTC + `timezone_iana` + `version` + unique `(schedule_id, occurrence_key)`. `1` daily scheduled run + up to `3` manual `Run Now`/day; `120s` worker timeout; `12h` missed-schedule coalescing grace (no catch-up storm). Pause affects future schedules only; logout does not auto-pause; deletion revokes all schedules and cancels active runs.
- **Client Recovery:** Foreground-only single-flight REST polling (`15s` interval via `GET /notifications/recovery`, stopping on hidden/background/terminal/account-switch). Optional SSE (`S00-14`/`P06.7`) is `DEFERRED`.

---

## 4. Bounded Agent Tool, Form & Artifact Lifecycles

- **Allowed Tools (`DEFAULT_WORKFLOW_TOOL_MANIFESTS`):**
  - `discovery`: `search_permitted_jobs`, `read_job_observation` (read-only; no full Profile sent to search).
  - `matching`: `read_profile_evidence`, `read_job_observation` (read-only; `unknown` != gap).
  - `cv_kit`: `read_profile_evidence`, `emit_adaptive_form`, `propose_cv_candidate` (`requiresApproval: true`).
  - `chat`: `read_profile_evidence`, `emit_adaptive_form`.
- **Permanently Forbidden (`FORBIDDEN_AGENT_TOOLS`):** `external_apply`, `send_email`, `arbitrary_shell`, `arbitrary_sql`, `hidden_profile_write`.
- **Dynamic Forms (`AdaptiveFormSchemaContract`):** `schemaVersion: '1.0'`, `formId`, `revision`, `fields[]` restricted to `FORM_FIELD_TYPES` (`text`, `textarea`, `select`, `multiselect`, `boolean`, `number`, `date`, `date_range`), `skippable`, `factKey`. Unknown types reject cleanly and fall back to manual editing while preserving valid answers. Server revalidates `expectedRevision` and `expectedProfileVersion`.
- **CV & Kit Lifecycle:** Choose fixed template (`classic_placeholder_v1` / `modern_placeholder_v1` pending `O-08`) -> shared `5`-slot check -> minimal authorized context -> adaptive gaps -> editable candidate -> explicit save/overwrite -> immutable `cv_revisions` -> isolated `pdf-renderer` -> private `cv_artifacts` (`pdfChecksum`, `snapshotChecksum`) -> same-snapshot authenticated streaming.
- **Discovery & Notification Lifecycles:** Search snippets are never JDs; `job_postings` stores only rights-permitted fields (`job_sources`) with `quarantined_directives` stripped by `@azync/job-discovery` sanitizer. Notifications materialize canonical `notifications` rows before best-effort generic FCM push (`GenericPushPayloadSchema` with allowlisted `SafeDeepLinkRouteSchema` and zero PII).
