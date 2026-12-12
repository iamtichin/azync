# Independent Review — `S00-16` (`Observability, integrated acceptance and quality`)

- **Classification:** `INDEPENDENT_REVIEW` (Round 1 & Round 2 — cold-context `verifier-2` on `Gemini 4 Carbon (High)`, `ponytail-review` order: **correctness -> safety -> scale -> risky-code tests -> speed -> lean**)
- **Timestamp:** `2026-12-12T14:09+07:00` (Asia/Saigon)
- **Reviewer Session / Worktree:** Antigravity `/swarm` `verifier-2` (`88518eec-5aa0-4129-8d72-d62cdd5047f1`, `swarm-verifier-2-c5d0d2ca`)
- **Feature Branch / Commits Reviewed:**
  - Base commit: `bee1c026feafe10c6bc7e772379d691d83d8f3a0` (`chore/s00-16-17-intake`)
  - Round 1 commit (`#111`): `24581545c6a8d387d6565d3a03232f0546446138` -> `CHANGES_REQUESTED` (`#114`: `IR-S16-01`..`IR-S16-04`)
  - Round 2 remediated commit (`#121`): `3be37229d8a39e3a33c15d0910469b8af18d8518` -> **`APPROVED FOR EVIDENCE PACKAGING & PHASE 8 LOCAL CHECKPOINT`**
- **Board References:** `#71` (`s00-16-worker` brief), `#73` (`verifier-2` brief), `#111` (Round 1 `[done]`), `#114` (Round 1 `CHANGES_REQUESTED`), `#121` (Round 2 `[done]`), `#124` (post-restart resume)
- **Reviewed Paths & Connected Callers:**
  - Changed / added `S00-16` files (`27` files vs `bee1c02`): `packages/observability/src/{index.ts,metrics.ts,alerts.ts,health.ts,metrics-alerts.spec.ts}`, `apps/api/src/{app.module.ts,main.ts,auth/mount.ts}`, `apps/api/src/observability/{index.ts,health.controller.ts,operator.guard.ts,ops.controller.ts}`, `apps/worker/src/{worker.module.ts,observability-probe.ts}`, `tests/{unit,security,integration}/s00-16-*.spec.ts`, `poc-results/S00-16/{agy-review.md,report.md,pr-summary.md,environment.json,metrics.json,results-P07.6.json,results-P07.7.json,results-P07.8.json,results-P10.4.json,results-P10.7.json}`.
  - Connected callers & contracts audited beyond diff: `packages/observability/src/{logger.ts,tracing.ts}`, `packages/security/src/{index.ts,errors.ts,ports.ts,redaction.ts}`, `packages/database/src/{schema.ts,rls.ts,roles.ts}`, `packages/contracts/src/{errors.ts,forms.ts,orchestration.ts,notifications.ts}`, `apps/api/src/auth/{better-auth.ts,guard.ts,safe-error.filter.ts,controller.ts}`, `apps/mobile/lib/core/contracts/mobile_contracts.dart`, `apps/mobile/lib/core/notifications/notification_recovery_service.dart`, `apps/mobile/test/goldens/p10_7_golden_test.dart`, `tests/fixtures/mobile/contracts_fixtures.json`, `evals/agent/run-eval.ts`, `scripts/check-affected.mjs`, `tools/{validate_evidence.mjs,validate_handoff.py}`.
- **Overall Verdict:** **`APPROVED FOR EVIDENCE PACKAGING & PHASE 8 LOCAL CHECKPOINT (Round 2)`** — All 4 Round 1 findings (`IR-S16-01`..`IR-S16-04`) are **`RESOLVED`** (`0` unresolved blocking issues), strict file ownership and `B-22` Option A boundaries (`0` new external npm deps, `paidProviderCalls: 0`, `decision: "PENDING"`) are honored, and the full uninterrupted sequential verification suite (`task-270`) passed with exit code `0` and `0` leftover Docker test containers.

---

## Round 1 Findings & Round 2 Resolution Ledger (`ponytail-review` order)

