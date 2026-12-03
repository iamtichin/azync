# S00-04 Delegation Prompt (`agy` — Gemini 4 Hydrogen Medium)

Implement **S00-04 (`Safe telemetry and policy harness`)** on branch `feat/s00-04-telemetry-policy` (branched from `main` `e44d588ef102afd8b358834180f408b0671e667a`).
Owner coordination `B-10` is **CLOSED / APPROVED** (`2026-12-02T16:18+07:00`). Keep `paidProviderCalls: 0` (local synthetic stubs and Testcontainers PostgreSQL `18.7` only; zero external/live provider calls; zero edits to `apps/mobile` or Step 07 architecture; preserve untracked `poc-results/S00-01/bluestacks-check.png` and `Azync_Final_Handoff/` untouched).

## Mandatory Pre-Read
1. `AGENTS.md`, `docs/sprints/sprint-00/tasks/S00-04.md`, `docs/architecture/BASELINE.md`, `docs/contracts/DOMAIN_API.md`, `docs/security/SECURITY.md`, `docs/operations/INFRA.md`, `docs/testing/QUALITY.md`, `docs/poc/EVIDENCE.md`, `docs/poc/GATES.md`.
2. Existing code: `pnpm-workspace.yaml`, `package.json`, `tsconfig.base.json`, `eslint.config.mjs`, `packages/database/{package.json,src/index.ts,src/schema.ts,src/roles.ts,src/migrate.ts}`, `apps/api/src/*`, `apps/worker/src/*`, `scripts/check-affected.mjs`, `tools/validate_evidence.mjs`, `tools/validate_handoff.py`, and `poc-results/S00-03/{report.md,metrics.json,results-P09.6.json}` (as schema/style examples).

## Target Gates
- `P07.1`: Structured logging / correlation / safe serializers
- `P07.2`: Privacy redaction across logs, traces, CI, and artifacts
- `P07.3`: API -> worker -> synthetic provider cross-process trace (`traceparent`, tracing != ledger)
- `P07.4`: Usage missing/retries/reserve/reconcile (`unknown` NEVER coerced to `0`)
- `P07.5`: Audit durability / atomic fail-closed write / protected masked access
- `P07.8`: Telemetry failure isolation & bounded buffers (`maxQueueSize` / sink failure isolation)
- `P08.13`: Telemetry privacy (`NEVER` raw payloads / canaries / unredacted credentials)

## Exact Dependencies & Workspace Wiring
1. Update `pnpm-workspace.yaml` adding:
   - `packages/security`
   - `packages/observability`
2. Create `packages/security` (`@azync/security`, `"type": "module"`):
   - Dependencies: `"@azync/database": "workspace:*"`, `"zod": "4.6.7"`
   - DevDependencies: `"@types/node": "24.19.4"`, `"typescript": "6.0.3"`, `"vitest": "5.1.2"`
   - Scripts: `"check": "tsc --noEmit"`, `"build": "node ../../tools/clean-dist.mjs && tsc -p tsconfig.build.json"`, `"test:unit": "vitest run src"`
3. Create `packages/observability` (`@azync/observability`, `"type": "module"`):
   - Exact pinned dependencies:
     - `"@azync/security": "workspace:*"`
     - `"pino": "10.4.0"`
     - `"@opentelemetry/api": "1.10.0"`
     - `"@opentelemetry/core": "3.1.1"`
     - `"@opentelemetry/resources": "3.1.1"`
     - `"@opentelemetry/sdk-trace": "3.1.1"`
     - `"@opentelemetry/exporter-trace-otlp-http": "0.301.2"`
   - DevDependencies: `"@types/node": "24.19.4"`, `"typescript": "6.0.3"`, `"vitest": "5.1.2"`
   - Scripts: `"check": "tsc --noEmit"`, `"build": "node ../../tools/clean-dist.mjs && tsc -p tsconfig.build.json"`, `"test:unit": "vitest run src"`
4. Update `apps/api/package.json` & `apps/worker/package.json` to depend on `@azync/security`, `@azync/observability`, and `@azync/database` (`workspace:*`).
5. Update root `package.json`:
   - Add `"@azync/observability": "workspace:*"`, `"@azync/security": "workspace:*"` to `devDependencies`.
   - Ensure `check:ts` builds workspace library packages in topological order (`pnpm --filter @azync/database build && pnpm --filter @azync/security build && pnpm --filter @azync/observability build && pnpm -r check && pnpm exec tsc -p tests/tsconfig.json --noEmit`) and similarly `test:unit`, `test:smoke`, `test:integration`, `test:security` build required library packages before running downstream checks/tests so clean CI runners never fail on missing `dist/`.
