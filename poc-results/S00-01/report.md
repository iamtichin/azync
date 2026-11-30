# S00-01 foundation report — 2026-11-30

- **Execution:** PARTIAL (`P10.1` COMPLETE; `P09.1`, `P09.2`, and `P10.3` PARTIAL).
- **Decision:** PENDING. Owner acceptance is required; this is not an accepted PoC.
- **Hypothesis / scope:** Verify host tooling and primary docs; choose tested candidate versions (Node 24 LTS, Flutter stable, supported PostgreSQL candidate); scaffold minimal pnpm workspace Nest API/worker and Android-only Flutter SDK harness without Step 07 dependencies, database, CI, or product features; prove implicit Nest DI/decorator metadata, ESM builds/runtime lifecycle, widget test, and Android device harness.
- **Prerequisite evidence:** Initial docs commit `c0e9146`, initial foundation commit `99c2c03`, initial evidence commit `885b1bc` (preserved in `prior-report.md`), and independent review [S00-01-antigravity-review.md](S00-01-antigravity-review.md). Source criteria: `docs/poc/GATES.md`, `docs/sprints/sprint-00/tasks/S00-01.md`.
- **Commit SHA / artifact digest:** Tested implementation commit `d1550c6113e18c61c190f896315436c1653d5415` on `chore/s00-01-foundation` (follow-up evidence/doc commit contains no runtime code changes). SHA-256 digests:
  - `pnpm-lock.yaml`: `E9C4BA0BF00F0B8943D291D93A7C0DE79DBD77928DB41F0FCFC54387002E6C2D`
  - `apps/mobile/pubspec.lock`: `9D47C1BDFB2F21E34194A3B2B3157A218368928114E65951F73DE6A0E6F50F83`
  - `apps/api/src/app.spec.ts`: `B134328D04DE911B987296984FF1A8C184369E0DEC873587E89A2A1F082379E5`
  - `apps/worker/src/worker.spec.ts`: `BEA86D9957A07AFA82B7A3E53CCFB8CDBDFF6001FCDFB20C803C283AB4AC018F`
  - `apps/mobile/test/main_test.dart`: `4DB2BECE21C34C1ACDBCDFDEFB304F3A94526D19714A16A7C0B1D6222DAF5954`
  - `apps/mobile/integration_test/app_test.dart`: `5B7F0C00A6D665547BC9CDB991A57414865DB2C47044593DB559B094BC8A5645`
  - Fresh-clone `app-debug.apk` (`d1550c6`): `A8612556DC4159705BA20D29E26CED31A4583138F934716235E0E18D69A93DE3`
- **Environment / versions / architecture:** Windows 11 25H2 x64 (`10.0.26200`); Node `24.18.0` (`engines: >=24.18.0 <25`, `.node-version: 24.18.0`), pnpm `11.7.0`, Nest `12.6.3`, TypeScript `6.0.3`, Vitest `5.1.2`, Supertest `7.3.2`, Flutter `3.47.7` stable (`abaf9c5237`), Dart `3.13.5`, Android SDK `36.1.0`, JDK `17.0.20`, AGP `9.1.0`, Gradle `9.3.1` (`-Xmx2G -XX:MaxMetaspaceSize=1G -XX:ReservedCodeCacheSize=512m`), Android API 36 `x86_64` emulator (`emulator-5554`), Docker client `29.9.3` / Compose `5.7.0` (engine unavailable). Full fingerprint in [environment.json](environment.json).
- **Fixture version/hash/seed and rights:** Synthetic labels `api`, `worker`, `Azync` only; `seed: null`; no real user profiles, secrets, or external service rights required.
- **Approved budget / workload / thresholds:** `paidProviderCalls: 0`; local package downloads and local host/emulator execution only.

## Candidate versions and compatibility evidence