### `IR-S16-01` — `HIGH` — Correctness (`P07.6`: Stale Prometheus Alert Gauge Leak, Dead-Worker Heartbeat Blindspot, & Unwired Shared `METRICS_REGISTRY` / Production Readiness)
- **Round 1 reproduction & impact:**
  1. In `2458154`, `AlertEvaluation.severity` mutated between `'critical'`/`'warning'` (triggered) and `'ok'` (cleared), and `WorkerObservabilityProbe.collectSnapshot()` (`apps/worker/src/observability-probe.ts:198`) passed `severity: alert.severity` into `azync_alerts_active` labels — so clearing an alert created a second `{severity="ok"} 0` series while leaving `{severity="critical"} 1` permanently stuck at `1`.
  2. When `heartbeatAgeSec === null` (`0` heartbeats ever recorded) while work was queued/running (`queuedJobs > 0 || runningJobs > 0 || outboxPending > 0`), `evaluateWorkerHealthAlerts` (`packages/observability/src/alerts.ts:57-68`) evaluated `worker_heartbeat_stale` as `'ok'` and exported `azync_worker_heartbeat_age_seconds 0` (`0s` fresh).
  3. `AppModule` / `apps/api/src/main.ts` did not register a shared default `METRICS_REGISTRY`, causing `HealthController` increments to drop while `OpsController` used a separate private registry; `HealthController.ready()` also lacked a query timeout and allowed `database === 'not_configured'` in `NODE_ENV === 'production'`.
