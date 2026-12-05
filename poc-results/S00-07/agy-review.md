# `agy` Self-Review — `S00-07` (`Source rights and discovery extraction`)

`SELF_REVIEW` (Ponytail `full` mode, `ponytail-review` priority order: **correctness → safety → scale → risky-code tests → speed → lean**).

- **Branch / Base Commit:** `feat/s00-07-job-discovery` atop `origin/main` (`082e6a3`) — uncommitted working tree pending Phase 6 independent review.
- **Model:** `Gemini 4 Hydrogen (Medium)`
- **Paid Provider Calls:** `0` (synthetic-only `127.0.0.1` HTTP fixture server + Docker `discovery-sandbox` + Testcontainers `postgres:18.7`, zero live external calls).
- **Decisions:** `P01` & `P02` `execution: COMPLETE`, `decision: PENDING`.

## 1. Correctness
- `SourceRightsRegistry` freezes the 5 Vietnamese IT role × location queries (`q-be-hcm`, `q-fe-hn`, `q-da-dn`, `q-qa-hcm`, `q-devops-hn`) and enforces `rightsStatus: 'permitted' | 'blocked'`, `fetchMode: 'json_ld' | 'semantic_html' | 'sandbox_browser'`, and per-run page/cost budgets (`paidProviderCallsAllowed: 0`).
- `extractJsonLdJobPosting` and `extractSemanticHtmlJobPosting` extract `title`, `company`, `location`, `salaryText`, `employmentType`, `postedAt`, `validThrough`, `description`, `canonicalUrl`, and `status` (`active` vs `expired`) deterministically using Node `24.18.0` built-ins without external HTML parser deps.
- `JobDiscoveryRunner` deduplicates by both `canonicalUrl` (tracking params `utm_*`/`fbclid`/`gclid`/`ref` stripped) and normalized `contentHash`, preserving all `observationIds` and `sourceKeys` while keeping `expired`, `blocked`, and `missing` outcomes separated.
- `PgJobDiscoveryRepository` persists `job_sources`, `discovery_runs`, `job_postings`, and `job_observations` (mapping both `canonicalUrl` and `contentHash` to persisted `postingId`s) under non-owner `worker_runtime` (`NOSUPERUSER`).

## 2. Safety
- Unapproved source keys fail closed (`JobDiscoveryError('FORBIDDEN', 403)`), exhausted budgets fail closed (`QUOTA_EXCEEDED`, `429`), and `rightsStatus: 'blocked'` sources record `source_rights_blocked` with zero network requests and zero fabricated JDs.
- `detectBlockedResponse` classifies HTTP 403/429/451, `X-Robots-Tag`, `<meta name="robots">`, CAPTCHA/Turnstile, and paywall pages as `blocked` with zero bypass and `posting: null`.
- `GuardedDiscoveryFetcher` and `IsolatedBrowserRunner({ mode: 'discovery' })` block SSRF/localhost/metadata `169.254.169.254` redirects (`ssrf_blocked`).
- `sanitizeUntrustedText` strips `<script>`/`<style>`/`<iframe>`, quarantines indirect prompt-injection directives (`[QUARANTINED_DIRECTIVE]`) without mutating source rights or budgets, and redacts secret canaries via `@azync/security`'s `redactSensitiveString`.

## 3. Scale
- Per-run `maxTotalRequestsPerRun` and per-source `maxPagesPerRun` bound memory and request volume; `PgJobDiscoveryRepository.persistRun` wraps run/posting/observation writes in a single PostgreSQL transaction.
- `shortcut: In-memory canonicalUrl/contentHash Maps per batch in JobDiscoveryRunner, upgrade to Redis/DB pre-lookup if cross-run batch sizes exceed 10k URLs.`
- `shortcut: Regex-based deterministic semantic HTML extractor (no cheerio/jsdom) in extractor.ts, upgrade only if non-microdata arbitrary DOM traversal is required.`

## 4. Risky-Code Tests
- Unit tests: `packages/job-discovery/src/job-discovery.spec.ts` (`4/4`) and `tests/unit/s00-07-job-discovery.spec.ts` (`1/1`, 100-URL corpus).
- Security tests: `tests/security/discovery-rights-ssrf-boundary.spec.ts` (`3/3`: unapproved source, budget exhaustion, CAPTCHA/paywall/robots/SSRF zero bypass, indirect prompt injection quarantine & canary redaction).
- Integration test: `tests/integration/s00-07-job-discovery.spec.ts` (`1/1`: 100-URL `127.0.0.1` fixture server + real Docker Chromium `discovery-sandbox` SPA hydration + Testcontainers `postgres:18.7` with `0006_perpetual_princess_powerful.sql` + `worker_runtime` DML parity).