| Component | Tested candidate / status | Basis |
|---|---|---|
| Node / pnpm | Node `24.18.0` LTS (`.node-version` `24.18.0`, `engines` `>=24.18.0 <25`) / pnpm `11.7.0` (`packageManager` + `engine-strict=true`) | Windows x64 clean clone bootstrap (`156` pnpm packages) and runtime smoke |
| Nest / TypeScript / Vitest | Nest `12.6.3`, TypeScript `6.0.3`, Vitest `5.1.2`, Supertest `7.3.2`, `reflect-metadata` `0.2.2`, `rxjs` `7.8.2` | Implicit constructor DI (`design:paramtypes`), Express HTTP routing, compiled NodeNext ESM smoke |
| Flutter / Dart | Flutter `3.47.7` stable (`abaf9c5237`) / Dart `3.13.5`, `flutter_lints` `6.0.0`, locked in `pubspec.lock` | `flutter analyze`, widget test, debug APK build, and cold-boot API 36 integration run; Flutter SDK is not enforced across hosts by a version manager |
| Android | SDK `36.1.0`, JDK `17.0.20`, AGP `9.1.0`, Gradle `9.3.1`, `org.gradle.jvmargs=-Xmx2G -XX:MaxMetaspaceSize=1G` | `assembleDebug` in fresh clone (`d1550c6`), cold-boot emulator run (`75.0s`), and takeover re-check (`35.0s`) |
| PostgreSQL | `18.7` supported-major candidate **only** (no package/image pin or runtime proof) | Docker Linux engine pipe unavailable on host (`permission denied` / pipe unavailable); S00-02 must test and pin exact image/driver versions |

Vitest 5.1.2 passed implicit NestJS constructor DI (`design:paramtypes`), absent-provider rejection, and Express Supertest checks, so no Jest fallback is proposed.

## Commands and results

Evidence files: [results.json](results.json) (`P09.1`), [results-P09.2.json](results-P09.2.json), [results-P10.1.json](results-P10.1.json), [results-P10.3.json](results-P10.3.json), [metrics.json](metrics.json), [api-test-summary.xml](api-test-summary.xml), [worker-test-summary.xml](worker-test-summary.xml), [esm-smoke-summary.tap](esm-smoke-summary.tap), [flutter-widget-summary.jsonl](flutter-widget-summary.jsonl), and [logs/](logs/).

