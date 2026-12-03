# S00-04 PoC Report — Safe Telemetry and Policy Harness

- **Task:** `S00-04` (`Safe telemetry and policy harness`)
- **Branch / Base Commit:** `feat/s00-04-telemetry-policy` from `main` (`e44d588ef102afd8b358834180f408b0671e667a`)
- **Budget / Scope:** `paidProviderCalls: 0` (local loopback synthetic HTTP stubs and Testcontainers `postgres:18.7` only; zero external/live provider calls; zero `apps/mobile` or Step 07 changes).
- **Target Gates:** `P07.1`, `P07.2`, `P07.3`, `P07.4`, `P07.5`, `P07.8` (S00-04 scope), `P08.13` (`execution: COMPLETE`, `decision: ACCEPTED` on `2026-12-03T13:26+07:00`, [owner-acceptance.md](owner-acceptance.md)).

## Implemented Components
1. **Database Schema & Migration (`packages/database/src/schema.ts`, `drizzle/0001_bumpy_whiplash.sql`):**
   - Added `usage_reservations`, `usage_events`, and `audit_events` tables, migrated as `migrator` and accessed only via non-owner `api_runtime`/`worker_runtime` roles.
2. **Security & Policy Ports (`packages/security`):**
   - `errors.ts`: `AppErrorCode` (12 codes), `SafeAppError`, `toSafeErrorResponse`.
   - `redaction.ts`: `redactSensitiveValue`, `allowlistObject`, `assertNoSecretCanaries`, `maskAccountId`, `maskIdentifier`.
   - `usage.ts`: `normalizeUsageMeasurement` (`reported` / `estimated` / `unknown` with `totalUnits: null`, never coerced to `0`).
   - `ports.ts`: `PgUsageLedgerRepository` (serialized per-account `FOR UPDATE` locking, `reserveUsage`, `releaseUsage`, `reconcileUsage` with ownership/state validation), `PgAuditTrailRepository` (`executeWithMandatoryAudit` atomic fail-closed transaction), `PgOperatorMaskedQueryRepository`.
3. **Observability (`packages/observability`):**
   - `logger.ts`: `createSafeLogger` (`pino@10.4.0`), strict allowlist, redaction paths, `serializeSafeError`, `BoundedLogSink` with `maxBufferedEntries` & drop tracking.
   - `tracing.ts`: `createTelemetryRuntime` (`@opentelemetry/api@1.10.0`, `@opentelemetry/core@3.1.1`, `@opentelemetry/resources@3.1.1`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2`), `W3CTraceContextPropagator`, `BoundedSanitizingSpanProcessor` (`maxQueueSize`, `maxExportBatchSize`, `exportTimeoutMillis`, failure isolation).
4. **API, Worker & Affected Graph (`apps/api`, `apps/worker`, `scripts/check-affected.mjs`):**
   - Cross-process `traceparent` dispatch/execution helpers (`apps/api/src/telemetry.ts`, `apps/worker/src/telemetry.ts`) with separate `PgUsageLedgerRepository` reconciliation; `GET /` preserved returning `'api'`.

## Verification Results
- `pnpm check`: **EXIT 0** (`eslint .`, workspace builds, `tsc --noEmit` across all 5 packages + `tests/tsconfig.json`, Flutter `3.47.7` version check & `flutter analyze`).
- `pnpm test:unit`: **EXIT 0** (`20/20`: `database` 2, `security` 3, `observability` 2, `worker` 2, `api` 3, `tests/unit` 8).
- `pnpm test:smoke`: **EXIT 0** (`4/4` compiled ESM smoke tests).
- `pnpm test:security`: **EXIT 0** (`7/7`: `env-and-secrets` 5, `telemetry-privacy` 2).
- `pnpm test:integration`: **EXIT 0** (`9/9` on Testcontainers `postgres:18.7`: `pg-testcontainers` 4, `s00-04-telemetry-policy` 5).

## Limitations & Proposed Follow-up Decisions
- **O-02 Follow-up Pins:** Proposes owner acceptance of `pino@10.4.0`, `@opentelemetry/api@1.10.0`, `@opentelemetry/core@3.1.1`, `@opentelemetry/resources@3.1.1`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2` for dev/synthetic scope.
- **Scope:** Local synthetic loopback stubs and Testcontainers `postgres:18.7` only; production OTLP collector deployment, alerting (`P07.6`), and selective RLS (`S00-15`) remain downstream.
