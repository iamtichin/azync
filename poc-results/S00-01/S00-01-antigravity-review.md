# S00-01 — Independent Antigravity Review

## Verdict

Changes requested — do not approve or accept S00-01 yet.

S00-01 is accurately marked REVIEW / PENDING with technicalResult: BLOCKED_FOR_ACCEPTANCE. Consistent with report.md, the TypeScript/NestJS local harnesses build and pass unit checks, but P10.3 (Android integration) failed locally and P09.2 (macOS ARM64 / Linux AMD64) plus PostgreSQL version pinning remain unverified. Beyond those known blockers, this review identified confirmed gaps in NestJS DI test coverage, PoC evidence schema conformance, and CI/host toolchain ergonomics.

## Confirmed Problems

### 1. Android integration harness fails (P10.3 — Blocker)

Evidence: report.md, results.json, app_test.dart

flutter test integration_test/app_test.dart -d emulator-5554 failed with WebSocketChannelException: HttpException: Connection closed before full header was received, and both a retry and flutter run --debug stalled after install without reaching the test assertion.

Per S00-01.md, P10.3 requires Flutter analyze/test/debug build if device/tooling present; because an emulator was present and failed, S00-01 cannot be accepted without resolving the debug connection issue or recording an owner-reviewed exception/alternative.

### 2. NestJS implicit DI (emitDecoratorMetadata) and HTTP routing are not actually tested in test:unit

Evidence: app.controller.ts, worker.probe.ts, app.spec.ts, worker.spec.ts