| Criterion ID | Expected | Actual | Result | Evidence path |
|---|---|---|---|---|
| `P09.1.windows_fresh_clone` | Frozen pnpm install and Flutter dependency resolution succeed from a clean local clone of `d1550c6` on Windows x64 | `pnpm setup` installed `156` pnpm packages and resolved Flutter dependencies; `pnpm check`, `pnpm test:unit`, `pnpm test:smoke`, `pnpm test:mobile`, and `pnpm mobile:build:debug` passed | PASS | [results.json](results.json), [metrics.json](metrics.json) |
| `P09.1.cross_host_pins` | Exact candidate toolchain is reproducible across target hosts with approved pins | Node/pnpm pinned; Flutter SDK is recorded rather than host-managed; PostgreSQL `18.7` and Linux CI remain unverified/unapproved (`O-02` pending) | BLOCKED | [results.json](results.json), `#remaining-blockers-and-owner-decisions` |
| `P09.2.windows_x64` | Bootstrap, typecheck, tests, compiled smoke, and Android debug APK succeed on Windows x64 | Executed on Windows 11 x64 (`d1550c6` local clean clone and takeover validation) | PASS | [results-P09.2.json](results-P09.2.json), [logs/android-cold-boot-redacted.txt](logs/android-cold-boot-redacted.txt) |
| `P09.2.linux_amd64` | Equivalent bootstrap and checks pass on Linux AMD64 | No Linux AMD64 host or active CI execution available | NOT_RUN | [results-P09.2.json](results-P09.2.json) |
| `P09.2.macos_arm64` | Equivalent bootstrap and checks pass on macOS ARM64 | No macOS ARM64 host execution available | NOT_RUN | [results-P09.2.json](results-P09.2.json) |
| `P10.1.implicit_di_metadata` | API and worker resolve constructor injection without `@Inject` and emit `design:paramtypes` metadata; absent providers reject | `pnpm test:unit` passed API `3/3` and worker `2/2`; `Reflect.getMetadata('design:paramtypes', ...)` matched `[AppService]` / `[WorkerService]` and absent-provider tests rejected | PASS | [results-P10.1.json](results-P10.1.json), [api-test-summary.xml](api-test-summary.xml), [worker-test-summary.xml](worker-test-summary.xml) |
| `P10.1.http_express` | Nest Express adapter serves `GET /` (`200`, `api`) and closes cleanly | Supertest integration test passed; `app.getHttpAdapter().getType()` was `'express'` and `app.close()` left `listening === false` | PASS | [results-P10.1.json](results-P10.1.json), [api-test-summary.xml](api-test-summary.xml) |
| `P10.1.compiled_esm_lifecycle` | Compiled `dist/` ESM artifacts start, support configured `PORT`, reject invalid `PORT`, and shut down cleanly | `pnpm test:smoke` (`node --test tools/smoke-built.mjs`) passed `4/4` TAP checks: worker exited `0` after `close()`, API closed Express and exited `0`, `GET /` returned `200 'api'` on dynamic port, invalid `PORT` exited non-zero. Windows child `SIGINT` exited with signal `SIGINT` | PASS | [results-P10.1.json](results-P10.1.json), [esm-smoke-summary.tap](esm-smoke-summary.tap) |
| `P10.3.flutter_analyze_widget` | `flutter analyze` and widget tests pass | `pnpm mobile:analyze` reported `No issues found!`; `pnpm test:mobile` passed `1/1` (`shows the bootstrap label`) | PASS | [results-P10.3.json](results-P10.3.json), [flutter-widget-summary.jsonl](flutter-widget-summary.jsonl) |
| `P10.3.android_debug_build` | Android debug APK builds with reduced Gradle JVM settings (`-Xmx2G -XX:MaxMetaspaceSize=1G`) | `assembleDebug` passed in cold-boot run (`75.0s`) and takeover `pnpm mobile:build:debug` (`35.0s`, exit `0`) | PASS | [results-P10.3.json](results-P10.3.json), [logs/android-cold-boot-redacted.txt](logs/android-cold-boot-redacted.txt) |
| `P10.3.android_integration` | On a supported Android device/emulator, `integration_test/app_test.dart` reaches `Azync` assertion and exits `0` | Cold-boot API 36 `x86_64` emulator (`-no-snapshot-load -no-snapshot-save -no-window`) passed `1/1` (`+1: All tests passed!`, exit `0`) both on `d1550c6` (`22s`) and in the `2026-12-01` remediation recheck (`18s`). Quick-boot (`default_boot` snapshot) consistently stalled in guest `adbd` transport after APK install and ADB forward (`tcp:60002 -> tcp:34291`). | PASS | [results-P10.3.json](results-P10.3.json), [logs/android-cold-boot-redacted.txt](logs/android-cold-boot-redacted.txt), [logs/android-device-redacted.txt](logs/android-device-redacted.txt), [logs/android-diagnostics-redacted.txt](logs/android-diagnostics-redacted.txt), [logs/android-quick-boot-repro-redacted.txt](logs/android-quick-boot-repro-redacted.txt) |
| `S00-01.docs_integrity` | Structural consistency of task cards, DAG, gate register, and LV mappings | `python tools/validate_handoff.py` exited `0` (`22 task cards, acyclic graph, 92 gate records, 22 LV mappings`) | PASS | `tools/validate_handoff.py` |

Takeover validation on `d1550c6` and the `2026-12-01` remediation round (`agy-review.md`) re-verified `python tools/validate_handoff.py`, `pnpm check:ts`, `pnpm test:unit` (API `3/3`, Worker `2/2`), `pnpm test:smoke` (`4/4` outside sandbox), `flutter --version`, `pnpm mobile:analyze`, `pnpm test:mobile` (`1/1`), and cold-boot API 36 emulator integration (`1/1` in `18s`). Note: Flutter/ADB/clean-dist commands on Windows require host access outside the standard terminal sandbox (`D:\flutter\bin\cache\lockfile`, `%USERPROFILE%\.android`, `rmSync` on `dist/`).

