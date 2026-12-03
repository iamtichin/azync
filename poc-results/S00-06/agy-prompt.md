# `agy` Delegation Prompt — `S00-06`: Gateway Compatibility Synthetic (`GW01`–`GW14`)

- **Model:** `gemini-4-hydrogen-medium`
- **Branch:** `feat/s00-06-gateway-synthetic` (base `main` `c8e3b84`)
- **Authorization:** `B-13` closed (`2026-12-03T23:43+07:00`) approving `packages/ai-runtime/` (`@azync/ai-runtime`, 0 new external npm dependencies), `paidProviderCalls: 0` synthetic-only scripted fake HTTP gateway tests, and `poc-results/S00-06/` bundle layout.

## Non-Negotiable Constraints
1. **Do NOT run `git commit` or `git push`.** Leave changes cleanly in the working tree for Phase 6 independent review.
2. **Do NOT touch:** `apps/mobile/`, `infra/`, `packages/database/drizzle/`, `poc-results/S00-01/bluestacks-check.png`, `Azync_Final_Handoff/`, or any prior accepted `poc-results/S00-01`..`S00-05`, `S00-09` bundles.
3. **Zero new external npm packages (`O-02` alignment):** Implement `packages/ai-runtime` using only Node `24.18.0` built-ins (`fetch`, `node:http`, `node:crypto`, `AbortController`) + existing workspace dependencies (`zod@4.6.7`, `@azync/security`, `@azync/observability`, `typescript@6.0.3`, `vitest@5.1.2`, `@types/node@24.19.4`). Run `pnpm install --no-frozen-lockfile` once to wire workspace links into `pnpm-lock.yaml`, then verify `pnpm install --frozen-lockfile` passes.
4. **No secret / Gitleaks false positives & zero live calls:** Never add live API keys, never make outbound live HTTP calls (`paidProviderCalls: 0`, loopback `127.0.0.1` fake gateway only), and avoid synthetic literal strings that trigger Gitleaks `generic-api-key` (test auth headers or canary strings using helper builders or `@azync/security` canary helpers without committing `sk-...` or suspicious literal `...Key: '...'` pairs in source/test/evidence files; remember `tools/validate_evidence.mjs` also blocks canary strings inside `poc-results/`).

## Deliverables & Architecture

### 1. Workspace Wiring
- Add `- packages/ai-runtime` to `pnpm-workspace.yaml`.
- Add `"@azync/ai-runtime": "workspace:*"` to root `package.json` `devDependencies` and wire `pnpm --filter @azync/ai-runtime build` into `check:ts`, `test:unit`, `build:ts`, `test:integration`, `test:security`.
- Add `'packages/ai-runtime/src/**/*.ts'` to `eslint.config.mjs`.
- Add `'packages/ai-runtime'` to `tools/clean-dist.mjs`.
- Update `scripts/check-affected.mjs` (`DEPENDENCY_GRAPH`, `ALL_WORKSPACE_TARGETS`) so changes to `packages/security`, `packages/observability`, or `packages/ai-runtime` propagate cleanly, and verify any unit test in `tests/unit/` covering `check-affected.mjs` still passes (update test only if required for `packages/ai-runtime`).

### 2. `packages/ai-runtime/` (`@azync/ai-runtime`)
Design small, strict TypeScript ESM modules (`moduleResolution` matching `packages/jobs`):
- **`src/types.ts`:**
  - `GatewayProtocol` (`'anthropic_messages' | 'openai_compatible'`)
  - `GatewayRequest`, `GatewayResponse`, `GatewayMessage`, `GatewayToolDefinition`, `GatewayToolCall`, `GatewayToolResult`, `GatewayStreamChunk`, `ProviderCapabilities`, `ModelAliasEntry`, `ProviderClaimVsEvidence`
  - Explicit `JsonSchemaDefinition` / `StructuredOutputSpec`
  - `DynamicFormSchema` (`schemaVersion`, `formId`, `revision`, `title`, `fields` with stable `fieldId`, `type: 'text' | 'textarea' | 'select' | 'multiselect' | 'boolean' | 'number'`, `required`, `options`, `minLength`/`maxLength`/`min`/`max`, `skippable`)
