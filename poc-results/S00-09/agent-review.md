# S00-09 Independent Review (`INDEPENDENT_REVIEW`)

- **Review Classification:** `INDEPENDENT_REVIEW`
- **Task:** `S00-09` (`Browser sandbox and network boundary`)
- **Reviewer Session:** Antigravity receiving/reviewing session (`Gemini 4 Hydrogen (High)`, separate from `agy` `Gemini 4 Hydrogen (Medium)`)
- **Reviewed Target:** Uncommitted working tree on branch `feat/s00-09-browser-sandbox` (base `main` `e44d588ef102afd8b358834180f408b0671e667a`)
- **Reviewed At:** `2026-12-03T01:32+07:00` (Asia/Saigon)

## Round 1 Code & Security Review Findings (Remediation Required)

| Finding ID | Severity | File / Line | Issue & Reproduction | Requested Change | Status |
|---|---|---|---|---|---|
| `IR-S09-01` | `HIGH` | `packages/browser-sandbox/src/adapter.ts:53-65, 274-305` | (1) `GuardedDiscoveryFetcher.fetch` calls `validateTargetDestination(...)` (DNS lookup) and then calls default `globalThis.fetch(validated.href)`, which performs a separate second DNS resolution inside undici/OS — leaving a DNS-rebinding TOCTOU window between validation and TCP `connect`. (2) `IsolatedBrowserRunner`'s `context.route('**/*', ...)` relies on JS `addInitScript` to block `navigator.serviceWorker.register`, so a fetch with `service-worker: script` header against an allowlisted origin (e.g., from an `iframe`/nested script) is not explicitly aborted at the network interception layer. | (1) In `GuardedDiscoveryFetcher`, when no custom `fetchImpl` is injected, execute HTTP/HTTPS transport via `node:http`/`node:https` pinning the socket `lookup` callback to `validated.resolvedAddresses[0]` (verified public/allowlisted IP with `net.isIP`) instead of re-resolving DNS a second time; add a unit/security test proving the actual socket connects to the validated pinned IP without a second DNS resolution. (2) In `IsolatedBrowserRunner`'s `context.route('**/*', ...)`, check `route.request().headers()['service-worker'] === 'script'` and immediately abort (`'blockedbyclient'`) with `reason: 'SERVICE_WORKER_BLOCKED'` even on allowlisted origins, and add a unit/security assertion verifying network-level service-worker script abort. | `RESOLVED` (`task-1170`: added `createPinnedLookup` + `pinnedHttpRequest` with `node:http`/`node:https` pinning socket `lookup` to `validated.resolvedAddresses[0]` and early stream `maxBytes` enforcement `RESPONSE_TOO_LARGE`, plus `handleRoute` aborting `service-worker: script` with `SERVICE_WORKER_BLOCKED`; unit tests added in `tests/unit/s00-09-browser-sandbox.spec.ts`) |

## Round 1 Outcome
- **Decision:** Remediated `IR-S09-01` via `agy` (`--model gemini-4-hydrogen-medium`, `task-1170`), then executed Round 2 independent verification (`task-1178`, `2026-12-03T01:41–01:44+07:00`).

## Round 2 Independent Final Verification (`task-1178`)
- `pnpm check` (`eslint .`, `tsc --noEmit` across `apps/*`, `packages/*`, `tests/tsconfig.json`, `check-flutter-version.mjs` `3.47.7`, `flutter analyze` `No issues found!`): **EXIT 0**
- `pnpm test:unit`: **24/24** (`browser-sandbox` `3/3`, `database` `2/2`, `worker` `2/2`, `api` `3/3`, `tests/unit` `14/14`) — **EXIT 0**
- `pnpm test:smoke`: **4/4** — **EXIT 0**
- `pnpm test:security`: **8/8** (`browser-ssrf-boundary.spec.ts` `3/3`, `env-and-secrets.spec.ts` `5/5`) — **EXIT 0**
- `pnpm test:integration`: **7/7** (`pg-testcontainers.spec.ts` `4/4`, `s00-09-browser-sandbox.spec.ts` `3/3` in `41.6s`) — **EXIT 0**
- `pnpm poc:validate`: **5** bundles / **17** results files, `0` errors — **EXIT 0**
- `python tools/validate_handoff.py`: `22` cards, `92` gate records — **EXIT 0**
- `git diff --check`: **EXIT 0**
- `docker ps -a`: clean (0 test/sandbox containers remaining)

## Round 2 Outcome
- **Decision:** **APPROVED FOR PHASE 8 LOCAL CHECKPOINT** (0 unresolved findings; `S00-09` awaits Phase 9 owner acceptance `P08.11`, `P09.4`, and `O-02` follow-up).