### LDPlayer local development check (2026-12-01)

LDPlayer `9.5.48.0` instance 0 (Android 9 / API 28, x64) was connected through local ADB as `emulator-5554`. `adb shell echo ping` succeeded, `flutter devices` identified a supported Android device, and `flutter test integration_test/app_test.dart -d emulator-5554 --no-pub --reporter=expanded` passed `1/1` on two runs (both exit `0`). After the test, the app package was absent; launching its activity returned `Error type 3`, not a Flutter crash trace. `flutter run -d emulator-5554 --no-pub` installed the normal app, which reopened after force-stop with `MainActivity` resumed and focused. This is additional `P10.3.android_integration` evidence, not a change to its `PARTIAL` execution or `PENDING` decision. See [redacted connectivity log](logs/ldplayer-connectivity-redacted.txt) and [Windows setup](../../SETUP.md#optional-windows-device-ldplayer-9).

LDPlayer's local ADB mode exposed TCP `5555` on `0.0.0.0` on this host. The owner enabled Windows Firewall; all profiles reported enabled, active Private/Public profiles reported `BlockInbound,AllowOutbound`, and no named inbound rule for this port or LDPlayer was found with `netsh`. A full effective firewall policy audit required administrator rights and was not run. The separate API 36 quick-boot stall remains open.

## Review finding resolution matrix

Against [S00-01-antigravity-review.md](S00-01-antigravity-review.md):

| Review item | Status | Supporting evidence |
|---|---|---|
| Confirmed #1: Android integration harness fails (`P10.3`) | `PARTIALLY_RESOLVED` | Cold-boot `emulator-5554` run passed (`logs/android-cold-boot-redacted.txt`, `logs/android-device-redacted.txt`), `analyze`/`test:mobile`/`mobile:build:debug` re-verified. Quick-boot transport stall root cause was not isolated (`logs/android-diagnostics-redacted.txt`), only one cold-boot run succeeded, and `P10.3` remains `PARTIAL` (shared with `S00-12`). |
| Confirmed #2: Nest implicit DI, HTTP routing, worker negative test, ESM smoke | `RESOLVED` | Removed `@Inject` in `apps/api/src/app.controller.ts` & `apps/worker/src/worker.probe.ts`; updated `app.spec.ts` (`3/3`) & `worker.spec.ts` (`2/2`); added `apps/api/smoke-built.mjs`, `tools/smoke-built.mjs`, and `pnpm test:smoke` (`4/4`). |
| Confirmed #3: PoC evidence bundle schema & missing summaries/logs | `RESOLVED` | Added JUnit XMLs, TAP smoke, Flutter JSONL, `metrics.json`, redacted Android logs, and template-aligned `results*.json`; updated `report.md` and `pr-summary.md` during takeover. |
| Confirmed #4: `P09.1` marked `COMPLETE` in `gate-register.json` | `RESOLVED` | Updated `P09.1` `execution` to `PARTIAL` in `docs/poc/gate-register.json` (and fixed JSON indentation drift during takeover). |
| Confirmed #5: Excessive Gradle JVM heap & manifest defaults | `RESOLVED` | `apps/mobile/android/gradle.properties` lowered to `-Xmx2G -XX:MaxMetaspaceSize=1G`; `AndroidManifest.xml` label set to `Azync`; removed stale `TODO` in `app/build.gradle.kts`; verified by `mobile:build:debug`. |
| Concern #1: Cross-platform compatibility (`P09.2`) | `UNRESOLVED` | Linux AMD64 and macOS ARM64 remain `NOT_RUN`. |
| Concern #2: Exact Node patch pin in `engines.node` | `RESOLVED` | `package.json` updated to `">=24.18.0 <25"` while `.node-version` pins `24.18.0`. |
| Concern #3: PostgreSQL & Docker pinning (`O-02`) | `UNRESOLVED` | Docker engine pipe unavailable on Windows host; deferred to `S00-02`. |
| Concern #4: Root devDependencies, lint script, `dist/` cleanliness | `PARTIALLY_RESOLVED` | `tools/clean-dist.mjs` cleans `dist/` on build and `apps/api` declares its own `devDependencies`/`types`; `apps/worker` still uses root `typescript`/`vitest`/`@types/node`, and ESLint/formatting lint script is deferred to `S00-03`. |
| Concern #5: Entrypoint lifecycle (`PORT`, shutdown hooks) | `RESOLVED` | `apps/api/src/main.ts` supports `PORT` + `enableShutdownHooks()`; `apps/worker/src/main.ts` calls `app.close()`. Non-blocking note: `PORT=""` coerces to `0` (`Number('') === 0`), and Linux `SIGTERM` remains `NOT_VERIFIED` on Windows. |
| Concern #6: Flutter CLI in sandbox | `RESOLVED` | Re-verified Flutter analyze, widget test, and APK build outside sandbox; sandbox hangs only due to host SDK lockfile/ADB paths outside workspace. |
| Concern #7: `CONVENTIONS.md` / `validate_handoff.py` doc updates | `PARTIALLY_RESOLVED` | Updated `CONVENTIONS.md` during takeover to include `test:smoke`; owner PR review of `885b1bc` and takeover doc edits remains required. |

## Remaining blockers and owner decisions

1. **Cross-platform verification (`P09.2`):** Linux AMD64 (target VPS/CI) and macOS ARM64 remain `NOT_RUN`.
2. **Android quick-boot reliability (`P10.3`):** Cold-boot emulator passed (`1/1`), but the root cause of the quick-boot ADB/WebSocket failure (`android-diagnostics-redacted.txt`) was not isolated; owner must decide whether cold-boot pass + `S00-12` follow-up satisfies `S00-01` or if additional Windows emulator diagnostics are required.
3. **Owner decision `O-02` (toolchain and PostgreSQL pin):** Candidate Node/pnpm/Nest/TypeScript/Vitest/Flutter/Android versions are tested on Windows x64, but PostgreSQL `18.7` and `pg`/`drizzle-kit` could not be tested without Docker engine (`S00-02`).
4. **Linux `SIGTERM` & lint/CI gating (`S00-03`):** `SIGTERM` graceful exit in `apps/api/src/main.ts` is `NOT_VERIFIED` on Windows; ESLint/formatting and CI workflows belong to `S00-03`.
5. **PR doc/script changes:** Owner must review edits to `docs/engineering/CONVENTIONS.md` and `tools/validate_handoff.py`.

## Metrics, limitations, and rollback

- **First failure / retries:** In round 1 (`99c2c03`), initial planned red tests failed before scaffolding; `flutter test integration_test/app_test.dart` failed its debug WebSocket (`WebSocketChannelException`). In round 2 (`d1550c6`), quick-boot attempt 1 stalled in ADB (`ETIMEDOUT` on `adb shell echo ping` / `adb logcat`); cold-boot attempt 2 passed on the first run (`assembleDebug` `75.0s`, install `21.3s`, test completion `22s`).
- **Metrics / denominators / cost:** API Vitest `3/3`, Worker Vitest `2/2`, ESM smoke `4/4`, Flutter widget `1/1`, Android cold-boot integration `1/1` (quick-boot remediation `0/1` stalled), fresh local clone `156` pnpm packages; `paidProviderCalls: 0`. Full data in [metrics.json](metrics.json).
- **Limitations and untested conditions:** No macOS ARM64, Linux AMD64, GitHub CI, PostgreSQL, Docker runtime, production APK signing, or product features tested. Non-blocking hardening note for `S00-02`: `apps/api/src/main.ts` treats `PORT=""` as `0` under `Number('')`.
- **Rollback:** Revert the `chore/s00-01-foundation` commits (`99c2c03`, `885b1bc`, `d1550c6`, and the evidence/doc commit); no database schema, migration, or deployment state exists.
- **Human acceptance / date:** PENDING