- **`src/capabilities.ts`:**
  - Model alias & capability registry (`GW09`): resolves explicit alias -> `{ canonicalModel, protocol, contextWindowTokens, maxOutputTokens, supportsTools, supportsStructuredOutput, supportsStreaming, supportsDynamicForm, claimVsEvidence }`. **Never** infer user identity, tenant role, or account entitlement from a model alias.
- **`src/adapters/anthropic.ts` & `src/adapters/openai.ts`:**
  - **Anthropic-compatible candidate (`/v1/messages`):** sends `system` top-level field, `messages` with `tool_use` / `tool_result` blocks, `tools` (`input_schema`), optional JSON schema instruction/output mode, `stream: true` SSE parsing (`message_start`, `content_block_start`, `content_block_delta`, `content_block_stop`, `message_delta`, `message_stop`, `ping`, `error`). Extracts `input_tokens`/`output_tokens` only when actually integers (`unknown` -> `null`, never `0`).
  - **OpenAI-compatible fallback (`/v1/chat/completions`):** sends `system` message + conversation turns, `tools` (`type: 'function'`), `tool` role tool results, `response_format` JSON schema, `stream: true` (`stream_options: { include_usage: true }`) SSE `[DONE]` parsing. Extracts `prompt_tokens`/`completion_tokens`/`total_tokens` only when integers (`unknown` -> `null`, never `0`).
  - Both adapters record sanitized metadata + version + protocol + capabilities + actual vs claimed limits (`ProviderClaimVsEvidence`) and emit zero raw prompts/CVs/keys to logs or errors.
- **`src/forms.ts` & `src/compaction.ts` & `src/concurrency.ts` & `src/privacy.ts`:**
  - **Structured schema output (`GW05`):** Zod/JSON validation of parsed structured output; reject invalid/malformed JSON or schema mismatch with `SafeAppError('VALIDATION_FAILED', ...)`.
  - **Dynamic form validation (`GW06`):** validates `DynamicFormSchema` & answer payloads (`schemaVersion`, `formId`, `revision`, stable `fieldId`, registered field types only — executable HTML / unknown field types fail closed with `SafeAppError('UNSUPPORTED_FORM', ...)` while preserving valid prior answers in structured error details/fallback result).
  - **Tool loop (`GW03`, `GW04`):** `executeGatewayToolLoop` executes single-step (`GW03`) & multi-step (`GW04`) tool calls bounded by `maxSteps`, validates every tool name against an explicit allowlist (rejecting unregistered/shell/SQL tools with `VALIDATION_FAILED`) and validates arguments via Zod.
  - **Error & timeout mapping (`GW10`):** `AbortController` timeouts map to `SafeAppError('PROVIDER_UNAVAILABLE', ..., { retryable: true })`; HTTP `401`/`403` map to non-retryable `'FORBIDDEN'` / `'PROVIDER_UNAVAILABLE'`, `429` maps to `'RATE_LIMITED'`, `400`/`422` map to `'VALIDATION_FAILED'`, `5xx` maps to `'PROVIDER_UNAVAILABLE'`. **Crucially: NEVER perform automatic fallback across providers/protocols on auth (`401`/`403`) or quota (`429`) errors** — enforce explicitly and verify with negative tests.
  - **Bounded concurrency (`GW11`):** `GatewayConcurrencyLimiter` (`maxConcurrent`, `maxQueue`) atomic slot handoff without slot leaks; queue overflow throws `SafeAppError('RATE_LIMITED', ...)`.
  - **Compaction / context management (`GW12`):** `compactGatewayContext` trims oldest turns deterministically within `maxContextTokens`, preserving `system` prompt, preserving `tool_use` + `tool_result` pair integrity (never leaving orphan `tool_result` without its `tool_use` or vice versa), and failing closed if minimal required turns exceed budget.
  - **Usage & Quota (`GW08`, `GW13`):** reuses `@azync/security`'s `normalizeUsageMeasurement` (`reported` / `estimated` / `unknown` — **never** coerce unknown usage to `0`) and integrates with `PgUsageLedgerRepository` (`reserveUsage` -> provider call -> `reconcileUsage` or `releaseUsage` on pre-response failure). Rejects any `"10M quota assumption"` (remaining budget always read/enforced from canonical ledger `quotaLimit`, not provider marketing limits).
  - **Privacy & Permission fence (`GW14`):** `assertGatewayPrivacyAuthorized` requires active consent + workflow permission (`SafeAppError('FORBIDDEN', ...)` if revoked/missing), scans all outgoing payloads via `@azync/security` `assertNoSecretCanaries` + real-CV/raw-PII rejection (`rawCv`, `cvText`, `rawPrompt`, email/phone/SSN/canary rejection unless synthetic allowlisted fixture tags), uses `@azync/observability` sanitized logger/telemetry, and explicitly documents `O-04` (live/production LLM rights remain unapproved).

