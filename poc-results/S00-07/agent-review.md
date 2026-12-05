# S00-07 Independent Agent Review (`INDEPENDENT_REVIEW`)

> **Classification:** `INDEPENDENT_REVIEW` (separate from `agy` `SELF_REVIEW` in `poc-results/S00-07/agy-review.md`; neither file constitutes human owner acceptance).
> **Task:** `S00-07` — Source rights and discovery extraction (`P01`, `P02`)
> **Branch / Base / Tree:** `feat/s00-07-job-discovery` atop `origin/main` (`082e6a3`), uncommitted working tree (`2026-12-05T14:46+07:00`)
> **Methodology:** `ponytail-review` (**correctness → safety → scale → risky-code tests → speed → lean**), reading connected callers beyond the diff (`@azync/browser-sandbox`, `@azync/database`, `@azync/security`, `scripts/check-affected.mjs`, `tools/clean-dist.mjs`, `tests/`).

---

## Round 1 — 2026-12-05T14:46+07:00 (Asia/Saigon)

**What this change does:**
Adds `@azync/job-discovery` (`packages/job-discovery/`, 0 new external npm deps: frozen 5 VN IT role × location queries, `SourceRightsRegistry`, Node `24.18.0` JSON-LD + semantic HTML extractors, blocked/expired detection without bypass, untrusted JD sanitizer/canary redactor, `JobDiscoveryRunner` over `GuardedDiscoveryFetcher` + `@azync/browser-sandbox` `discovery`, `PgJobDiscoveryRepository`, `P01`/`P02` evaluators), Drizzle migration `0006_perpetual_princess_powerful.sql` (`job_sources`, `discovery_runs`, `job_postings`, `job_observations`), 100-URL synthetic fixtures (`seed: 20261205`) + `127.0.0.1` server, unit/security/integration suites, and `poc-results/S00-07/*`.

### Must fix (crashes, concurrency bugs, untrusted input failures)

1. **`IR-S07-01` (`Correctness & Safety`): Uncaught `Invalid URL` crash and non-HTTP canonical URL acceptance from untrusted inputs**
   - **Location:** `packages/job-discovery/src/extractor.ts:11-34, 228-229, 323-325`; `packages/job-discovery/src/runner.ts:102, 258, 277`.
   - **Concrete failure cases:**
     - **Case A (malformed `candidate.url` crashes whole batch):** If `candidate.url` is malformed (e.g., `"not-a-valid-url"` or `"http://[::1"`), `GuardedDiscoveryFetcher.fetch` throws `SandboxPolicyError('INVALID_URL')`, `runner.ts:258` enters `catch` and calls `normalizeCanonicalUrl(candidate.url)`, which calls `new URL(candidate.url)` without error handling and throws an uncaught `TypeError: Invalid URL`, aborting `runBatch` instead of recording a `blocked` / `error` observation. The same happens at lines 102 (`rightsStatus === 'blocked'`) and 277 (`FETCH_ERROR`).
     - **Case B (untrusted `<link rel="canonical">` / JSON-LD `url` crash or `javascript:`/`file:` persistence):** At `extractor.ts:228-229, 324-325`, an untrusted page returning `jp.url = "http://[:::"` or `<link rel="canonical" href="javascript:alert(1)">` causes `normalizeCanonicalUrl(rawCanonical, fetchedUrl)` to either crash `extractJobPostingFromHtml` uncaught (killing the batch) or store `"javascript:alert(1)"` into `job_postings.canonical_url`.
   - **Smallest fix:** Reject non-`http:`/`https:` schemes in `normalizeCanonicalUrl`; when resolving an extracted `rawCanonical`, validate via `try/catch` + `http(s)` check and fall back to normalized `fetchedUrl`; provide a safe fallback in `runner.ts` if `candidate.url` itself is unparseable so `runBatch` never throws uncaught `TypeError`.

2. **`IR-S07-02` (`Correctness & Concurrency`): Non-atomic `SELECT` + `INSERT` TOCTOU race (`23505`) in `PgJobDiscoveryRepository.persistRun`**
   - **Location:** `packages/job-discovery/src/repository.ts:81-130` (unique index `job_postings_canonical_url_idx` in `packages/database/src/schema.ts:515`).
   - **Concrete failure case:** `persistRun` runs a separate `SELECT ... WHERE canonical_url = ...` and conditionally inserts later inside the transaction. Two concurrent discovery runs touching any shared `canonicalUrl` race between `SELECT` and `INSERT`, causing the second transaction to fail with PostgreSQL error `23505` (`duplicate key value violates unique constraint "job_postings_canonical_url_idx"`). It also performs an unnecessary `SELECT` round-trip per posting.
   - **Smallest fix:** Use a single atomic Drizzle upsert `.insert(jobPostings).values(...).onConflictDoUpdate({ target: jobPostings.canonicalUrl, set: { ..., mergedFromCount: sql\`${jobPostings.mergedFromCount} + ${posting.mergedFromCount}\` } }).returning({ id: jobPostings.id })`, eliminating both the TOCTOU race and the N+1 `SELECT` queries. Add a test verifying consecutive and concurrent `persistRun` calls on overlapping `canonicalUrl`s.

