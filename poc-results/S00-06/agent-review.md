# Independent Review — `S00-06` (`Gateway compatibility synthetic`)

- **Reviewer:** Receiving Agent (Phase 6 Independent Review)
- **Target Branch:** `feat/s00-06-gateway-synthetic` (base `main` `c8e3b84`)
- **Implementation Reviewed:** `agy` (`Gemini 4 Hydrogen (Medium)`) Phases 3–5 output & [agy-review.md](agy-review.md) (`SELF_REVIEW`)

## Independent Verification Run (`2026-12-04T01:49–01:59+07:00`)
- `pnpm check` → **EXIT 0** (`eslint .`, `tsc` across all 8 workspace packages/apps + `tests/tsconfig.json`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze`: `No issues found!`)
- `pnpm test:unit` → **EXIT 0** (`49/49` across packages, apps, and `tests/unit`)
- `pnpm test:smoke` → **EXIT 0** (`4/4` compiled ESM smoke tests)
- `pnpm test:security` → **EXIT 0** (`19/19` across 5 files)
- `pnpm poc:validate` → **EXIT 0** (`8` bundles / `42` results files)
- `python tools/validate_handoff.py` → **EXIT 0** (`22` task cards, `92` gate records, `4` workflows)
- `docker run zricethezav/gitleaks:v8.24.3 dir` on changed/new `S00-06` paths → **EXIT 1 (`1 leak` found)**

---

## Round 1 Findings (`2026-12-04T01:59+07:00`)

| ID | Severity | Status | Summary |
|---|---|---|---|
| `IR-S06-01` | `HIGH` | `OPEN` | Gitleaks `v8.24.3` flagged `tests/security/gateway-privacy-quota-boundary.spec.ts:171` (`generic-api-key`, entropy `3.506891` on synthetic `idempotencyKey` literal `'gw13-10m-reject'`), which would fail PR `Security / Gitleaks Secret Scan`. |
| `IR-S06-02` | `MEDIUM` | `OPEN` | Malformed tool-call JSON in `OpenAICompatibleAdapter.invoke` (`packages/ai-runtime/src/adapters/openai.ts:185-190`) and `AnthropicMessagesAdapter.stream` (`packages/ai-runtime/src/adapters/anthropic.ts:274-280`) is silently coerced to `{}` instead of failing closed (`SafeAppError('VALIDATION_FAILED', ...)`). |
| `IR-S06-03` | `MEDIUM` | `OPEN` | SSE streaming (`GW07`) clears `timeoutMs` timer in `executeGatewayFetch` (`packages/ai-runtime/src/adapters/shared.ts:86`) as soon as headers arrive, leaving stalled SSE streams unbounded; additionally `anthropic.stream`/`openai.stream` have no `executeGatewayStream` wrapper enforcing privacy (`GW14`), concurrency (`GW11`), compaction (`GW12`), and quota reserve/reconcile/release (`GW13`). |
| `IR-S06-04` | `MEDIUM` | `OPEN` | `assertGatewayPrivacyAuthorized` (`packages/ai-runtime/src/privacy.ts:102-122`) skips `request.tools` & `request.structuredOutput`, leaves `allowlistedSyntheticTags` unused dead code, and `executeGatewayToolLoop` (`packages/ai-runtime/src/gateway.ts:356-365`) does not scan tool outputs for secret canaries or real CV/PII before sending `tool` messages upstream. |
| `IR-S06-05` | `HIGH` | `OPEN` | Accuracy mismatch in `poc-results/S00-06/report.md:37` and `metrics.json:11`, which claim `pnpm test:integration — PASS (28/28)` even though `logs/verification-summary.txt:18-20` and `agy-review.md:36` show `pnpm test:integration` exited `1` (`27/28`) due to a `5029ms` parallel Docker contention timeout on `tests/integration/s00-09-browser-sandbox.spec.ts:49` and only passed `3/3` in a standalone rerun (`AGENT_WORKFLOW.md` / evidence accuracy prohibits reporting split reruns as a full pass). |

### Required Remediation
1. **`IR-S06-01`:** Replace line `171`'s `idempotencyKey` literal in `tests/security/gateway-privacy-quota-boundary.spec.ts` with a low-entropy synthetic key (e.g. `'test-1'`), and verify **all** new/modified files under `packages/ai-runtime/src`, `tests/`, and `poc-results/S00-06/` pass `docker run zricethezav/gitleaks:v8.24.3 dir` with `0` leaks without editing `.gitleaks.toml`.
2. **`IR-S06-02`:** Throw `SafeAppError('VALIDATION_FAILED', ...)` when tool-call JSON arguments are malformed or not a plain JSON object in `adapters/openai.ts` and `adapters/anthropic.ts`, and add a unit/security negative test.
3. **`IR-S06-03`:** Bound full SSE stream duration (until stream completion/error/abort) so stalled SSE bodies raise retryable `SafeAppError('PROVIDER_UNAVAILABLE', ...)` on `timeoutMs`, and add `executeGatewayStream` in `packages/ai-runtime/src/gateway.ts` enforcing `GW14` privacy, `GW12` compaction, `GW11` concurrency limiter, and `GW13` reserve/reconcile/release across terminal `usage` / errors / client aborts. Cover stalled stream timeout + privacy-blocked stream + streaming quota in tests.
4. **`IR-S06-04`:** Extend `assertGatewayPrivacyAuthorized` to inspect `request.tools` and `request.structuredOutput`, remove dead `allowlistedSyntheticTags` (or enforce it properly if kept), and validate `toolResult.output` in `executeGatewayToolLoop` against canary & real CV/PII checks before forwarding back to the model. Add negative tests covering canary/PII in tool output and tool definitions.
5. **`IR-S06-05`:** Re-run the full verification suite after fixes (`pnpm check`, `test:unit`, `test:smoke`, `test:security`, `test:integration`, `poc:validate`, `validate_handoff.py`, `git diff --check`). Report exact observed outcomes truthfully in `report.md`, `metrics.json`, `logs/verification-summary.txt`, and `agy-review.md` — never report a split rerun as a combined `28/28 PASS` unless `pnpm test:integration` actually exited `0` as a single command (note explicitly any parallel Docker contention timeout if observed without touching `S00-09` test assertions).

## Round 1 Outcome
- **Decision:** **CHANGES REQUESTED** (`IR-S06-01`..`IR-S06-05` returned to `agy` for Phase 6 remediation).

---

## Round 2 Independent Verification & Closure (`2026-12-04T02:27+07:00`)

`agy` (`Gemini 4 Hydrogen (Medium)`, `task-2034`) remediated all 5 Round 1 findings cleanly without modifying `.gitleaks.toml`, `tests/integration/s00-09-browser-sandbox.spec.ts`, or prior accepted PoC bundles:

1. **`IR-S06-01` (`RESOLVED`):** Updated `tests/security/gateway-privacy-quota-boundary.spec.ts:171` `idempotencyKey` literal to `'test-1'`; verified **0 leaks** across all `S00-06` paths with `zricethezav/gitleaks:v8.24.3`.
2. **`IR-S06-02` (`RESOLVED`):** Extracted `parseToolCallArguments` in `packages/ai-runtime/src/adapters/shared.ts` (rejecting malformed JSON or non-plain objects with `SafeAppError('VALIDATION_FAILED', ...)`), wired into `openai.ts` (`invoke`) and `anthropic.ts` (`invoke` & `stream`), with negative security coverage (`GW02_MALFORMED_TOOL_JSON`).
3. **`IR-S06-03` (`RESOLVED`):** Added `executeGatewayStreamFetch` + timeout-bounded `parseSseStream` (`shared.ts`), `GatewayConcurrencyLimiter.runStream` (`concurrency.ts`), and `executeGatewayStream` (`gateway.ts`, exported via `index.ts`) enforcing `GW14` privacy, `GW12` compaction, `GW11` concurrency limiting, and `GW13` reserve/reconcile/release across terminal `usage`/errors/aborts, plus integration/security tests for `GW07_SSE_STALL`.
4. **`IR-S06-04` (`RESOLVED`):** Removed unused `allowlistedSyntheticTags` and extracted `assertSafeGatewayPayload` (`privacy.ts`) to scan `request.tools` & `request.structuredOutput` as well as `toolResult.output` in `executeGatewayToolLoop` (`gateway.ts`), covered by negative security tests.
5. **`IR-S06-05` (`RESOLVED`):** Updated `report.md`, `metrics.json`, `logs/verification-summary.txt`, and `agy-review.md` to match the single-run verified post-remediation results.

### Final Independent Verification Commands Executed (`2026-12-04T02:20–02:27+07:00`)
- `docker run --rm -v "${PWD}:/repo" -w /repo zricethezav/gitleaks:v8.24.3 dir --redact --config=/repo/.gitleaks.toml` across `packages/ai-runtime/src`, `tests/fixtures/provider`, `tests/unit/s00-06-gateway.spec.ts`, `tests/security/gateway-privacy-quota-boundary.spec.ts`, `tests/integration/s00-06-gateway.spec.ts`, and `poc-results/S00-06` → **EXIT 0 (`0` leaks found)**
- `pnpm install --frozen-lockfile` → **EXIT 0**
- `pnpm check` → **EXIT 0** (`eslint .`, `tsc`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`)
- `pnpm test:unit` → **EXIT 0** (`49/49` passed across packages, apps, and `tests/unit`)
- `pnpm test:smoke` → **EXIT 0** (`4/4` passed)
- `pnpm test:security` → **EXIT 0** (`21/21` passed across 5 files, including `gateway-privacy-quota-boundary.spec.ts` `7/7`)
- `pnpm test:integration` → **EXIT 0** (`29/29` passed in a single `51.96s` run across 5 files, including `s00-06-gateway.spec.ts` `7/7` and `s00-09-browser-sandbox.spec.ts` `3/3`)
- `pnpm poc:validate` → **EXIT 0** (`PASS: validated 8 PoC bundle(s) (42 results files) with 0 schema/link/secret errors.`)
- `python tools/validate_handoff.py` → **EXIT 0** (`PASS: 22 task cards, acyclic graph, 92 gate records, 22 LV mappings, 4 SHA-pinned workflows.`)
- `git diff --check` → **EXIT 0**
- `docker ps -a` → **EXIT 0** (`0` leftover test containers)

## Round 2 Outcome
- **Decision:** **APPROVED FOR PHASE 8 LOCAL CHECKPOINT** (`IR-S06-01`..`IR-S06-05` all `RESOLVED`; `S00-06` awaits owner push/PR authorization and Phase 9 owner acceptance `GW01`–`GW14`, keeping `O-04` live/production LLM rights separate downstream).
