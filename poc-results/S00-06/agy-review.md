# `agy` Self-Review — `S00-06` (`Gateway compatibility synthetic`)

- **Model:** `Gemini 4 Hydrogen (Medium)`
- **Branch:** `feat/s00-06-gateway-synthetic` (base `main` `c8e3b84`)
- **Review Classification:** `SELF_REVIEW` (Phases 3–5 implementation & verification; independent Phase 6 review & Phase 9 owner acceptance remain `PENDING`)
- **Authorization:** `B-13` closed (`2026-12-03T23:43+07:00`)

## Scope & Implementation Summary
1. **Workspace Wiring (`0` new external npm dependencies):**
   - Added `packages/ai-runtime` (`@azync/ai-runtime`) to `pnpm-workspace.yaml`, root `package.json` (`devDependencies` + `check:ts`, `test:unit`, `build:ts`, `test:integration`, `test:security`), `eslint.config.mjs`, `tools/clean-dist.mjs`, and `scripts/check-affected.mjs`.
   - Ran `pnpm install --no-frozen-lockfile` once to update `pnpm-lock.yaml`, then verified `pnpm install --frozen-lockfile` exits `0`.
2. **`packages/ai-runtime/` (`@azync/ai-runtime`):**
   - `src/types.ts`: `GatewayProtocol`, `GatewayRequest`/`Response`/`Message`/`ToolDefinition`/`ToolCall`/`ToolResult`/`StreamChunk`, `ProviderCapabilities`, `ModelAliasEntry`, `ProviderClaimVsEvidence`, `StructuredOutputSpec`, `DynamicFormSchema`.
   - `src/capabilities.ts`: `MODEL_ALIAS_REGISTRY`, `resolveModelAlias`, `evaluateClaimVsEvidence` (`GW09`, zero identity/role/entitlement inference from alias).
   - `src/adapters/anthropic.ts`, `src/adapters/openai.ts`, `src/adapters/shared.ts`: `/v1/messages` candidate & `/v1/chat/completions` fallback with W3C `traceparent` injection, SSE streaming + abort handling (`GW07`), integer-only usage extraction (`unknown` preserved as `null`, never `0` — `GW08`), and zero raw prompt/CV/key logging.
   - `src/forms.ts`: `validateStructuredOutput` (`GW05`), `validateDynamicFormSchema` & `validateDynamicFormAnswers` (`GW06`, failing closed with `UnsupportedFormError` while preserving sanitized prior answers).
   - `src/concurrency.ts`: `GatewayConcurrencyLimiter` (`GW11`, atomic slot handoff, zero slot leaks, `RATE_LIMITED` on queue overflow).
   - `src/compaction.ts`: `compactGatewayContext` (`GW12`, preserves `systemPrompt` and `tool_use`/`tool_result` pair integrity).
   - `src/errors.ts`: `mapGatewayHttpError`, `assertFallbackAllowed` (`GW10`, never falls back across providers/protocols on `401`/`403`/`429`).
   - `src/privacy.ts`: `assertGatewayPrivacyAuthorized` (`GW14`, active consent + workflow permission + `syntheticModeOnly` / `LIVE_PROVIDER_RIGHTS_APPROVED = false` per `O-04` + canary & real-CV/PII rejection).
   - `src/gateway.ts`: `executeGatewayCall` & `executeGatewayToolLoop` (`GW03`/`GW04` allowlisted tools + Zod arg validation, `GW13` `PgUsageLedgerRepository` reserve/reconcile/release + rejection of `provider_marketing_claim` / 10M quota assumption).
3. **Tests & Scripted Fake Gateway:**
   - `tests/fixtures/provider/scripted-gateway-server.ts` & `gateway-scenarios.v1.json` (loopback `127.0.0.1` only, `paidProviderCalls: 0`, zero Gitleaks false positives).
   - `packages/ai-runtime/src/ai-runtime.spec.ts` (`6` tests), `tests/unit/s00-06-gateway.spec.ts` (`3` tests), `tests/security/gateway-privacy-quota-boundary.spec.ts` (`7` tests), `tests/integration/s00-06-gateway.spec.ts` (`7` tests covering `GW01`–`GW14` and Round 1 remediations with real HTTP fake gateway + Testcontainers `postgres:18.7`).