6. Run `pnpm install` to update `pnpm-lock.yaml`. Ensure zero CVEs or lint issues (`pnpm audit` / OSV rules).

## Implementation Requirements
1. **`packages/database/src/schema.ts` + Migration `0001_*.sql` (`P07.4`, `P07.5`):**
   - Add `usage_reservations` (`id`, `accountId` FK `accounts.id` cascade, `idempotencyKey` unique, `operation`, `requestedUnits`, `reservedUnits`, `status`, `pricingVersion`, `payloadHash`, `traceId`, `createdAt`, `updatedAt`).
   - Add `usage_events` (`id`, `accountId` FK `accounts.id` cascade, `reservationId` nullable FK `usage_reservations.id`, `idempotencyKey` unique, `provider`, `model`, `measurementState` `'reported' | 'estimated' | 'unknown'`, `inputTokens` nullable integer, `outputTokens` nullable integer, `totalUnits` nullable integer, `pricingVersion`, `traceId`, `createdAt`).
   - Add `audit_events` (`id`, `accountId` nullable FK `accounts.id` onDelete set null, `actorRole`, `action`, `targetType`, `targetId`, `outcome` `'succeeded' | 'denied' | 'failed'`, `reasonCode`, `requestId`, `traceId`, `maskedPayload` `jsonb`, `createdAt`).
   - Run `pnpm --filter @azync/database db:generate` to emit `packages/database/drizzle/0001_*.sql`. Never manually hand-edit generated snapshot JSON.
2. **`packages/security/` (`P07.2`, `P07.4`, `P07.5`, `P08.13`):**
   - Safe error contract (`AppErrorCode`: `VALIDATION_FAILED`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VERSION_CONFLICT`, `APPROVAL_REQUIRED`, `QUOTA_EXCEEDED`, `RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, `TASK_TERMINAL`, `UNSUPPORTED_FORM`, `AUDIT_FAILED`) and `SafeAppError` + `toSafeErrorResponse`.
   - Strict privacy redaction & allowlist (`CANARY_SECRET_*`, bearer/token/password URL/cookie/PII/email/raw CV/chat keys redacted to `[REDACTED]`; `assertNoSecretCanaries` & `redactSensitiveValue` & `allowlistObject`). Mask helper (`maskAccountId`, `maskIdentifier`). Note: Do NOT hardcode literal GitHub `ghp_` or `sk-` prefixes in code/tests so Gitleaks never triggers on synthetic test fixtures; build test fixtures safely or use `SYNTH_CANARY_TOKEN_...` + dynamic test assembly where needed.
   - Usage normalization (`normalizeUsageMeasurement`): supports `reported`, `estimated`, and `unknown` (`totalUnits: null` when missing — NEVER `0`).
   - Durable PostgreSQL repository/port adapters (`PgUsageLedgerRepository`, `PgAuditTrailRepository`, `PgOperatorMaskedQueryRepository`):
     - `reserveUsage(...)`: transactional quota check against limit, idempotent on matching `(idempotencyKey, payloadHash)`, throws `VERSION_CONFLICT` on same `idempotencyKey` + different `payloadHash`, throws `QUOTA_EXCEEDED` when over capacity.
     - `reconcileUsage(...)`: idempotent by `idempotencyKey` (duplicate retries do NOT insert a second `usage_events` row!), updates reservation status to `'reconciled'`, stores `unknown` with `totalUnits = null` cleanly.
     - `executeWithMandatoryAudit(...)`: runs business callback + mandatory `audit_events` insert in ONE `db.transaction` (enforcing masked payload validation before insert — fail-closed if audit insert throws or payload contains secret canary, rolling back the entire business mutation!).
     - `queryMaskedAuditEvents` & `queryMaskedUsageEvents`: protected operator read-only view returning masked `accountId` and sanitized fields only (zero raw credentials/tokens/emails).