Both AppController and WorkerProbe use explicit @Inject(AppService) / @Inject(WorkerService) decorators on their constructors. That bypasses TypeScript design:paramtypes reflection in Vitest, so the unit tests do not guard against emitDecoratorMetadata regressions inside Vitest. (We verified directly via Vite 8.4.0's transformWithOxc on D:/azync/apps/api/src/test.ts that Vite Oxc currently reads tsconfig.json and emits _decorateMetadata("design:paramtypes", ...), so Vitest supports it today—but the test suite does not exercise it.)

app.spec.ts calls module.get(AppController).identity() directly and never boots Nest's Express adapter or sends an HTTP request (GET /), leaving @nestjs/platform-express untested in automated checks.

worker.spec.ts lacks a negative DI failure case (unlike app.spec.ts).

pnpm build:ts outputs ESM artifacts to dist/, while pnpm test:unit runs only against src/; no automated smoke script verifies compiled dist/ boot/metadata.

### 3. PoC evidence bundle diverges from EVIDENCE.md and results-template.json

Evidence: EVIDENCE.md, results-template.json, results.json

poc-results/S00-01/ is missing test-summary.xml (or equivalent machine-readable test output), metrics.json, and redacted command/failure logs (notably the full flutter test integration_test/app_test.dart / flutter run --debug failure output).

poc-results/S00-01/results.json uses custom top-level fields (taskId, technicalResult, sourceCommit, cost) instead of the template schema (gateId, execution, decision, commitSha, environment, fixtures, budget, metrics, limitations), omits expected/actual per criterion, and uses "PASS_LOCAL" instead of the documented enum (PASS/FAIL/NOT_RUN/BLOCKED/NOT_APPLICABLE_WITH_REASON).

### 4. P09.1 marked COMPLETE in gate-register.json despite local-only execution and open pins

Evidence: gate-register.json, report.md

P09.1 (clean bootstrap/pinned tooling) is recorded as "execution": "COMPLETE" in gate-register.json, even though report.md notes "PASS, local only", PostgreSQL 18.7 has no package/image pin yet (deferred to S00-02), Flutter SDK (3.47.7) is not version-managed across hosts, and CI Linux bootstrap is deferred. (decision remains "PENDING", so nothing is self-approved.)

### 5. Excessive Gradle JVM heap setting for CI/dev hosts and minor Android manifest defaults

Evidence: gradle.properties, AndroidManifest.xml, build.gradle.kts

org.gradle.jvmargs=-Xmx8G -XX:MaxMetaspaceSize=4G allocates up to 12 GB for JVM heap + metaspace, which exceeds or crowds 7–8 GB GitHub Actions standard Linux runners (S00-03) and constrained developer machines.

AndroidManifest.xml still sets android:label="mobile" instead of "Azync", and app/build.gradle.kts keeps the template // TODO: Specify your own unique Application ID comment. (Removing default release debug signing from app/build.gradle.kts is good security hygiene.)

## Unverified Concerns & Scope Risks

- Cross-platform compatibility (P09.2): Only Windows 11 x64 was tested (report.md); macOS ARM64 and Linux AMD64 are NOT_RUN.
- Exact patch pin in engines.node with engine-strict=true: package.json pins "node": "24.18.0" alongside engine-strict=true in .npmrc. While .node-version already pins 24.18.0, an exact patch string in engines.node will reject 24.18.1+ or 24.19+ during pnpm setup on CI/contributor machines unless every host installs that exact patch.
- PostgreSQL & Docker pinning (O-02 / S00-01): Docker engine pipe was unavailable on the host, so PostgreSQL 18.7 and DB drivers (pg, drizzle-kit) remain unverified candidates until S00-02.
- Root devDependencies & dist/ cleanliness: apps/api/package.json and apps/worker/package.json rely on workspace-root devDependencies (vitest, typescript, @types/node), lack a lint script (CI_SPEC.md expects lint in S00-03), and build (tsc -p tsconfig.build.json) does not clean stale dist/ files before emitting.
- Entrypoint lifecycle for S00-02+: apps/api/src/main.ts hardcodes port 3000 (needs PORT env support for worktree isolation in S00-02), and apps/worker/src/main.ts exits without calling close() or enabling shutdown hooks.
- Flutter verification in this sandbox: flutter --version, pnpm check (at flutter analyze), and pnpm test:mobile hung inside the sandboxed terminal (likely due to sandbox restrictions on D:\flutter outside the workspace) and were cancelled before completing, so the Flutter checks reported in poc-results/S00-01/report.md were not independently re-run here.
- Doc/tooling adjustments in 885b1bc: Commit 885b1bc edited CONVENTIONS.md (splitting the root command contract into the 6 implemented S00-01 scripts vs remaining proposals) and relaxed validate_handoff.py to allow REVIEW and PARTIAL/COMPLETE statuses with evidence paths. Owner should confirm those specification updates during PR review.

## Verification Observed in This Review

| Check | Command | Observed Result |
|---|---|---|
| Handoff integrity | python tools/validate_handoff.py | PASS (exit 0: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings) |
| TS typecheck | pnpm check:ts | PASS (exit 0: apps/api and apps/worker tsc --noEmit) |
| TS unit tests | pnpm test:unit | PASS (exit 0: apps/api 2/2, apps/worker 1/1 via Vitest 5.1.2) |
| TS prod build | pnpm build:ts | PASS (exit 0: emitted apps/api/dist/ and apps/worker/dist/) |
| Compiled ESM smoke | node apps/worker/dist/main.js; programmatic NestFactory.create on apps/api/dist/app.module.js | PASS (worker initialized WorkerModule and exited 0; API returned 200 api) |
| Vite Oxc metadata | transformWithOxc on D:/azync/apps/api/src/test.ts | PASS (emitted _decorateMetadata("design:paramtypes", ...) from tsconfig.json) |
| Flutter CLI checks | flutter --version, pnpm check, pnpm test:mobile | NOT COMPLETED (hung in sandboxed shell; cancelled) |

## Recommended Next Actions Before Owner Acceptance

1. Diagnose P10.3 Android integration failure on emulator-5554 (or an alternative device/emulator) and archive the redacted failure/success logs under poc-results/S00-01/.
2. Strengthen NestJS Vitest coverage: add an implicit constructor-injection test (without @Inject) and a real Nest HTTP GET / test in apps/api/src/app.spec.ts, plus a negative DI test in apps/worker/src/worker.spec.ts.
3. Align poc-results/S00-01/ with EVIDENCE.md: conform results.json to results-template.json (or document the delta), add machine-readable test summary / metrics.json / redacted logs, and reconcile P09.1 (PARTIAL vs COMPLETE) in gate-register.json.
4. Harden CI/host portability: lower org.gradle.jvmargs in apps/mobile/android/gradle.properties (e.g., -Xmx2G–4G), decide whether engines.node should allow 24.x (>=24.18.0 <25) while .node-version pins 24.18.0, and run P09.2 checks on Linux AMD64 / macOS ARM64 when available.
