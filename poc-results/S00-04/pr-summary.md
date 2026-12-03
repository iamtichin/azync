# PR Summary — S00-04 Safe Telemetry and Policy Harness

- **Branch:** `feat/s00-04-telemetry-policy` (from `main` `e44d588ef102afd8b358834180f408b0671e667a`)
- **Task:** `S00-04` (`DONE` — Phase 9 owner acceptance recorded `2026-12-03T13:26+07:00`, [owner-acceptance.md](owner-acceptance.md); PR `#25` 10/10 green GitHub Actions checks on `fead05b`: `CI` `46948552570`, `Security` `46948552708`, `Integration` `46948552845`, `Mobile` `46948552495`)
- **Target Gates:** `P07.1`, `P07.2`, `P07.3`, `P07.4`, `P07.5`, `P07.8`, `P08.13` (`COMPLETE` / `ACCEPTED`)
- **Budget:** `paidProviderCalls: 0` (synthetic local stubs & Testcontainers `postgres:18.7` only)

## Summary of Changes
- Added `@azync/security` (`packages/security`) with `SafeAppError`/`AppErrorCode`, strict privacy redaction & canary assertions, `normalizeUsageMeasurement` (`unknown` -> `null`, never `0`), and durable PostgreSQL repositories (`PgUsageLedgerRepository`, `PgAuditTrailRepository`, `PgOperatorMaskedQueryRepository`).
- Added `@azync/observability` (`packages/observability`) with allowlisted `pino@10.4.0` logger + `BoundedLogSink`, safe error serializer, and selective OpenTelemetry tracing (`W3CTraceContextPropagator`, `OTLPTraceExporter`, `BoundedSanitizingSpanProcessor` with failure isolation).
- Extended `@azync/database` (`packages/database/src/schema.ts` + `drizzle/0001_bumpy_whiplash.sql`) with `usage_reservations`, `usage_events`, and `audit_events`.
- Wired `apps/api` and `apps/worker` telemetry/logging helpers, updated `scripts/check-affected.mjs` and `tools/clean-dist.mjs`, and added `tests/fixtures/security/canary-fixtures.v1.json` + unit, security, and Testcontainers integration tests.
- Remediated Round 1 findings (`IR-S04-01`..`IR-S04-03`): per-account `FOR UPDATE` serialization in `PgUsageLedgerRepository`, explicit `releaseUsage` + `reconcileUsage` ownership/state checks, `check-affected.mjs` transitive `packages/observability` & `tests/unit` edges, and `"ownerApproval": null` across `results-P07.*.json`.

## Proposed Decisions & Rollback
- **O-02 Addendum (PENDING):** Pin `pino@10.4.0`, `@opentelemetry/api@1.10.0`, `@opentelemetry/core@3.1.1`, `@opentelemetry/resources@3.1.1`, `@opentelemetry/sdk-trace@3.1.1`, `@opentelemetry/exporter-trace-otlp-http@0.301.2`.
- **Rollback:** Revert `feat/s00-04-telemetry-policy` branch changes; no production database or live provider state was modified.