## 5. Speed & Lean
- `0` new external npm dependencies added (`pnpm-lock.yaml` remains at 527 entries, reusing Node `24.18.0` built-ins + `zod@4.6.7` + `@azync/{contracts,database,security,browser-sandbox}`).
- `apps/mobile/`, `poc-results/S00-01/bluestacks-check.png`, and `Azync_Final_Handoff/` left untouched.

## First Failures & Fixes Observed
1. `system_role_override` regex in `packages/job-discovery/src/sanitizer.ts` initially matched only `^` or `\n`, missing `System:` after a period in `job-discovery.spec.ts`; updated to `(?:^|[\n.!?])\s*(?:system|developer|assistant)\s*:` and re-ran cleanly.
2. `evaluateP01` in `packages/job-discovery/src/evaluator.ts` initially keyed by `canonicalUrl::contentHash`, counting content-mirror duplicates separately (`70` instead of `65`); updated to deduplicate by `canonicalUrl` OR `contentHash` matching `JobDiscoveryRunner`.
3. `job_observations_source_canonical_run_idx` on `(source_key, canonical_url, discovery_run_id)` initially rejected duplicate-URL observations in the same run (`cand-014`); replaced with `job_observations_source_fetched_run_idx` on `(source_key, fetched_url, discovery_run_id)` and added `job_postings_source_canonical_idx` in `0006_perpetual_princess_powerful.sql`.
4. `PgJobDiscoveryRepository.persistRun` initially looked up `postingId` only by `canonicalUrl`, causing FK failure on content-hash-merged `cand-015`; added `contentHashToPostingId` fallback lookup.

## Skipped / Unchecked & Risks
- Live external Tavily/job-board/ATS calls were not executed (`paidProviderCalls: 0`, synthetic-only scope; `O-03` & `O-05` remain `PENDING` downstream).
- Independent Phase 6 `ponytail-review` Round 2 re-review and Phase 9 owner acceptance (`P01`, `P02`) remain `PENDING`.

---

## Round 1 REMEDIATION + `SELF_REVIEW` — 2026-12-05T15:12+07:00

- **Addressed Findings:** `IR-S07-01` through `IR-S07-05` from `poc-results/S00-07/agent-review.md`.
- **Changes Applied:**
  1. **`IR-S07-01` (`extractor.ts`, `runner.ts`):** `normalizeCanonicalUrl` now rejects non-`http:`/`https:` schemes; added `resolveCanonicalUrl` falling back to normalized `fetchedUrl` when an untrusted `<link rel="canonical">` or JSON-LD `url` is malformed or non-HTTP(S); added `safeNormalizeCanonicalUrl` in `runner.ts` so malformed `candidate.url` inputs never throw uncaught `TypeError` in `runBatch` (recording `outcome: 'blocked'`, `blockedReason: 'ssrf_blocked'`, `errorCode: 'FORBIDDEN_DESTINATION'`).
  2. **`IR-S07-02` (`repository.ts`):** Replaced `SELECT` + `INSERT`/`UPDATE` TOCTOU race in `PgJobDiscoveryRepository.persistRun` with atomic Drizzle `.insert(jobPostings).values(...).onConflictDoUpdate({ target: jobPostings.canonicalUrl, set: { ..., mergedFromCount: sql\`${jobPostings.mergedFromCount} + ${posting.mergedFromCount}\` } }).returning({ id: jobPostings.id })`.
  3. **`IR-S07-03` (`extractor.ts`):** Added `getTagAttribute` for order-independent attribute parsing on `<meta>` (`robots`, `itemprop`) and `<link>` (`rel="canonical"`); added `extractBalancedElementInnerHtml` to track same-tag nesting depth cleanly in `matchItemProp` and `.job-description`.
  4. **`IR-S07-04` (`runner.ts`):** Passed `JobSourceConfig` into `processCandidate` and enforced `source.allowedFields` before `computeContentHash`, nulling disallowed optional fields (`salaryText`, `employmentType`, `postedAt`, `validThrough`) and clearing disallowed text fields (`title`, `company`, `location`, `description`).
  5. **`IR-S07-05` (Regression Tests):** Added tests in `packages/job-discovery/src/job-discovery.spec.ts` (`6/6`), `tests/security/discovery-rights-ssrf-boundary.spec.ts` (`5/5`), and `tests/integration/s00-07-job-discovery.spec.ts` (concurrent `Promise.all` `persistRun` merge check without `23505`).
- **Post-Edit Verification:** `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test:unit` (`@azync/job-discovery` `6/6` + `tests/unit` `9/9` files / `33/33` tests), `pnpm test:smoke` (`4/4`), `pnpm test:security` (`9/9` files / `39/39` tests), `pnpm exec vitest run tests/integration --fileParallelism=false` (`9/9` files / `42/42` tests), `pnpm poc:validate`, `python tools/validate_handoff.py`, `git diff --check`, and `docker ps -a` all passed with `0` new external npm deps and `paidProviderCalls: 0`. (`P01` and `P02` decisions remain `PENDING`.)