### Should fix (extraction accuracy, source-rights enforcement, test gaps)

3. **`IR-S07-03` (`Safety & Extraction Correctness`): Reversed `<meta>`/`<link>` attribute-order bypass & nested-tag description truncation in `extractor.ts`**
   - **Location:** `packages/job-discovery/src/extractor.ts:67-73, 253-273, 304-308, 323`.
   - **Concrete cases:**
     - **Case A (robots bypass):** `<meta content="noindex, nofollow" name="robots">` (with `content` before `name`) misses line 67's `<meta\b[^>]*name=["']robots["'][^>]*content=...>` regex, causing `detectBlockedResponse` to return `null` instead of `'robots_disallowed'`. The same attribute-order dependency affects `<meta content="..." itemprop="...">` (line 264) and `<link href="..." rel="canonical">` (line 323).
     - **Case B (nested tag truncation):** `<div itemprop="description"><p>Lead</p><div>Nested requirements</div>Footer</div>` matches non-greedy `([\s\S]*?)<\/\1>` up to the first inner `</div>` (lines 255, 305), silently truncating job descriptions whenever nested elements of the same tag appear.
   - **Smallest fix:** Parse `<meta ...>` and `<link ...>` tag attributes order-independently using a single small attribute helper; handle balanced same-tag nesting depth cleanly when extracting element inner HTML for `matchItemProp` and `.job-description`.

4. **`IR-S07-04` (`Safety / Source Rights`): `JobSourceConfig.allowedFields` is stored in registry/DB but ignored during extraction**
   - **Location:** `packages/job-discovery/src/registry.ts:38,56`; `packages/job-discovery/src/runner.ts:135, 344-375`.
   - **Concrete case:** A permitted source configured with `allowedFields: ['title', 'company', 'location']` (omitting `salaryText`, `employmentType`, `postedAt`, `validThrough`, or `description`) still extracts and persists all fields verbatim because `processCandidate` ignores `source.allowedFields`.
   - **Smallest fix:** Enforce `source.allowedFields` cleanly inside `processCandidate` (null/redact disallowed optional metadata fields `salaryText`, `employmentType`, `postedAt`, `validThrough`, and clear `description` if omitted from `allowedFields`).

5. **`IR-S07-05` (`Risky-code tests`): Add targeted regression tests for `IR-S07-01`..`IR-S07-04` and concurrent persistence**
   - **Location:** `packages/job-discovery/src/job-discovery.spec.ts`, `tests/security/discovery-rights-ssrf-boundary.spec.ts`, `tests/integration/s00-07-job-discovery.spec.ts`.
   - **Concrete additions:** Tests for (a) malformed `candidate.url`, untrusted `javascript:`/`http://[:::` canonical links; (b) `<meta content="noindex, nofollow" name="robots">`, `<link href="..." rel="canonical">`, and nested `<div>` inside `itemprop="description"`; (c) `source.allowedFields` masking; (d) consecutive + concurrent `PgJobDiscoveryRepository.persistRun` on overlapping `canonicalUrl`s cleanly merging without `23505`.

### Nice to have
- None (`0` new external npm deps, clean `scripts/check-affected.mjs`, `tools/clean-dist.mjs`, `eslint.config.mjs`, Drizzle migration `0006`, `apps/mobile/` untouched).

### Round 1 Review Status
- **Verdict:** **CHANGES REQUESTED** (`IR-S07-01`..`IR-S07-05` sent to `agy --model gemini-4-hydrogen-medium` for remediation).
- **Lean & checked notes:** Reviewed all new `S00-07` files and connected `@azync/browser-sandbox` / `@azync/database` / `@azync/security` / workspace build wiring; awaiting remediation before Round 2 full verification run.

---

## Round 2 — 2026-12-05T15:28+07:00 (Asia/Saigon)

### Round 1 Findings Re-verification (`IR-S07-01`..`IR-S07-05`)
1. **`IR-S07-01` (`CLOSED`):** Verified `packages/job-discovery/src/extractor.ts:12-64` (`normalizeCanonicalUrl` rejects non-`http:`/`https:` schemes; `resolveCanonicalUrl` falls back to normalized `fetchedUrl` on malformed/untrusted canonical links) and `runner.ts:111, 268, 306, 324, 343` (`safeNormalizeCanonicalUrl` prevents `TypeError: Invalid URL` crashes on malformed `candidate.url`).
2. **`IR-S07-02` (`CLOSED`):** Verified `packages/job-discovery/src/repository.ts:81-125` uses atomic Drizzle `.insert(jobPostings).values(...).onConflictDoUpdate({ target: jobPostings.canonicalUrl, set: { ..., mergedFromCount: sql\`${jobPostings.mergedFromCount} + ${posting.mergedFromCount}\` } }).returning({ id: jobPostings.id })`, removing the `SELECT` + `INSERT` TOCTOU race and N+1 selects.
3. **`IR-S07-03` (`CLOSED`):** Verified `extractor.ts:66-120, 299-382` parses `<meta>` (`robots`, `itemprop`) and `<link rel="canonical">` attributes order-independently via `getTagAttribute`, and extracts nested same-tag containers cleanly via `extractBalancedElementInnerHtml`.
4. **`IR-S07-04` (`CLOSED`):** Verified `runner.ts:222-226, 354-393` enforces `source.allowedFields` before `computeContentHash`, masking disallowed fields safely.
5. **`IR-S07-05` (`CLOSED`):** Verified new tests in `packages/job-discovery/src/job-discovery.spec.ts` (`6/6`), `tests/security/discovery-rights-ssrf-boundary.spec.ts` (`5/5`), and `tests/integration/s00-07-job-discovery.spec.ts` (concurrent `Promise.all` `persistRun` merge check verifying zero `23505` errors and `mergedFromCount === firstPosting.mergedFromCount + 2` in Testcontainers `postgres:18.7` under `worker_runtime`).

### Independent Round 2 Verification After Final Code Edit
- `pnpm install --frozen-lockfile` → **EXIT 0** (`12` workspace projects, `0` new external npm deps)
- `pnpm check` → **EXIT 0** (`eslint .`, `tsc --noEmit` across `11` packages + `tests/tsconfig.json`, `Flutter 3.47.7`, `flutter analyze`: `No issues found`)
- `pnpm test:unit` → **EXIT 0** (`@azync/job-discovery` `6/6` + all package unit suites + `tests/unit` `9/9` files / `33/33` tests)
- `pnpm test:smoke` → **EXIT 0** (`4/4` built API & worker ESM checks)
- `pnpm test:security` → **EXIT 0** (`9/9` files / `39/39` tests incl. `discovery-rights-ssrf-boundary.spec.ts` `5/5`)
- `pnpm exec vitest run tests/integration --fileParallelism=false` → **EXIT 0** (`9/9` files / `42/42` tests in `358.38s`; `s00-07-job-discovery.spec.ts` `1/1` in `89.98s` with Docker `discovery-sandbox` + Testcontainers `postgres:18.7`; `s00-10` `2/2`, `s00-09` `3/3`, `s00-05` `10/10`, `s00-11` `5/5`, `s00-08` `5/5`, `s00-06` `7/7`, `s00-04` `5/5`, `pg-testcontainers` `4/4`)
- `pnpm poc:validate` → **EXIT 0** (`12` PoC bundles / `53` results files, `0` schema/link/secret errors)
- `python tools/validate_handoff.py` → **EXIT 0** (`22` task cards, acyclic graph, `92` gate records, `22` LV mappings, `4` SHA-pinned workflows)
- `git diff --check` → **EXIT 0**
- `docker ps -a` → **EXIT 0** (`0` leftover test containers; only `buildx_buildkit_default` active)

### Round 2 Verdict
- **Verdict:** **APPROVED FOR PHASE 8 LOCAL CHECKPOINT** (`IR-S07-01`..`IR-S07-05` all **CLOSED**; zero unresolved Must-fix or Should-fix findings).
- **Lean & Risks Check:** `@azync/job-discovery` adds **0** new external npm dependencies; `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, and `Azync_Final_Handoff/` are untouched; `paidProviderCalls: 0` (synthetic `127.0.0.1` corpus + Docker Chromium + Testcontainers PG only). Live source rights/budgets (`O-03`) & production matching/freshness thresholds (`O-05`) stay `PENDING` downstream, and `P01`/`P02` decisions remain `PENDING` for Phase 9 human owner acceptance.

