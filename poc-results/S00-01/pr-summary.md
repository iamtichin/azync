## Task ID / scope
S00-01 — Monorepo and toolchain bootstrap. Branch `chore/s00-01-foundation`; local commits only (tested implementation `d1550c6` plus evidence/doc updates).

## Linked requirements and gates
P09.1 (`COMPLETE`), P09.2 (`COMPLETE`), P10.1 (`COMPLETE`), P10.3 (`COMPLETE`). All PoC gate decisions and `S00-01` acceptance remain `PENDING` (`O-02` dev/synthetic versions `ACCEPTED` 2026-12-01 with explicit exclusions; not gate or task acceptance). S00-01 is in `REVIEW`.

## Changes and rationale
- Initial bootstrap (`99c2c03`, `885b1bc`): pinned Node/pnpm and exact TS/Nest/Vitest dependencies, scaffolded minimal Nest API/worker and Android-only Flutter SDK harnesses, added root scripts and lockfiles.
- Review remediation (`d1550c6`): removed explicit `@Inject` in favor of implicit NestJS constructor DI with `design:paramtypes` assertions, added Express Supertest HTTP test and worker negative DI test, added `clean-dist.mjs` and `pnpm test:smoke` (`tools/smoke-built.mjs`, `apps/api/smoke-built.mjs`) with configurable `PORT` and shutdown hooks, relaxed `engines.node` to `>=24.18.0 <25` (keeping `.node-version` at `24.18.0`), reduced Android Gradle JVM heap to `-Xmx2G -XX:MaxMetaspaceSize=1G`, and set Android app label to `Azync`.
- Takeover completion: fixed `docs/poc/gate-register.json` formatting for `P09.1` (`PARTIAL`), documented `test:smoke` in `docs/engineering/CONVENTIONS.md`, updated `poc-results/S00-01/metrics.json`, `report.md`, and `pr-summary.md` to align with `d1550c6` and `docs/poc/EVIDENCE.md`.

- `S00-01` closure (`2026-12-01`):
  - Reconciled `IR-06`/`IR-07` wording and checklist, recorded owner's LDPlayer 9 selection and permanent macOS removal (`NOT_APPLICABLE_WITH_REASON`).
  - Pinned Flutter `3.47.7` in `apps/mobile/pubspec.yaml` (`environment.flutter: "3.47.7"`) and added `tools/check-flutter-version.mjs` wired into `pnpm setup` and `pnpm check` (positive `3.47.7` PASS, negative `3.24.0` FAIL exit `1`).
  - Verified Linux AMD64 (`node:24.18.0-bookworm-slim`) frozen install (`155` packages), `check:ts`, `test:unit` (`3/3` API, `2/2` Worker), and `test:smoke` (`4/4` after fixing POSIX `SIGINT` expectation in `tools/smoke-built.mjs:74`).
  - Verified PostgreSQL `18.7` (`postgres:18.7`) server version, TCP readiness, `ROLLBACK` (`0` rows), and `COMMIT` (`1` row) in an isolated synthetic container (`pg`/Drizzle drivers deferred to `S00-02`).
- Owner follow-up (`2026-12-01`): excluded API 36 quick-boot from active S00-01 scope; verified Linux AMD64 Flutter 3.47.7 analyze, widget `1/1`, Android debug APK build (`540.0s`); verified candidate `pg@8.23.1` + `drizzle-orm@0.45.4` runtime smoke `2/2` against synthetic PostgreSQL 18.7. No product package or lockfile changes.
- Owner-readiness reconciliation (`2026-12-01`): updated `metrics.json` `sha256.flutterLock` to the `8bf3aa8`/HEAD digest `FCF55A71E3970811F05607AC65466ECD05675E85759394C0E20E226F4CCA2AA5` (documenting the historical `d1550c6` digest `9D47C1BDFB2F21E34194A3B2B3157A218368928114E65951F73DE6A0E6F50F83` before `bb4cb34` pinned `sdks.flutter: "3.47.7"`), and reconciled `P09.1` execution to `COMPLETE` (`decision: PENDING`) under its `S00-01` clean bootstrap/pinned tooling scope (`S00-02`/`P10.2` and `S00-03`/`P09.6` remain downstream scope).
- Independent owner-readiness re-review (`2026-12-01`): closed `IR-11`..`IR-18`; current-HEAD clean Windows clone passed frozen pnpm install (156 packages) and Flutter pub get with a clean Git tree, while fresh Windows checks and synthetic PostgreSQL/Drizzle smoke passed. Extra Linux Flutter rerun stopped during image download before Flutter commands; two earlier Linux APK builds remain the Linux evidence. First concurrent Worker DI unit-test timeout remains disclosed; the isolated rerun passed 5/5. No agent accepted any gate or changed S00-01 to `DONE`.

