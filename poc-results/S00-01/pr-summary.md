## Task ID / scope
S00-01 — Monorepo and toolchain bootstrap. Branch `chore/s00-01-foundation`; local commits only (tested implementation `d1550c6` plus evidence/doc updates).

## Linked requirements and gates
P09.1 (`PARTIAL`), P09.2 (`PARTIAL`), P10.1 (`COMPLETE` locally), P10.3 (`PARTIAL`). `O-02` and `S00-01` acceptance remain `PENDING`. S00-01 is in `REVIEW`, not accepted.

## Changes and rationale
- Initial bootstrap (`99c2c03`, `885b1bc`): pinned Node/pnpm and exact TS/Nest/Vitest dependencies, scaffolded minimal Nest API/worker and Android-only Flutter SDK harnesses, added root scripts and lockfiles.
- Review remediation (`d1550c6`): removed explicit `@Inject` in favor of implicit NestJS constructor DI with `design:paramtypes` assertions, added Express Supertest HTTP test and worker negative DI test, added `clean-dist.mjs` and `pnpm test:smoke` (`tools/smoke-built.mjs`, `apps/api/smoke-built.mjs`) with configurable `PORT` and shutdown hooks, relaxed `engines.node` to `>=24.18.0 <25` (keeping `.node-version` at `24.18.0`), reduced Android Gradle JVM heap to `-Xmx2G -XX:MaxMetaspaceSize=1G`, and set Android app label to `Azync`.
- Takeover completion: fixed `docs/poc/gate-register.json` formatting for `P09.1` (`PARTIAL`), documented `test:smoke` in `docs/engineering/CONVENTIONS.md`, updated `poc-results/S00-01/metrics.json`, `report.md`, and `pr-summary.md` to align with `d1550c6` and `docs/poc/EVIDENCE.md`.

## Tests actually executed
On `d1550c6` (local clean clone + takeover validation on Windows 11 x64):
- `python tools/validate_handoff.py`: PASS (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings).
- `pnpm check:ts` (`tsc --noEmit`): PASS (`apps/api`, `apps/worker`).
- `pnpm test:unit`: PASS (API `3/3`, Worker `2/2`, including `design:paramtypes` and Express `GET /`).
- `pnpm test:smoke`: PASS (`4/4` compiled ESM TAP tests).
- `pnpm mobile:analyze` and `pnpm test:mobile`: PASS (`No issues found!`, `1/1` widget test).
- `pnpm mobile:build:debug`: PASS (`35.0s` during takeover; `75.0s` during cold-boot integration run).
- `flutter test integration_test/app_test.dart -d emulator-5554 --no-pub --reporter=expanded`: PASS (`1/1`) after cold-booting `emulator-5554` (`-no-snapshot-load -no-snapshot-save -no-window`); prior quick-boot attempts failed/stalled on ADB/WebSocket transport (see `logs/android-diagnostics-redacted.txt`).

## Evidence / limitations / decisions
See [report.md](report.md), [environment.json](environment.json), [metrics.json](metrics.json), [results.json](results.json), [results-P09.2.json](results-P09.2.json), [results-P10.1.json](results-P10.1.json), [results-P10.3.json](results-P10.3.json), and `poc-results/S00-01/logs/`.
- `P09.2` Linux AMD64 and macOS ARM64 remain `NOT_RUN`.
- PostgreSQL `18.7` and Docker runtime could not be verified (`docker_engine` pipe unavailable); deferred to `S00-02` (`O-02` pending).
- Quick-boot Android emulator transport stall was not root-caused; only one cold-boot run succeeded.
- `S00-02` and `S00-03` remain blocked until owner accepts `S00-01` (or an explicit exception).

## Security / data / rollback
Synthetic labels only (`api`, `worker`, `Azync`). No schema, migration, credentials, secrets, real profiles, production access, or deployment. Revert the `chore/s00-01-foundation` commits to roll back; no data state exists. Do not merge or proceed to dependent work without owner review.