### 3. Scripted Fake HTTP Gateway & Tests
- `tests/fixtures/provider/scripted-gateway-server.ts` & `gateway-scenarios.v1.json`: local loopback `127.0.0.1` HTTP server supporting `/v1/messages` and `/v1/chat/completions` (normal text, system prompt echo check, single/multi-step tools, JSON schema output valid/invalid, dynamic form valid/unsupported widget, chunked SSE streaming + aborted client stream, omitted `usage` for `GW08` `unknown`, capability claim mismatch fixture for `GW09`, `401`/`403`/`429`/`500`/slow delay for `GW10`). Note: avoid putting literal `sk-...` or raw `api_key` strings inside committed JSON/TS files so Gitleaks stays clean (`0` leaks).
- Unit tests in `packages/ai-runtime/src/*.spec.ts` and `tests/unit/s00-06-gateway.spec.ts`.
- Security tests in `tests/security/gateway-privacy-quota-boundary.spec.ts` (canary leak rejection, real-CV rejection, revoked consent block, `GW08` unknown usage preservation, `GW09` no identity inference from alias, `GW10` no automatic auth/quota fallback, `GW13` over-quota block & no 10M assumption).
- Integration tests in `tests/integration/s00-06-gateway.spec.ts` exercising ALL 14 gates (`GW01`–`GW14`) end-to-end against real HTTP fake gateway (`/v1/messages` candidate + `/v1/chat/completions` fallback) AND Testcontainers `postgres:18.7` (`PgUsageLedgerRepository` + `recordMandatoryAudit` under non-owner runtime role).

### 4. PoC Evidence & Documentation Updates
- Create `poc-results/S00-06/`:
  - `environment.json`
  - `metrics.json` (`paidProviderCalls: 0`, adapter/protocol/stream/usage/quota measurements)
  - `report.md` (architecture summary, Anthropic `/v1/messages` vs OpenAI `/v1/chat/completions` compatibility & provider claims vs synthetic evidence table, local verification commands & outputs, explicit `paidProviderCalls: 0` & `O-04` synthetic-only boundaries)
  - `pr-summary.md`
  - `logs/verification-summary.txt`
  - `results-GW01.json` .. `results-GW14.json` (**all 14 files**, each `"execution": "COMPLETE"`, `"decision": "PENDING"`, `"ownerApproval": null`, `"budget": { "paidProviderCalls": 0, ... }`, explicit limitations noting synthetic HTTP fake only & `O-04` live/production approval still required).
- Update `docs/poc/gate-register.json` (`GW01`–`GW14` -> `"execution": "COMPLETE"`, `"decision": "PENDING"`, `"evidence": "poc-results/S00-06/report.md"`, `"resultsFile": "poc-results/S00-06/results-GWXX.json"`).
- Update `docs/sprints/sprint-00/tasks/S00-06.md`, `docs/sprints/sprint-00/backlog.json`, `docs/sprints/sprint-00/backlog.csv` (`REVIEW`).
- Write `poc-results/S00-06/agy-review.md` (`SELF_REVIEW`, exact commands & results executed after final edit). Do NOT check Phases 6–9 in `docs/execution/CURRENT_TASK.md` or record owner acceptance.

### 5. Verification Before Finishing
Run after your final edit and include exact outputs in `poc-results/S00-06/agy-review.md`:
1. `pnpm install --frozen-lockfile`
2. `pnpm check`
3. `pnpm test:unit`
4. `pnpm test:smoke`
5. `pnpm test:security`
6. `pnpm test:integration`
7. `pnpm poc:validate`
8. `python tools/validate_handoff.py`
9. `git diff --check`
10. `docker ps -a` (confirm 0 leftover test containers)
