# PoC Report — `S00-06`: Gateway Compatibility Synthetic (`GW01`–`GW14`)

- **Task:** `S00-06` (`Gateway compatibility synthetic`, `Status: DONE`)
- **Branch / Base Commit:** `feat/s00-06-gateway-synthetic` (base `main` `c8e3b84`, HEAD `655074d`, PR `#30` 10/10 PASS merged `58d1b7b`)
- **Authorization & Acceptance:** `B-13` closed (`2026-12-03T23:43+07:00`); `GW01`–`GW14` synthetic scope `execution: COMPLETE`, `decision: ACCEPTED` on `2026-12-04T02:41+07:00` ([owner-acceptance.md](owner-acceptance.md))
- **Budget & Scope:** `paidProviderCalls: 0` (synthetic-only loopback `127.0.0.1` scripted HTTP fake gateway + Testcontainers `postgres:18.7`; `0` new external npm dependencies accepted for dev/CI/synthetic scope). Live/production LLM rights remain unapproved under `O-04`.

## Architecture Summary
- **`packages/ai-runtime` (`@azync/ai-runtime`):** Zero-new-dependency ESM TypeScript package using Node `24.18.0` built-ins (`fetch`, `AbortController`, `node:crypto`), `zod@4.6.7`, `@azync/security`, and `@azync/observability`.
  - `Adapters (`src/adapters/`):`
    - `AnthropicMessagesAdapter` (`/v1/messages`): top-level `system`, `tool_use`/`tool_result` blocks, `tools` (`input_schema`), `output_format` JSON schema, fail-closed tool-call JSON object validation, and SSE parsing (`message_start`, `content_block_start`, `content_block_delta`, `content_block_stop`, `message_delta`, `message_stop`, `ping`, `error`) bounded by `timeoutMs` across the full stream body.
    - `OpenAICompatibleAdapter` (`/v1/chat/completions`): `system` role message, `tools` (`type: 'function'`), `tool` role results, `response_format` JSON schema, fail-closed tool-call JSON object validation, and SSE `[DONE]` parsing (`stream_options: { include_usage: true }`) bounded by `timeoutMs` across the full stream body.
  - `executeGatewayStream` (`src/gateway.ts`): enforces `GW14` privacy, `GW12` compaction, `GW11` concurrency limiter (`runStream`), and `GW13` quota reserve/reconcile/release across terminal usage, errors, and client aborts.
- **Safety, Reliability & Governance:**
  - `resolveModelAlias` (`GW09`): explicit capability registry without inferring user identity, tenant role, or account entitlement.
  - `validateStructuredOutput` (`GW05`) & `validateDynamicFormSchema`/`validateDynamicFormAnswers` (`GW06`): fail-closed validation rejecting malformed JSON, unknown widget types, or executable HTML with `UnsupportedFormError` while preserving sanitized prior answers.
  - `executeGatewayToolLoop` (`GW03`/`GW04`): `maxSteps`-bounded tool execution with explicit tool allowlist and Zod argument validation.
  - `mapGatewayHttpError` & `assertFallbackAllowed` (`GW10`): maps timeouts to retryable `PROVIDER_UNAVAILABLE`, `401`/`403` to non-retryable `FORBIDDEN`, `429` to `RATE_LIMITED`, and **never** falls back across providers/protocols on auth (`401`/`403`) or quota (`429`).
  - `GatewayConcurrencyLimiter` (`GW11`): atomic slot handoff and bounded queue capacity.
  - `compactGatewayContext` (`GW12`): deterministic turn trimming preserving `systemPrompt` and `tool_use`/`tool_result` pair integrity.
  - `PgUsageLedgerRepository` integration (`GW08`/`GW13`): `normalizeUsageMeasurement` preserves `unknown` as `null` (never `0`), rejects `10M` provider marketing quota assumptions, and performs `reserveUsage` -> provider call -> `reconcileUsage` / `releaseUsage`.
  - `assertGatewayPrivacyAuthorized` & `assertSafeGatewayPayload` (`GW14`): requires active consent + workflow permission, enforces `syntheticModeOnly` (`LIVE_PROVIDER_RIGHTS_APPROVED = false` per `O-04`), scans `systemPrompt`, `messages`, `tools`, `structuredOutput`, `metadata`, and `toolResult.output` in `executeGatewayToolLoop` for secret canaries and real CV/PII payloads.

## Provider Claims vs Synthetic Evidence (`GW09`)
| Model Alias | Protocol | Claimed Limits | Synthetic Evidence / Observed |
|---|---|---|---|
| `candidate-sonnet-synth` | `anthropic_messages` (`/v1/messages`) | `16,384` ctx / `2,048` out, tools, schema, SSE, forms | Verified against scripted `/v1/messages` fake (`0` mismatches) |
| `fallback-gpt-synth` | `openai_compatible` (`/v1/chat/completions`) | `16,384` ctx / `2,048` out, tools, schema, SSE, forms | Verified against scripted `/v1/chat/completions` fake (`0` mismatches) |
| `claim-mismatch-synth` | `anthropic_messages` (`/v1/messages`) | `200,000` ctx / `4,096` out, structured output `true` | Recorded `2` mismatches (`16,384` ctx observed, structured output `false`) |

## Local Verification Results
See [verification-summary.txt](logs/verification-summary.txt) and [agy-review.md](agy-review.md) for exact command outputs:
- `pnpm install --frozen-lockfile` — PASS
- `pnpm check` — PASS (ESLint, TypeScript, Flutter version & analyze)
- `pnpm test:unit` — PASS (`49/49`: packages `20`, apps `5`, root `tests/unit` `24`)
- `pnpm test:smoke` — PASS (`4/4`)
- `pnpm test:security` — PASS (`21/21`: `gateway-privacy-quota-boundary` `7`, `jobs-budget-consent-boundary` `4`, `browser-ssrf-boundary` `3`, `env-and-secrets` `5`, `telemetry-privacy` `2`)
- `pnpm test:integration` — PASS (`29/29` across `5` files in a single run on Testcontainers `postgres:18.7` + loopback HTTP fake gateway + Docker browser sandbox: `s00-06-gateway` `7`, `s00-05-durable-jobs` `10`, `s00-04-telemetry-policy` `5`, `pg-testcontainers` `4`, `s00-09-browser-sandbox` `3`)
- `pnpm poc:validate` — PASS
- `python tools/validate_handoff.py` — PASS
- `git diff --check` — PASS
- `docker ps -a` — 0 leftover test containers
- `docker run --rm -v "${PWD}:/repo" -w /repo zricethezav/gitleaks:v8.24.3 dir --redact --config=/repo/.gitleaks.toml <S00-06 paths>` — PASS (`0` leaks found)

## Limitations & `O-04` Boundaries
- All HTTP gateway calls ran against local `127.0.0.1` scripted fake servers (`paidProviderCalls: 0`).
- Passing `GW01`–`GW14` in synthetic mode does **not** approve live provider keys, real user data, or production LLM usage (`O-04` remains `PENDING`).