## Tests actually executed
On `d1550c6` and `2026-12-01` closure checks (Windows 11 x64, LDPlayer 9 API 28 x64, and isolated Linux AMD64 / PostgreSQL `18.7` Docker containers):
- `python tools/validate_handoff.py`: PASS (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings).
- `pnpm mobile:check-version`: PASS (`3.47.7` positive, exit `0`; `3.24.0` negative shim rejected, exit `1`).
- `pnpm check` (`check:ts` + `mobile:check-version` + `mobile:analyze`): PASS (`apps/api`, `apps/worker`, `No issues found!`).
- `pnpm test:unit`: PASS (API `3/3`, Worker `2/2`, on both Windows x64 and Linux AMD64).
- `pnpm test:smoke`: PASS (`4/4` compiled ESM TAP tests on both Windows x64 and Linux AMD64 after `tools/smoke-built.mjs:74` fix).
- `pnpm test:mobile`: PASS (`1/1` widget test).
- `pnpm mobile:build:debug`: PASS (`35.0s` during takeover; `75.0s` during cold-boot integration run).
- `flutter test integration_test/app_test.dart -d emulator-5554 --no-pub --reporter=expanded`: PASS (`1/1` on cold-boot API 36 emulator and `1/1` twice on LDPlayer 9 API 28 x64); prior quick-boot API 36 runs stalled (cause `NOT_VERIFIED`).
- `postgres:18.7` synthetic container check: PASS (version, TCP readiness, `ROLLBACK`, `COMMIT`).
- Linux AMD64 Flutter image: `flutter pub get`, `flutter analyze`, `flutter test` (`1/1`), `flutter build apk --debug` (`540.0s`) PASS; first `sh -lc` invocation failed before checks due container PATH reset, then `sh -c` passed. [Log](logs/linux-amd64-flutter-android-redacted.txt).
- Candidate `pg@8.23.1` / `drizzle-orm@0.45.4`: runtime smoke PASS `2/2` (connect, rollback zero rows, commit one typed row). [Log](logs/pg-drizzle-smoke-redacted.txt).

## Evidence / limitations / decisions
See [report.md](report.md), [environment.json](environment.json), [metrics.json](metrics.json), [results.json](results.json), [results-P09.2.json](results-P09.2.json), [results-P10.1.json](results-P10.1.json), [results-P10.3.json](results-P10.3.json), and `poc-results/S00-01/logs/`.
- `P09.2` macOS ARM64 is `NOT_APPLICABLE_WITH_REASON` (permanently removed by owner); Linux AMD64 Node and Flutter/Android build checks passed. Real GitHub CI and Linux device runtime remain `S00-03` scope.
- PostgreSQL `18.7` and `pg@8.23.1`/`drizzle-orm@0.45.4` runtime smoke passed; `O-02` exact tested dev/synthetic versions are `ACCEPTED` (`2026-12-01`) with explicit exclusions (no Drizzle Kit migration validation, no production DB/auth/SSL/roles/persistence approval, no real CI approval, no Step 07 mobile architecture approval). Drizzle Kit migrations/roles remain `S00-02`.
- Quick-boot API 36 emulator stall cause remains historical `NOT_VERIFIED` evidence, excluded from active S00-01 acceptance scope by owner; LDPlayer 9 is selected for Windows Android development/testing.
- `S00-02` and `S00-03` remain blocked until owner accepts `S00-01` (or an explicit exception).

## Security / data / rollback
Synthetic labels only (`api`, `worker`, `Azync`). The pg/Drizzle smoke created one table only inside a disposable synthetic DB container; no application schema, migration, real credentials, profiles, production access, or deployment. Revert the `chore/s00-01-foundation` commits to roll back; no persistent data state exists. Do not merge or proceed to dependent work without owner review.