- **Smallest requested fix:** Add fixed `ruleSeverity: 'warning' | 'critical'` to `AlertEvaluation` for stable gauge labels; trigger `worker_heartbeat_stale` on `heartbeatAgeSec === null && hasPendingWork` and emit `-1` when `null`; provide a shared `METRICS_REGISTRY` singleton in `AppModule` / `AppModule.forRoot` / `apps/api/src/main.ts` (plus optional `OTEL_EXPORTER_OTLP_ENDPOINT` runtime shutdown); bound `SELECT 1` to `3000ms` and fail closed (`503`) in production if DB is unconfigured.
- **Round 2 verification (`3be3722`):** **`RESOLVED`** — Verified in [alerts.ts](../../packages/observability/src/alerts.ts#L44-L75), [observability-probe.ts](../../apps/worker/src/observability-probe.ts#L181-L200), [app.module.ts](../../apps/api/src/app.module.ts#L59-L70), [main.ts](../../apps/api/src/main.ts#L20-L73), and [health.controller.ts](../../apps/api/src/observability/health.controller.ts#L19-L89), with live `1 -> 0` gauge overwrite and `/health/*` shared-registry exposition proven in [s00-16-observability-acceptance.spec.ts](../../tests/integration/s00-16-observability-acceptance.spec.ts#L257-L303).

### `IR-S16-02` — `HIGH` — Safety & Mandatory Audit (`P07.5`, `P07.6`, `LV-22`: `23503` FK Crash on Purged/Unknown Account Lookup, Unaudited `403` Ops Access, & Raw `x-request-id`)
- **Round 1 reproduction & impact:**
  1. `audit_events.account_id` enforces `REFERENCES accounts(id)` ([schema.ts](../../packages/database/src/schema.ts#L74)). Passing `accountId: targetAccountId ?? null` directly to `executeWithMandatoryAudit` in `OpsController.getDiagnostics` threw PostgreSQL FK error `23503` (`500 AUDIT_FAILED`, rolling back the audit write) whenever an operator queried `/ops/diagnostics?accountId=acct_deleted_or_unknown` (such as an `S00-15` purged account).
  2. `OperatorRoleGuard` rejected non-operator authenticated callers (`403 FORBIDDEN`) without recording a mandatory `denied` audit trail, and `x-request-id` was stored without length/character validation.
- **Smallest requested fix:** Check `accounts` existence before `executeWithMandatoryAudit` (setting `accountId: auditAccountId` while preserving `targetAccountIdMasked` + `targetAccountExists` in `maskedPayload`); validate `x-request-id` against `/^[a-zA-Z0-9._:-]{1,128}$/`; make `OperatorRoleGuard.canActivate` async to persist `ops.access_denied` (`outcome: 'denied'`) when `AUDIT_REPO` is configured.
- **Round 2 verification (`3be3722`):** **`RESOLVED`** — Verified in [operator.guard.ts](../../apps/api/src/observability/operator.guard.ts#L6-L54) and [ops.controller.ts](../../apps/api/src/observability/ops.controller.ts#L96-L138), and proven end-to-end against Testcontainers `postgres:18.7` in [s00-16-observability-acceptance.spec.ts](../../tests/integration/s00-16-observability-acceptance.spec.ts#L238-L339).

### `IR-S16-03` — `MEDIUM` — Scale, Prometheus Exposition Spec & Lean (`ops.controller.ts` & `metrics.ts`)
- **Round 1 reproduction & impact:** `OpsController.getDiagnostics` opened up to 6 separate DB/RLS transactions per tenant lookup; `LowCardinalityMetricsRegistry` allowed registering the same metric name in both `metrics` (counter/gauge) and `histograms` (emitting conflicting `# TYPE` headers); and gauge metrics used counter-reserved `_total` suffixes.
- **Smallest requested fix:** Consolidate tenant-scoped `auditEvents`, `usageEvents`, `jobRuns`, `notificationDeliveries`, and aggregate queries into a single `withAccountRls` transaction; add cross-map name collision checks in `metrics.ts`; drop `_total` from gauge names.
- **Round 2 verification (`3be3722`):** **`RESOLVED`** — Verified in [ops.controller.ts](../../apps/api/src/observability/ops.controller.ts#L68-L78) and [:280-327](../../apps/api/src/observability/ops.controller.ts#L280-L327), [metrics.ts](../../packages/observability/src/metrics.ts#L80-L82) and [:149-152](../../apps/api/src/metrics.ts#L149-L152), and [metrics-alerts.spec.ts](../../packages/observability/src/metrics-alerts.spec.ts#L41-L46).

### `IR-S16-04` — `MEDIUM` — Risky-Code Tests & `P10.4` Cross-Runtime Contract Drift Coverage
- **Round 1 reproduction & impact:** `tests/unit/s00-16-observability-acceptance.spec.ts` loaded `fixtures.validFormSchema` without asserting it (missing the mobile-only field-type alias drift `question`/`single_choice`/`multi_choice`/`confirm` vs strict server `FORM_FIELD_TYPES`) and did not inspect `notification_recovery_service.dart` or HTTP `/health/ready -> 503`.
- **Smallest requested fix:** Assert raw `fixtures.validFormSchema` alias drift detection + mapped canonical `FORM_FIELD_TYPES` pass, `ADAPTIVE_FORM_ACTIONS` <-> Dart `AdaptiveFormAction` parity, `notification_recovery_service.dart` deep-link route allowlist + `RestRecoveryDeltaResponseSchema` keys parity, and HTTP `/health/ready -> 503` on DB failure.
- **Round 2 verification (`3be3722`):** **`RESOLVED`** — Verified in [s00-16-observability-acceptance.spec.ts (unit)](../../tests/unit/s00-16-observability-acceptance.spec.ts#L189-L236) and [s00-16-ops-boundary.spec.ts (security)](../../tests/security/s00-16-ops-boundary.spec.ts#L113-L132).

---

## Independent Verification Commands Executed on Final Commit `3be3722` (`task-270`)

| Command (in `swarm-verifier-2-c5d0d2ca`, detached at `3be37229d8a39e3a33c15d0910469b8af18d8518`) | Exit Code | Observed Result |
|---|---|---|
| `pnpm check:ts` | `0` | 9 workspace package builds + 11/11 `tsc --noEmit` + `tests/tsconfig.json` clean |
| `pnpm lint` | `0` | `eslint .` (`0` errors, `0` warnings) |
| `pnpm -r --workspace-concurrency=1 test:unit` | `0` | `11/11` workspace projects (`14/14` files, **`54/54` tests passed**, incl. `@azync/observability` `2` files / `5` tests) |
| `pnpm exec vitest run tests/unit --fileParallelism=false` | `0` | **`13/13` files, `51/51` tests passed** in `39.91s` (`s00-16-observability-acceptance.spec.ts` `6/6`) |
| `pnpm build:ts` & `node --test --test-concurrency=1 tools/smoke-built.mjs` | `0` | **`4/4` compiled ESM worker & API smoke tests passed** in `29550.42ms` |
| `pnpm exec vitest run tests/security` | `0` | **`12/12` files, `50/50` tests passed** in `13.34s` (`s00-16-ops-boundary.spec.ts` `4/4`) |
| `pnpm exec vitest run tests/integration --fileParallelism=false` | `0` | **`12/12` files, `54/54` tests passed** in `418.89s` (`s00-10` `2/2`, `s00-15` `3/3`, `s00-05` `10/10`, `s00-13` `7/7`, `s00-08` `5/5`, `s00-06` `7/7`, `s00-11` `5/5`, `s00-04` `5/5`, **`s00-16-observability-acceptance.spec.ts` `2/2` in `10611ms`**, `s00-09` `3/3`, `s00-07` `1/1`, `pg-testcontainers` `4/4`) |
| `pnpm eval:agent` | `0` | **`18/18` passed** (`deterministicGatePassed: true`, `devCount: 10`, `heldOutCount: 8`, `paidProviderCalls: 0`, `seed: 20261204`) |
| `pnpm poc:validate` | `0` | `PASS: validated 16 PoC bundle(s) (83 results files) with 0 schema/link/secret errors.` |
| `python tools/validate_handoff.py` | `0` | `PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.` |
| `git diff --check bee1c02 3be37229d8a39e3a33c15d0910469b8af18d8518` | `0` | Clean whitespace across all `27` changed files |
| `docker ps -a` | `0` | `0` leftover test containers (`buildx_buildkit_default` only) |

---

## Lean, Scope & Unchecked / Downstream Limits
- **Lean & Boundary Check (`B-22` Option A):** `0` new external npm dependencies (`package.json` and `pnpm-lock.yaml` untouched), `paidProviderCalls = 0`, all `poc-results/S00-16/results-*.json` keep `decision: "PENDING"`, and forbidden parallel paths (`infra/`, `.github/workflows/`, `apps/mobile/`, `docs/poc/gate-register.json`, `docs/sprints/sprint-00/`, `docs/execution/`) remain completely untouched.
- **Not checked / Explicitly Downstream:**
  1. `O-11` external Prometheus/Grafana SaaS scraping, external OTLP collector deployment, and live paging/alert routing remain `PENDING` downstream owner decisions.
  2. Global cross-tenant `job_runs`/`notification_deliveries` queries without `accountId` under `api_runtime`/`worker_runtime` (`NOBYPASSRLS`) intentionally return `0` rows under `S00-15` `FORCE ROW LEVEL SECURITY` (tenant-scoped diagnostics query via `withAccountRls`).
  3. Flutter `flutter test` was not re-invoked in `S00-16` because `apps/mobile/` was untouched (`S00-12`/`S00-13` `37/37` host + BlueStacks `1/1` device evidence reused; `S00-16` unit suite verifies TS <-> Dart source/fixture parity and OS-keyed golden PNG headers).
  4. Full product E2E acceptance suites (`E2E-01`..`E2E-10`, `LV-15` tracker) remain `NOT_RUN` until Sprint 01+ product slices exist.

## Exact Next Action
Merge/cherry-pick `poc-results/S00-16/agent-review.md` (`review/s00-16`) onto `feat/s00-16-observability-acceptance`, synchronize `gate-register.json`, `docs/sprints/sprint-00/*`, and `docs/execution/*` via `@docs-sync-2` once `S00-17` Round 2 also passes (`decision: "PENDING"`), and present PR-ready checkpoint to the human owner for Phase 9 acceptance.
