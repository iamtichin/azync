# S00-01 foundation report — 2026-11-30

- **Execution:** PARTIAL. **Technical result:** local bootstrap and TS gates pass; Android integration and other operating systems remain unverified. **Owner decision:** PENDING. This is not an accepted PoC.
- **Source commit:** `99c2c03eeb49f4479d36e61bf9503bcf6174dca1` on `chore/s00-01-foundation`. No push, PR, merge, deployment, schema, credentials, or provider call.
- **Scope and plan:** Pin the tested host toolchain; add pnpm workspace with minimal Nest API and worker; add Android-only Flutter SDK scaffold; prove Nest DI, ESM, builds, widget and device harness. Keep Step 07, database, CI, product features and production decisions out of scope.
- **Prerequisite:** initial docs commit `c0e9146`; no prior runtime tests. O-02 toolchain decision remains pending owner approval. Source criteria: `docs/poc/GATES.md`, `docs/SOURCE_MAP.md` Page08 P09/P10 sections.
- **Fixture:** synthetic strings `api`, `worker`, `Azync`; no random seed or private data. Test SHA-256: API `DD7CE89A1659C77E0A10AEAAC871EAD9666C7DD0AE6B8E67F6C85049024AEB97`, worker `6A1F7CB9814460795614C86FBF7B1501232B3C23B8C0866093DB949B8BD11373`, Flutter widget `4DB2BECE21C34C1ACDBCDFDEFB304F3A94526D19714A16A7C0B1D6222DAF5954`, Flutter integration `5B7F0C00A6D665547BC9CDB991A57414865DB2C47044593DB559B094BC8A5645`.
- **Budget and rights:** local package downloads only; no paid or live provider scope. Exact cross-platform device matrix and CI budget remain owner decisions.

## Candidate versions and compatibility evidence

| Component | Tested candidate / status | Basis |
|---|---|---|
| Node / pnpm | 24.18.0 LTS / 11.7.0, pinned in root manifests | Windows host and frozen lockfile; [Node release](https://nodejs.org/en/blog/release/v24.18.0) |
| Nest / TypeScript / Vitest | Nest 12.6.3, TypeScript 6.0.3, Vitest 5.1.2, exact package versions | Local DI, ESM, typecheck, build and runtime smoke; [Nest requirements](https://docs.nestjs.com/first-steps), [Nest ESM and Vitest guidance](https://docs.nestjs.com/migration-guide), [Vitest Node floor](https://vitest.dev/guide/migration/) |
| Flutter / Dart | Flutter stable 3.47.7 / Dart 3.13.5; Flutter SDK revision recorded in `.metadata`, Dart packages in `pubspec.lock` | Windows host; [Flutter CLI](https://docs.flutter.dev/reference/flutter-cli) |
| Android | SDK 36.1, JDK 17.0.20, AGP 9.1.0, Gradle 9.3.1 | Debug APK built in original checkout and fresh clone |
| PostgreSQL | 18.7 supported-major candidate **only**, no package/image pin or runtime proof | [PostgreSQL support policy](https://www.postgresql.org/support/versioning/); Docker engine unavailable. S00-02 must test and propose exact image/driver versions. PostgreSQL 19.0 is also supported but newly released. |

Vitest worked for this harness, so no Jest fallback is proposed now. These are tested candidates, not O-02 or production approval.

## Reproduction and actual results

Host: Windows 11 25H2 x64 (`10.0.26200`), Node 24.18.0, pnpm 11.7.0, Flutter 3.47.7, Dart 3.13.5. `flutter doctor -v` reported no issues; Docker client 29.9.3 and Compose 5.7.0 are installed but the Linux engine pipe was unavailable. Android API 36 emulator `emulator-5554` booted, but its debug service connection was unreliable.

From source commit, a **local clean clone** was created with `git clone --local --no-hardlinks --branch chore/s00-01-foundation . .tmp/s00-01-fresh`. The clone stayed clean after checks; this does not prove a remote clone or CI/Linux build.

| Criterion | Command / expected | Actual | Result |
|---|---|---|---|
| P09.1 fresh Windows bootstrap | `pnpm setup` in local clean clone; frozen pnpm install and Flutter pub get succeed | Exit 0; 135 pnpm packages installed; Flutter dependencies resolved | PASS, local only |
| P10.1 TS type and runtime | `pnpm check`, `pnpm test:unit`, `pnpm build:ts`; real Nest injection, absent-provider rejection, ESM build | Exit 0; 3/3 TS tests; both typechecks/builds; compiled API HTTP smoke returned `200 api`; compiled decorator metadata matched injected classes; worker application context started | PASS |
| P10.3 Flutter widget / analyze | `pnpm test:mobile`, `pnpm check` | Exit 0; 1/1 widget test; analyzer found no issues | PASS |
| P10.3 Android debug artifact | `pnpm mobile:build:debug` in original and local clean clone | Exit 0; APK built. Fresh-clone APK SHA-256 `4895F9ED3DF4DE08B06F12088BBA53397993E142FF5C424DA19B28072701A2A0` | PASS, x64 host |
| P10.3 Android integration | `flutter test integration_test/app_test.dart -d emulator-5554`; test reaches app and asserts `Azync` | First run: `WebSocketChannelException: HttpException: Connection closed before full header was received` on local debug WebSocket. One retry built/installed but stalled; manually stopped. Direct `flutter run --debug` also stalled after install; DTD hot reload reported no active app. | FAIL / needs host investigation |
| P09.2 Windows x64 | Above local clone and APK checks | Executed on Windows x64 | PASS for this host |
| P09.2 macOS ARM64 / Linux AMD64 | Same bootstrap, tests, builds on target hosts | No host/CI run | NOT_RUN |
| S00-01 docs integrity | `python tools/validate_handoff.py` after status update | Exit 0; 22 task cards, acyclic graph, 92 gate records, 22 LV mappings | PASS, structural only |

The first planned red tests failed because Nest modules were absent and the generated Flutter screen showed `Hello World!` rather than `Azync`; both passed after implementation. The first `flutter pub add` form failed because PowerShell passed `sdk:flutter` as an unknown source; the equivalent documented `pubspec.yaml` SDK dependency resolved with `flutter pub get`. An initial compiled-metadata smoke command ran from the workspace root and could not resolve `reflect-metadata` under pnpm's strict layout; running from each app directory passed. The first Android build warned about SDK XML version 4 versus parser version 3, then built successfully. No assertions, fixtures, or checks were weakened.

## Gate mapping, limits, and review

P09.1 and P10.1 execution is complete locally, pending owner decision. P09.2 and P10.3 are partial. The Android failure does not prove an app defect or a healthy device harness; the test never reached its assertion. No meaningful mobile unit logic exists yet, so only widget and device harness tests were added. The worker starts a Nest application context and has no queue or scheduled work yet. No macOS ARM64, Linux AMD64, CI, PostgreSQL, Docker runtime, or production build was run. The Flutter SDK is recorded as a candidate rather than managed by a cross-platform version manager. Debug APK is unsigned for production use; generated debug-key signing of release builds was removed.

**Recommendation:** owner reviews this branch and O-02 candidate versions. Keep S00-01 unaccepted until the Android integration connection is diagnosed or an explicitly reviewed alternative is accepted, and required platform checks are run. S00-02 and S00-03 remain blocked by S00-01 acceptance. Rollback is a revert of the S00-01 branch commits; no data migration or service state exists. Human acceptance/date: **PENDING**.
