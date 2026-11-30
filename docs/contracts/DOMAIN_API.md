# Domain and logical contracts
This is a proposed logical spec; exact routes, enum/field types and physical DDL require review, OpenAPI/Zod and implementation tests. Do not write a final schema by guessing.

| Owner | Logical records / write rule |
|---|---|
| Identity/Consent | Account, Session, Grant/version, deletion; auth owns library tables |
| Career | Profile, Goal, Skill, Project, Experience, Education, Link, Evidence; explicit user edit |
| Jobs | Shared Job, SourceObservation, JobRevision/status/provenance; permitted facts only |
| Matching | Private MatchAnalysis, EvidenceReference, Gap keyed by profile/job version |
| Agent | Conversation, Message, Task, Run, Schedule, Occurrence, Attempt, ToolExecution, form checkpoint |
| Documents | Draft, CV identity/revision, TemplateVersion, Kit, private Artifact; explicit save |
| Tracker | SavedJob, ApplicationRecord, actual document references |
| Notifications | Notification, DeviceRegistration, Delivery, Preference |
| Controls | Approval, UsageReservation, UsageEvent, IdempotencyRecord |
| Operations | AuditEvent, masked queries; read-only default |

Private queries scoped to server principal, not client accountId. Unique schedule occurrence, logical task/stage commit, account/event/type notification, device binding and delivery dedup; capacity check at reserve and commit; one active discovery candidate. Migrations controlled; no direct edits to library-owned schemas. No DB transaction spans network calls.

| Area | Candidate REST surface |
|---|---|
| Auth/entry | Better Auth routes; GET /me, PATCH /onboarding, POST /account/deletion-requests |
| Career | GET/PATCH /profile; CRUD /profile/skills, /projects, /experiences; PATCH /profile/goal |
| Jobs | GET /jobs, /jobs/:id; POST /discovery/runs; conditional /jobs/url-import |
| Match | GET /jobs/:id/match; POST /jobs/:id/match-refresh |
| Agent | GET/PATCH /agent/settings, PUT /agent/schedule, POST pause/resume, GET /agent/runs/:id |
| Chat | GET/POST /conversations, GET messages, POST turns, DELETE conversation |
| Tasks | GET /tasks/:id; POST answers/approve/cancel |
| CV | GET templates/list; POST /cv/drafts; PATCH draft; POST save; GET/DELETE CV; POST /cv/revisions/:id/pdf; GET /artifacts/:id/content |
| Kit | GET /kits, POST /jobs/:id/kits, GET/PATCH /kits/:id |
| Tracker | GET /tracker, PUT/DELETE /saved-jobs/:jobId, POST /applications, GET/PATCH record |
| Notify | GET /notifications,/unread-count; PATCH read; PUT prefs; PUT/DELETE /devices/:installationId |
| Ops | Protected CLI/query; no public admin API |

Expensive requests return durable taskId (202 candidate); idempotency key + payload hash, conflict on reuse with other payload, no automatic uncertain mutation retry. Cursor pagination, opaque IDs, authorized versions and safe localized errors. Distinguish empty, zero, partial, failed, unavailable. Candidate codes VALIDATION_FAILED, UNAUTHENTICATED, FORBIDDEN/NOT_FOUND, VERSION_CONFLICT, APPROVAL_REQUIRED, QUOTA_EXCEEDED, RATE_LIMITED, PROVIDER_UNAVAILABLE, TASK_TERMINAL, UNSUPPORTED_FORM; exact HTTP mapping TBD. No cross-account existence leaks. OpenAPI runtime conformance + Dart decoding, separate form/tool/task/queue/FCM/CV/SSE versions.

## Task and policy
queued → running → waiting_input / waiting_approval / succeeded / partial / failed / cancelled. Waiting releases worker; validated versioned answer/approval enqueues continuation. Retry fenced attempt/checkpoint; terminal not reopened silently. Canonical DB; atomic domain+intent+pg-boss fromDrizzle if P04 passes, single outbox fallback. IDs/version only payload. Leases, idempotent stages, bounded retries and unknown provider usage. Before external calls/commit recheck identity, ownership, grants, approval payload/version, budget. Pause future schedules only; revoke prevents new calls/commit, cannot recall in-flight external request. UTC next_run_at/IANA timezone/version/unique occurrence, coalesce latest eligible missed candidate, grace TBD. REST foreground visible task polling single flight, backoff and stop hidden/background/terminal/account switch; resume/push canonical refresh. Optional SSE typed sequence/checkpoint/reconnect no resubmit; LISTEN/NOTIFY optional wake hint, not durable stream.

## Agent and data lifecycle
Tools by workflow: Discovery permitted query/read/normalize via domain port; Matching minimal authorized evidence; CV/Kit approved context, dynamic form, candidate output, explicit save; Chat routes scoped workflow. No external apply/send/login/arbitrary SQL/shell, hidden profile write or arbitrary UI. LLM proposals untrusted. Dynamic form schemaVersion/formId/revision/stable field IDs/registered type/constraints/options/optional skip; server validates again; invalid type rejected/manual fallback preserving valid answers. Stop/correct/skip, no repeated known facts. No raw reasoning. No entire Profile to search provider.

CV choose template → slot/quota → evidence/gaps → editable candidate → explicit new/overwrite → immutable internal revision candidate → queue isolated PDF → private object with revision/template/font/checksum → authorized same-snapshot preview/export. Preserve draft on failures, stale invalidation, reconcile storage/DB crash and deletion. Two templates; no layout editor. Profile independent of saved CV. Shared proposed 5 slot including Kit. Notifications canonical before best-effort FCM generic text + opaque notificationId/allowlisted intent, per-installation binding version fence; no dual FID/token sends, accepted != delivered. No private push payload, denied permission still in-app. Tracker only explicit human Applied, unknown allowed.