3. **`packages/observability/` (`P07.1`, `P07.2`, `P07.3`, `P07.8`, `P08.13`):**
   - Allowlisted Pino logger (`createSafeLogger` using `pino@10.4.0`): emits structured JSON with strict allowlist (`service`, `event`, `requestId`, `traceId`, `spanId`, `taskId`, `runId`, `accountIdMasked`, `errorCode`, `statusCode`, `durationMs`, `outcome`, sanitized `meta`), redaction paths, canary scrubbing, safe `err` serializer (`serializeSafeError` stripping raw request/headers/config), and a bounded log buffer/drop tracker if sink writes fail or exceed `maxBufferedEntries` (`P07.8`, never crashes caller).
   - Selective OTel trace SDK (`createTelemetryRuntime`, `extractTraceContext`, `injectTraceHeaders`, `withTraceSpan`): uses `@opentelemetry/api@1.10.0`, `@opentelemetry/core@3.1.1` (`W3CTraceContextPropagator`), `@opentelemetry/resources@3.1.1`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2` with a bounded `SpanProcessor` / queue (`maxQueueSize`, `maxExportBatchSize`, bounded timeout) tracking `enqueued`, `exported`, `dropped`, `exportFailures`, sanitizing all span attributes through `packages/security`, and isolating unreachable/slow OTLP collector errors so business paths never throw (`P07.8`).
4. **`apps/api/` & `apps/worker/` (`P07.1`, `P07.3`):**
   - Wire safe logger & trace helpers cleanly while keeping `GET /` returning `'azync-api'`, graceful shutdown (`SIGTERM`/`SIGINT`), existing unit tests, and `tools/smoke-built.mjs` 100% passing.
   - Add a clean cross-process trace + synthetic job dispatch helper (`Apps`: e.g. `apps/api` builds request span & injects `traceparent` headers into worker job envelope -> `apps/worker` extracts parent trace context, runs child span, calls loopback synthetic HTTP provider with `traceparent` -> separate `PgUsageLedgerRepository` records usage independently of tracing).
5. **`scripts/check-affected.mjs`, Fixtures & Tests:**
   - Update `scripts/check-affected.mjs` to map `packages/security` and `packages/observability` dependents (`apps/api`, `apps/worker`, `tests/unit`, `tests/integration`, `tests/security`, `tools/smoke-built.mjs`).
   - Create `tests/fixtures/security/canary-fixtures.v1.json` (synthetic canary patterns & expected masked/safe outputs).
   - Add Vitest unit tests (`tests/unit/s00-04-observability.spec.ts`), security tests (`tests/security/telemetry-privacy.spec.ts`), and Testcontainers `postgres:18.7` integration tests (`tests/integration/s00-04-telemetry-policy.spec.ts` using `migrator` to migrate `0000`+`0001` and executing ONLY as `api_runtime`/`worker_runtime`, plus local HTTP OTLP collector & synthetic provider loopback servers covering `P07.1`, `P07.2`, `P07.3`, `P07.4`, `P07.5`, `P07.8`, `P08.13`, plus unreachable OTLP port failure isolation).
   - Keep `eslint .` happy (`eslint.config.mjs` already lints workspace packages/tests; fix any lint rules cleanly).
6. **PoC Evidence & Status Docs (Do NOT self-accept or mark `DONE`!):**
   - Create `poc-results/S00-04/{environment.json,metrics.json,report.md,pr-summary.md,agy-review.md,results-P07.1.json,results-P07.2.json,results-P07.3.json,results-P07.4.json,results-P07.5.json,results-P07.8.json,results-P08.13.json,logs/*}` following `docs/poc/EVIDENCE.md` and `tools/validate_evidence.mjs` schema.
   - Update `docs/poc/gate-register.json` (`execution: "COMPLETE"`, `decision: "PENDING"`, `"evidence": "poc-results/S00-04/results-<gate>.json"` for all 7 `S00-04` gates).
   - Update `docs/sprints/sprint-00/{tasks/S00-04.md,backlog.json,backlog.csv}` status to `REVIEW`.
   - Update `docs/execution/{CURRENT_TASK.md,PROJECT_STATUS.md,HANDOFF.md}` accurately (`S00-04` Phases 3–5 checked, `O-02` follow-up proposal for Pino/OTel listed as `PENDING`).
   - Run verification commands ONE AT A TIME (never chain with `&&` or `|`): `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm test:integration`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`. Record every exact command, exit code, and result in `poc-results/S00-04/agy-review.md` (`SELF_REVIEW`). Do NOT commit or push git changes.
