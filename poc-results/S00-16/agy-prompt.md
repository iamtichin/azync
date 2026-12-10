# Delegation Brief — `S00-16` (`Observability, integrated acceptance and quality`)

> **STATUS: PENDING (`B-22` OPEN)** — Prepared for parallel execution in isolated worktree `D:\azync-s00-16` (`feat/s00-16-observability-acceptance`) after `PR #49` (`chore/s00-13-acceptance`) merges and owner closes `B-22`.

## Parallel Boundary (STRICT — Zero Overlap with `S00-17`)
- **Owned paths:** `packages/observability/`, `apps/api/src/` (health/readiness/metrics/ops routes), `apps/worker/src/` (heartbeat/queue lag probes), `tests/{unit,security,integration}/s00-16-*.spec.ts`, `poc-results/S00-16/`.
- **Forbidden paths (owned by `S00-17` or merged at closure):** `infra/`, `.github/workflows/`, `pnpm-lock.yaml` (if `0` external deps option chosen), `poc-results/S00-17/`.

## Planned Scope (`P07.6`, `P07.7`, `P07.8`, `P10.4`, `P10.7`)
1. **Liveness, Readiness, & Masked Ops (`P07.6`, `P07.8`):**
   - Separate `/health/live` (process liveness) vs `/health/ready` (`postgres`/runtime readiness, explicitly **not** failed by optional external sink outage).
   - Worker heartbeat + queue lag / dead-letter alert thresholds (`pg-boss` `job_runs` + `notification_deliveries` outbox), bounded telemetry outage ring-buffer/circuit tests (`P07.8` — sink failure degrades telemetry cleanly without crashing API/worker).
   - Protected low-cardinality metrics & masked ops diagnostic lookup (strict operator role/guard check, zero raw tokens/PII/secrets; fail-closed on unauthorized caller).
2. **Integrated Quality, Contract Drift, & LV Traceability (`P07.7`, `P10.4`, `P10.7`):**
   - Automated runtime + Dart contract drift check verifying `@azync/contracts` schemas against `tests/fixtures/mobile/contracts_fixtures.json` & mobile decoders (`P10.4`), plus golden/visual baseline integrity check (`P10.7` reuse + LV-01..LV-22 traceability reconciliation covering executed PoCs only).
   - Reuse `pnpm eval:agent` (`P07.7`, `18/18`) and `S00-04`/`S00-08`/`S00-10`/`S00-13`/`S00-15` evidence cleanly (`paidProviderCalls: 0`, `0` new external npm deps pending `B-22`).
3. **Verification Gates:**
   - Run `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:security`, `pnpm exec vitest run tests/integration --fileParallelism=false` (serialized on 15.4 GB RAM against `S00-17` Docker jobs), `pnpm eval:agent`, `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and confirm `docker ps -a` leaves `0` test containers.
   - Keep all `poc-results/S00-16/results-*.json` at `decision: "PENDING"` and `O-11` external APM/Prometheus/Grafana rollout explicitly noted in limitations.