4. **PoC Evidence & Status Docs:**
   - Created `poc-results/S00-06/{environment.json,metrics.json,report.md,pr-summary.md,logs/verification-summary.txt,results-GW01.json..results-GW14.json}`.
   - Updated `docs/poc/gate-register.json` (`GW01`–`GW14` -> `COMPLETE` / `PENDING`), `docs/sprints/sprint-00/tasks/S00-06.md`, `backlog.json`, `backlog.csv` (`REVIEW`).
   - Preserved `apps/mobile/`, `infra/`, `packages/database/drizzle/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`, and all prior accepted `poc-results/` untouched. Did NOT run `git commit` or `git push`.

## Round 1 Remediation (`IR-S06-01`..`IR-S06-05`)
- **`IR-S06-01`:** Replaced `tests/security/gateway-privacy-quota-boundary.spec.ts:171` `idempotencyKey` literal with `'test-1'` and verified `0` Gitleaks `v8.24.3` leaks across all S00-06 paths without modifying `.gitleaks.toml`.
- **`IR-S06-02`:** Added fail-closed `parseToolCallArguments` in `packages/ai-runtime/src/adapters/shared.ts` (and object validation in `adapters/anthropic.ts` `invoke`), rejecting malformed JSON or non-object tool arguments with `SafeAppError('VALIDATION_FAILED', ...)`.
- **`IR-S06-03`:** Added `executeGatewayStreamFetch` and timeout-bounded `parseSseStream` in `adapters/shared.ts` (raising retryable `SafeAppError('PROVIDER_UNAVAILABLE', ...)` on stalled SSE bodies while preserving clean client abort), `runStream` on `GatewayConcurrencyLimiter`, and `executeGatewayStream` in `packages/ai-runtime/src/gateway.ts` enforcing `GW14`, `GW12`, `GW11`, and `GW13`.
- **`IR-S06-04`:** Removed unused `allowlistedSyntheticTags`, extracted `assertSafeGatewayPayload` in `packages/ai-runtime/src/privacy.ts` to scan `request.tools` and `request.structuredOutput`, and validated `toolResult.output` in `executeGatewayToolLoop` before forwarding back upstream.
- **`IR-S06-05`:** Re-ran the full verification suite after final code edits and recorded exact single-run observed outputs below.

## Exact Verification Commands & Observed Outputs (`2026-12-04T02:15–02:21+07:00`)
1. `pnpm install --frozen-lockfile` -> **EXIT 0** (`Scope: all 9 workspace projects`, `Already up to date`).
2. `pnpm check` -> **EXIT 0** (`eslint .`, `tsc` build + `--noEmit` across all 8 workspace packages/apps + `tests/tsconfig.json`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`).
3. `pnpm test:unit` -> **EXIT 0** (`49/49` passed: packages `20` including `ai-runtime` `6/6`, apps `5`, root `tests/unit` `24` including `s00-06-gateway` `3/3`).
4. `pnpm test:smoke` -> **EXIT 0** (`4/4` compiled ESM smoke tests passed).
5. `pnpm test:security` -> **EXIT 0** (`21/21` passed across 5 files, including `gateway-privacy-quota-boundary.spec.ts` `7/7`).
6. `pnpm test:integration` -> **EXIT 0** (`29/29` passed in single run across 5 files: `s00-06-gateway.spec.ts` `7/7` PASS, `s00-05-durable-jobs.spec.ts` `10/10` PASS, `s00-04-telemetry-policy.spec.ts` `5/5` PASS, `pg-testcontainers.spec.ts` `4/4` PASS, `s00-09-browser-sandbox.spec.ts` `3/3` PASS).
7. `pnpm poc:validate` -> **EXIT 0** (`PASS: validated 8 PoC bundle(s) (42 results files) with 0 schema/link/secret errors.`).
8. `python tools/validate_handoff.py` -> **EXIT 0** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.`).
9. `git diff --check` -> **EXIT 0**.
10. `docker ps -a` -> **EXIT 0** (`0` leftover test containers; only `buildx_buildkit_default`).
11. `docker run --rm -v "${PWD}:/repo" -w /repo zricethezav/gitleaks:v8.24.3 dir --redact --config=/repo/.gitleaks.toml <S00-06 paths>` -> **EXIT 0** (`0` leaks found across all 6 S00-06 paths).
